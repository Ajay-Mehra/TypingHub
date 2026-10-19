/**
 * Server side of the three-stage typing certificate test.
 *
 * The certificate used to print whatever speed and accuracy the browser sent,
 * so anyone could post "90 WPM, 100%" and receive a certificate our own
 * verification page then confirmed. Now each stage is started and finished
 * here: the server picks the passage, times the stage, and scores the typed
 * text with the browser's own scorer (utils/typingScoring, compiled from
 * react-frontend/src/typing), and the certificate is issued only from three
 * passed stages recorded on the attempt.
 */
const crypto = require('crypto');
const Passage = require('../models/Passage');
const CertificateAttempt = require('../models/CertificateAttempt');
const { alignTexts } = require('./typingScoring/alignText');
const { alignmentToTypingStats } = require('./typingScoring/buildForensicReport');
// One clean-up for every scorer: curly quotes, NFC (a passage stored with
// precomposed nukta letters failed perfect stages) and invisible joiners.
const { normalizeQuotes, normalizePassage } = require('./typingScore');

const STAGES = 3;
const STAGE_SECONDS = 600;
// The stage has no submit or pause button; the browser submits when its
// 10-minute timer reaches zero. Allow for request latency at either end (and
// a throttled background-tab timer), but not for rested bursts: thirty
// minutes of pauses let a candidate type ten fresh one-minute sprints.
const MIN_STAGE_MS = (STAGE_SECONDS - 20) * 1000;
const MAX_STAGE_MS = (STAGE_SECONDS + 120) * 1000;
const MAX_TYPED_CHARS = 20000;
// Faster than any certificate candidate; a pasted or generated text.
const MAX_PLAUSIBLE_GROSS_WPM = 150;
const RULES = { minWords: 150, minWpm: 20, minAccuracy: 75 };
const CERTIFICATE_CATEGORIES = ['Certificate Test', 'certificate-test', 'Typing Certificate Test'];

// Same order as useTypingTest's English list: the API order (newest first),
// Hindi passages dropped, then titles numbered "1. ", "2. " … ascending.
// Since 19 Oct 2026 the certificate passages carry numbered titles, so plain
// newest-first no longer matched the passage the browser shows for a stage.
const titleNumber = (title) => {
  const m = /^(\d+)\.\s/.exec(title || '');
  return m ? Number(m[1]) : null;
};
const isDevanagari = (text) => /[ऀ-ॿ]/.test(text || '');
function inBrowserOrder(passages) {
  const english = passages.filter((p) => !isDevanagari(p.content));
  if (!english.some((p) => titleNumber(p.title) !== null)) return english;
  return english
    .map((p, i) => ({ p, i, n: titleNumber(p.title) }))
    .sort((a, b) => {
      if (a.n === null && b.n === null) return a.i - b.i;
      if (a.n === null) return 1;
      if (b.n === null) return -1;
      return a.n - b.n || a.i - b.i;
    })
    .map((x) => x.p);
}

/** The passage the browser shows for a stage, one per stage. */
async function passageForStage(stage) {
  const passages = inBrowserOrder(await Passage.find({ testTypes: { $in: CERTIFICATE_CATEGORIES } })
    .sort({ _id: -1 })
    .select('_id content title')
    .lean());
  return passages[stage - 1] || passages[0] || null;
}

function scoreStage(passageContent, typedText, { backspaces = 0, idleTime = 0 } = {}) {
  const alignment = alignTexts(normalizePassage(passageContent), normalizeQuotes(typedText), false);
  const stats = alignmentToTypingStats(alignment, STAGE_SECONDS, backspaces, idleTime, RULES.minWpm, RULES.minAccuracy, STAGE_SECONDS);
  const netSpeed = Math.round(stats.netSpeed || 0);
  const accuracy = Math.round(stats.accuracy || 0);
  const totalWords = stats.totalWords || 0;
  let reason = '';
  if (totalWords < RULES.minWords) reason = `Typed ${totalWords} words (minimum ${RULES.minWords} words required for certification).`;
  else if (netSpeed < RULES.minWpm) reason = `Net speed ${netSpeed} WPM is below the minimum ${RULES.minWpm} WPM.`;
  else if (accuracy < RULES.minAccuracy) reason = `Accuracy ${accuracy}% is below the minimum ${RULES.minAccuracy}%.`;
  return {
    netSpeed,
    grossSpeed: Math.round(stats.grossSpeed || 0),
    accuracy,
    mistakes: stats.mistakes || 0,
    totalWords,
    passed: !reason,
    reason
  };
}

const fail = (status, message) => ({ status, body: { success: false, message } });

async function createAttempt({ userId = null } = {}) {
  const attempt = await CertificateAttempt.create({
    attemptId: crypto.randomBytes(16).toString('hex'),
    user: userId
  });
  return { status: 201, body: { success: true, attemptId: attempt.attemptId } };
}

async function startStage({ attemptId, stage, now = new Date() }) {
  if (!Number.isInteger(stage) || stage < 1 || stage > STAGES) return fail(400, 'Unknown stage.');
  const attempt = await CertificateAttempt.findOne({ attemptId: String(attemptId || '') });
  if (!attempt) return fail(404, 'This test session has expired. Please start again.');
  if (attempt.certificateId) return fail(409, 'A certificate has already been issued for this test.');
  for (let s = 1; s < stage; s += 1) {
    if (!attempt.stages.some((row) => row.stage === s && row.passed)) return fail(409, `Pass Stage ${s} first.`);
  }
  if (attempt.stages.some((row) => row.stage === stage && row.passed)) return fail(409, `Stage ${stage} is already passed.`);
  const passage = await passageForStage(stage);
  if (!passage) return fail(503, 'Certificate passages are not available right now.');
  // Starting again (a retake, or Restart) replaces the unfinished or failed row.
  attempt.stages = attempt.stages.filter((row) => row.stage !== stage);
  attempt.stages.push({ stage, passageId: passage._id, startedAt: now });
  await attempt.save();
  return { status: 200, body: { success: true, stage } };
}

async function finishStage({ attemptId, stage, typedText, backspaces, idleTime, now = new Date() }) {
  if (!Number.isInteger(stage) || stage < 1 || stage > STAGES) return fail(400, 'Unknown stage.');
  if (typeof typedText !== 'string' || typedText.length > MAX_TYPED_CHARS) return fail(400, 'Typed text is missing or too long.');
  const attempt = await CertificateAttempt.findOne({ attemptId: String(attemptId || '') });
  if (!attempt) return fail(404, 'This test session has expired. Please start again.');
  const row = attempt.stages.find((r) => r.stage === stage);
  if (!row) return fail(409, `Stage ${stage} was not started. Please retake it.`);
  if (row.finishedAt) return fail(409, `Stage ${stage} has already been submitted.`);
  const elapsed = now.getTime() - new Date(row.startedAt).getTime();
  if (elapsed < MIN_STAGE_MS) return fail(400, 'The stage ended before its 10 minutes were up. Please retake it.');
  if (elapsed > MAX_STAGE_MS) return fail(400, 'The stage took too long to submit. Please retake it.');

  const passage = await Passage.findById(row.passageId).select('content').lean();
  if (!passage) return fail(409, 'The passage for this stage changed. Please retake it.');
  const score = scoreStage(passage.content, typedText, {
    backspaces: Math.max(0, Math.min(Number(backspaces) || 0, 100000)),
    idleTime: Math.max(0, Math.min(Number(idleTime) || 0, STAGE_SECONDS))
  });
  if (score.grossSpeed > MAX_PLAUSIBLE_GROSS_WPM) return fail(400, 'This stage could not be accepted. Please retake it.');

  Object.assign(row, {
    finishedAt: now,
    netSpeed: score.netSpeed,
    grossSpeed: score.grossSpeed,
    accuracy: score.accuracy,
    mistakes: score.mistakes,
    totalWords: score.totalWords,
    passed: score.passed
  });
  attempt.markModified('stages');
  await attempt.save();
  return { status: 200, body: { success: true, stage, ...score } };
}

/** Averages from three passed stages, or an error when the attempt is not complete. */
async function certificateResults(attemptId) {
  const attempt = await CertificateAttempt.findOne({ attemptId: String(attemptId || '') });
  if (!attempt) return { error: fail(400, 'Complete the three-stage typing test before generating a certificate.') };
  if (attempt.certificateId) return { error: fail(409, 'A certificate has already been issued for this test.') };
  const passed = [1, 2, 3].map((s) => attempt.stages.find((row) => row.stage === s && row.passed));
  if (passed.some((row) => !row)) return { error: fail(400, 'Pass all three stages before generating a certificate.') };
  const avg = (key) => Math.round(passed.reduce((sum, row) => sum + row[key], 0) / passed.length);
  return {
    attempt,
    typingSpeed: avg('netSpeed'),
    accuracy: avg('accuracy'),
    testResults: passed.map((row) => ({ testNumber: row.stage, wpm: row.netSpeed, accuracy: row.accuracy, errors: row.mistakes }))
  };
}

module.exports = {
  RULES,
  STAGE_SECONDS,
  scoreStage,
  createAttempt,
  startStage,
  finishStage,
  certificateResults
};

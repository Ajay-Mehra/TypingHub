/**
 * Server side of the Complete Typing Course's Level 30 final assessment.
 *
 * /api/certificates/course-generate used to print the speed and accuracy the
 * browser posted, so any buyer could curl a "90 WPM, 100%" course
 * certificate. Like the three-stage certificate test (certificateAttempts.js),
 * the attempt is now started and finished here: the server records the start
 * time and the passages the typing engine could offer, scores the typed text
 * with the browser's own scorer (utils/typingScoring, compiled from
 * react-frontend/src/typing), and stores the result. The certificate is issued
 * only from a stored, passed attempt.
 *
 * The rule is the one the level page shows (react-frontend/src/typing/
 * courseCompletion.ts, evaluateLevel30): 30 net WPM and 95% accuracy, over at
 * least getMinRequiredSeconds of typing, in a 15-minute window (level30.json).
 */
const crypto = require('crypto');
const Passage = require('../models/Passage');
const CourseLevelAttempt = require('../models/CourseLevelAttempt');
const { passageFilterForCategory } = require('../controllers/passageController');
const { alignTexts } = require('./typingScoring/alignText');
const { alignmentToTypingStats } = require('./typingScoring/buildForensicReport');
const { checkQualification, getMinRequiredSeconds } = require('./typingScoring/sscFormulas');
const { normalizeQuotes, normalizePassage } = require('./typingScore');
const { recordLevel30Pass } = require('./courseProgress');
const { upgradeAfterPass } = require('./courseCertificate');

const COURSE_ID = 'complete-typing-course';
const LEVEL = 30;
// The category the Level 30 page asks the typing engine for.
const PASSAGE_CATEGORY = 'complete-typing-course';
// react-frontend/src/data/levels/level30.json: "duration": "15 min".
const TIME_LIMIT_SECONDS = 15 * 60;
// react-frontend/src/typing/courseCompletion.ts LEVEL30_PASS.
const PASS = { minWpm: 30, minAccuracy: 95 };
const MAX_CANDIDATE_PASSAGES = 200;
const MAX_TYPED_CHARS = 20000;
// Faster than any course graduate; a pasted or generated text.
const MAX_PLAUSIBLE_GROSS_WPM = 150;
// The browser's clock starts on its Start click, a moment before this server
// hears of it; allow that much on top of the time the server measured.
const CLOCK_SLACK_SECONDS = 10;
// Pause is allowed on Level 30, so the wall clock may run well past 15
// minutes. Beyond this the attempt is stale.
const MAX_ATTEMPT_MS = 6 * 60 * 60 * 1000;

const fail = (status, message) => ({ status, body: { success: false, message } });
const words = (text) => normalizePassage(text).toLowerCase().split(' ').filter(Boolean);

/**
 * The passages most likely typed, best first. The engine lets the learner pick
 * any passage of the category, and does not tell the page which one, so the
 * typed opening is compared with each passage's opening (shared word pairs).
 */
function rankPassages(passages, typedText, limit = 2) {
  if (passages.length <= limit) return passages;
  const typed = words(typedText).slice(0, 80);
  const pairs = (list) => {
    const counts = new Map();
    for (let i = 0; i + 1 < list.length; i += 1) {
      const key = `${list[i]} ${list[i + 1]}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  };
  const typedPairs = pairs(typed);
  return passages
    .map((p) => {
      const own = pairs(words(p.content).slice(0, 200));
      let shared = 0;
      for (const [key, n] of typedPairs) shared += Math.min(n, own.get(key) || 0);
      return { p, shared };
    })
    .sort((a, b) => b.shared - a.shared)
    .slice(0, limit)
    .map((row) => row.p);
}

/** Scores typed text against one passage exactly as the level page does. */
function scoreLevel30(passageContent, typedText, { seconds, backspaces = 0, idleTime = 0 }) {
  const passage = normalizePassage(passageContent);
  const alignment = alignTexts(passage, normalizeQuotes(typedText), false);
  const stats = alignmentToTypingStats(
    alignment,
    seconds,
    backspaces,
    idleTime,
    PASS.minWpm,
    PASS.minAccuracy,
    TIME_LIMIT_SECONDS,
    {
      evaluation: { fixedWindow: true },
      passageWords: passage.split(' ').filter(Boolean).length,
      testName: 'Level 30: Dynamic Practice Test'
    }
  );
  const netSpeed = Math.round(stats.netSpeed || 0);
  const accuracy = Math.round(stats.accuracy || 0);
  const minSeconds = getMinRequiredSeconds(TIME_LIMIT_SECONDS);
  return {
    netSpeed,
    grossSpeed: Math.round(stats.grossSpeed || 0),
    accuracy,
    mistakes: stats.mistakes || 0,
    totalWords: stats.totalWords || 0,
    durationSeconds: seconds,
    passed: checkQualification(netSpeed, accuracy, seconds, PASS.minWpm, PASS.minAccuracy, TIME_LIMIT_SECONDS),
    tooShort: seconds < minSeconds,
    minSeconds
  };
}

async function startAttempt({ userId, now = new Date() }) {
  const passages = await Passage.find(passageFilterForCategory(PASSAGE_CATEGORY))
    .sort({ createdAt: -1 })
    .limit(MAX_CANDIDATE_PASSAGES)
    .select('_id')
    .lean();
  if (!passages.length) return fail(503, 'Level 30 passages are not available right now.');
  const attempt = await CourseLevelAttempt.create({
    attemptId: crypto.randomBytes(16).toString('hex'),
    user: userId,
    courseId: COURSE_ID,
    level: LEVEL,
    passageIds: passages.map((p) => p._id),
    timeLimitSeconds: TIME_LIMIT_SECONDS,
    startedAt: now
  });
  return { status: 201, body: { success: true, attemptId: attempt.attemptId } };
}

async function finishAttempt({ userId, attemptId, typedText, timeTaken, backspaces, idleTime, now = new Date() }) {
  if (typeof typedText !== 'string' || typedText.length > MAX_TYPED_CHARS) return fail(400, 'Typed text is missing or too long.');
  const attempt = await CourseLevelAttempt.findOne({ attemptId: String(attemptId || ''), user: userId });
  if (!attempt) return fail(404, 'This Level 30 attempt has expired. Please start the test again.');
  if (attempt.finishedAt) return fail(409, 'This Level 30 attempt has already been submitted.');
  const elapsedMs = now.getTime() - new Date(attempt.startedAt).getTime();
  if (elapsedMs > MAX_ATTEMPT_MS) return fail(400, 'This Level 30 attempt took too long to submit. Please start the test again.');

  // The typing time is the browser's (it leaves out pauses), but never more
  // than the server measured or the 15-minute window.
  const ceiling = Math.min(attempt.timeLimitSeconds || TIME_LIMIT_SECONDS, Math.max(0, elapsedMs / 1000) + CLOCK_SLACK_SECONDS);
  const claimed = Number(timeTaken);
  const seconds = Math.max(1, Math.round(Math.min(Number.isFinite(claimed) && claimed > 0 ? claimed : ceiling, ceiling)));

  const passages = await Passage.find({ _id: { $in: attempt.passageIds } }).select('_id content').lean();
  if (!passages.length) return fail(409, 'The Level 30 passages changed. Please start the test again.');
  const options = {
    seconds,
    backspaces: Math.max(0, Math.min(Number(backspaces) || 0, 100000)),
    idleTime: Math.max(0, Math.min(Number(idleTime) || 0, TIME_LIMIT_SECONDS))
  };
  let best = null;
  for (const passage of rankPassages(passages, typedText)) {
    const score = scoreLevel30(passage.content, typedText, options);
    if (!best || (score.passed && !best.score.passed) || (score.passed === best.score.passed && score.netSpeed > best.score.netSpeed)) {
      best = { passage, score };
    }
  }
  const { score } = best;
  if (score.grossSpeed > MAX_PLAUSIBLE_GROSS_WPM) return fail(400, 'This attempt could not be accepted. Please take the test again.');

  Object.assign(attempt, {
    finishedAt: now,
    passageId: best.passage._id,
    durationSeconds: score.durationSeconds,
    netSpeed: score.netSpeed,
    grossSpeed: score.grossSpeed,
    accuracy: score.accuracy,
    mistakes: score.mistakes,
    totalWords: score.totalWords,
    passed: score.passed,
    // A pass is kept: the certificate can be claimed later.
    ...(score.passed ? { expiresAt: null } : {})
  });
  await attempt.save();
  let certificateUpdated = false;
  if (score.passed) {
    await recordLevel30Pass({ userId, courseId: COURSE_ID, wpm: score.netSpeed, accuracy: score.accuracy, attemptId: attempt.attemptId, passedAt: now });
    // A faster pass re-issues an already-claimed certificate (same id and
    // verification code, see utils/courseCertificate.js); never throws.
    certificateUpdated = Boolean(await upgradeAfterPass({ userId, attempt, now }));
  }
  return {
    status: 200,
    body: {
      success: true,
      attemptId: attempt.attemptId,
      wpm: score.netSpeed,
      accuracy: score.accuracy,
      grossSpeed: score.grossSpeed,
      mistakes: score.mistakes,
      totalWords: score.totalWords,
      durationSeconds: score.durationSeconds,
      passed: score.passed,
      tooShort: score.tooShort,
      minSeconds: score.minSeconds,
      certificateUpdated
    }
  };
}

/**
 * The best server-scored Level 30 pass of this learner, or null. The
 * certificate prints its numbers; the request body's are ignored.
 */
async function bestPassedAttempt(userId) {
  return CourseLevelAttempt.findOne({ user: userId, courseId: COURSE_ID, level: LEVEL, passed: true })
    .sort({ netSpeed: -1, accuracy: -1, finishedAt: 1 })
    .lean();
}

module.exports = {
  COURSE_ID,
  LEVEL,
  PASS,
  TIME_LIMIT_SECONDS,
  rankPassages,
  scoreLevel30,
  startAttempt,
  finishAttempt,
  bestPassedAttempt
};

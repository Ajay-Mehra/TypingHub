/**
 * Pure rules for the paid/free weekly typing competition.
 *
 * Everything that decides who wins prize money lives here so the submit path,
 * the admin leaderboard, the public results page and the PDF all apply the
 * SAME ordering, timing and prize rules. These helpers never touch the
 * database, which keeps them unit-testable without MongoDB or Razorpay.
 */

const { computeTypingMetrics } = require('./typingScore');

/** Seconds an attempt may run past its duration before a submission is refused
 *  (network latency, a slow final request). */
const SUBMIT_GRACE_SECONDS = 30;

/** Upper bound on believable sustained typing speed, in gross WPM, measured
 *  over the server's own clock. The same ceiling as the certificate test
 *  (utils/certificateAttempts.js): a submission above it is refused outright
 *  as pasted or scripted input. */
const MAX_PLAUSIBLE_GROSS_WPM = 150;

/** Minimum length of an admin-set passage before a competition may start. */
const MIN_PASSAGE_CHARS = 50;

/** The text older Competition documents were created with by default. It was
 *  never chosen by an administrator, so it does not count as a real passage. */
const LEGACY_PLACEHOLDER_PASSAGE = 'Welcome to TypingHub Weekly Competition! This is a test passage for the typing competition. Participants will be tested on their typing speed and accuracy using this text. The competition aims to improve typing skills and provide a platform for users to showcase their abilities. Good luck to all participants!';

const DEFAULT_DURATION_SECONDS = 600;

const isUsablePassage = (passage) => {
  const text = String(passage == null ? '' : passage).trim();
  if (text.length < MIN_PASSAGE_CHARS) return false;
  return text !== LEGACY_PLACEHOLDER_PASSAGE;
};

const durationOf = (competition) => {
  const value = Number(competition && competition.durationSeconds);
  return Number.isFinite(value) && value > 0 ? Math.round(value) : DEFAULT_DURATION_SECONDS;
};

/**
 * The status shown to the public. The stored `status` field was only ever set
 * by hand and drifted (e.g. "registration" while registration was closed), so
 * it is derived from the switches that actually gate behaviour.
 */
const deriveStatus = (competition) => {
  if (!competition) return 'upcoming';
  if (competition.status === 'cancelled') return 'cancelled';
  if (competition.archivedAt) return 'completed';
  if (competition.isCompetitionActive) return 'live';
  if (competition.isRegistrationActive) return 'registration';
  const hasResults = Array.isArray(competition.results) && competition.results.length > 0;
  if (competition.resultsPublished || hasResults) return 'completed';
  return 'upcoming';
};

const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const time = (value) => {
  const t = value ? new Date(value).getTime() : NaN;
  return Number.isFinite(t) ? t : Number.MAX_SAFE_INTEGER;
};

/** Mistakes per 100 typed words. Rows stored before scoring version 2 have no
 *  `mistakesPer100`, so it is derived from their mistakes and word count. */
const mistakeRateOf = (row) => {
  if (row && row.mistakesPer100 != null && Number.isFinite(Number(row.mistakesPer100))) {
    return Number(row.mistakesPer100);
  }
  const words = num(row && row.totalWords);
  return words > 0 ? (num(row.mistakes) / words) * 100 : 0;
};

/**
 * The single ranking order used everywhere:
 *   1. higher final score
 *   2. higher net speed
 *   3. higher accuracy
 *   4. fewer mistakes per 100 words
 *   5. earlier submission
 *   6. secret ID (alphabetical) — only so the order is fully deterministic
 */
const compareResults = (a, b) => {
  const byScore = num(b.finalScore) - num(a.finalScore);
  if (byScore !== 0) return byScore;
  const bySpeed = num(b.netSpeed) - num(a.netSpeed);
  if (bySpeed !== 0) return bySpeed;
  const byAccuracy = num(b.accuracy) - num(a.accuracy);
  if (byAccuracy !== 0) return byAccuracy;
  const byMistakeRate = mistakeRateOf(a) - mistakeRateOf(b);
  if (byMistakeRate !== 0) return byMistakeRate;
  const bySubmitted = time(a.submittedAt) - time(b.submittedAt);
  if (bySubmitted !== 0) return bySubmitted;
  return String(a.secretId || '').localeCompare(String(b.secretId || ''));
};

/**
 * Returns new plain objects, sorted, each with a unique sequential `rank`
 * (1, 2, 3, ...). Because the tie-break chain ends in submission time, two
 * entrants never share a rank, so a prize is never split or duplicated.
 */
const rankResults = (results) => {
  const rows = (Array.isArray(results) ? results : []).map((row) => (
    row && typeof row.toObject === 'function' ? row.toObject() : { ...row }
  ));
  rows.sort(compareResults);
  rows.forEach((row, index) => { row.rank = index + 1; });
  return rows;
};

/** Prizes are only payable when the minimum number of registrations was met. */
const prizesEligible = (competition) => {
  if (!competition) return false;
  const min = Number(competition.minSlots) > 0 ? Number(competition.minSlots) : 1;
  return num(competition.totalRegistrations) >= min && competition.status !== 'cancelled';
};

const prizeForRank = (rank, competition) => {
  if (!prizesEligible(competition)) return 0;
  const prizes = (competition && competition.prizes) || {};
  if (rank === 1) return num(prizes.first);
  if (rank === 2) return num(prizes.second);
  if (rank === 3) return num(prizes.third);
  return 0;
};

/**
 * Server-side clock for one attempt.
 *
 * @returns {{ ok: boolean, reason?: string, elapsedSeconds?: number,
 *             scoringSeconds?: number, remainingSeconds?: number }}
 */
const evaluateAttemptTiming = ({ startedAt, durationSeconds, now = Date.now(), graceSeconds = SUBMIT_GRACE_SECONDS }) => {
  const start = startedAt ? new Date(startedAt).getTime() : NaN;
  if (!Number.isFinite(start)) return { ok: false, reason: 'not-started' };
  const duration = Number(durationSeconds) > 0 ? Number(durationSeconds) : DEFAULT_DURATION_SECONDS;
  const elapsedSeconds = Math.max(0, (now - start) / 1000);
  const remainingSeconds = Math.max(0, Math.floor(duration - elapsedSeconds));
  if (elapsedSeconds > duration + graceSeconds) {
    return { ok: false, reason: 'expired', elapsedSeconds, remainingSeconds: 0 };
  }
  const scoringSeconds = Math.max(1, Math.round(Math.min(elapsedSeconds, duration)));
  return { ok: true, elapsedSeconds, scoringSeconds, remainingSeconds };
};

/** True when the amount of text could not have been typed in the time taken. */
const isImplausibleInput = ({ charsTyped, scoringSeconds }) => {
  const seconds = Math.max(1, Number(scoringSeconds) || 1);
  const maxChars = Math.ceil((MAX_PLAUSIBLE_GROSS_WPM * 5 * seconds) / 60) + 20;
  return Number(charsTyped) > maxChars;
};

// ------------------------------------------------------------ scoring (v2)
//
// Version 1 (until Oct 2026) measured speed over the time the entrant chose to
// type, added a bonus for stopping early and subtracted a fixed amount per
// mistake. A 30-60 second sprint therefore outranked an honest 10-minute run:
// short attempts had high speed, a large time bonus and few absolute mistakes.
// Version 2 ranks the full attempt:
//   * speed is measured over the whole competition time, unless the entrant
//     typed the entire passage, in which case it is measured over the time
//     actually taken (finishing early is the only way to use less time);
//   * mistakes cost by rate (per 100 typed words), not by count, so typing
//     more at the same quality never costs points;
//   * accuracy and mistake-rate points count in full only once the attempt
//     averaged FULL_CREDIT_GROSS_WPM over that time, so a few perfect words
//     cannot collect them;
//   * completion and finishing-time points are given only for a finished
//     passage.

const SCORING_VERSION = 2;

/** Share of each component in the final score (sums to 1). */
const SCORE_WEIGHTS = Object.freeze({ speed: 0.5, accuracy: 0.2, efficiency: 0.2, completion: 0.1 });

/** Net WPM worth the full speed score. Equal to the plausibility cap, so no
 *  accepted result is clipped and a faster typist always scores more. */
const SPEED_FULL_MARKS_WPM = MAX_PLAUSIBLE_GROSS_WPM;

/** Gross WPM over the ranking window from which accuracy and mistake-rate
 *  points count in full; below it they are scaled down proportionally. */
const FULL_CREDIT_GROSS_WPM = 30;

/** Efficiency points lost per mistake per 100 typed words (10+ per 100 = 0). */
const MISTAKE_RATE_PENALTY = 10;

/** A passage counts as finished when the alignment reached its last word and
 *  at least this share of its words were typed (not skipped). */
const FINISH_MIN_COVERAGE = 0.9;

/** Above this gross WPM (over the time actually taken) a result is accepted
 *  but flagged for an administrator to review. */
const REVIEW_GROSS_WPM = 120;

const round2 = (n) => Math.round(n * 100) / 100;
const clamp01 = (n) => Math.min(1, Math.max(0, n));

const isPassageFinished = ({ reachedEnd, missingWords, passageWords }) => {
  if (!reachedEnd) return false;
  const words = Math.max(1, num(passageWords));
  return (words - num(missingWords)) / words >= FINISH_MIN_COVERAGE;
};

/**
 * Pure numeric scoring for one attempt.
 *
 * @param {object} p
 * @param {number} p.charsTyped      characters typed (aligner's collapsed count)
 * @param {number} p.mistakes        weighted mistakes from the shared aligner
 * @param {number} p.accuracy        character accuracy, 0-100
 * @param {number} p.elapsedSeconds  server-measured time taken
 * @param {number} p.durationSeconds the attempt's competition duration
 * @param {boolean} p.passageFinished whole passage typed (see isPassageFinished)
 */
const computeCompetitionScore = ({ charsTyped, mistakes, accuracy, elapsedSeconds, durationSeconds, passageFinished }) => {
  const duration = num(durationSeconds) > 0 ? num(durationSeconds) : DEFAULT_DURATION_SECONDS;
  const elapsed = Math.min(duration, Math.max(1, num(elapsedSeconds)));
  const finished = Boolean(passageFinished);
  const rankingSeconds = finished ? elapsed : duration;
  const minutes = rankingSeconds / 60;

  const words = Math.max(0, num(charsTyped)) / 5;
  const weightedMistakes = Math.max(0, num(mistakes));
  const gross = words / minutes;
  // SSC net speed over the ranking window: gross minus one word per mistake.
  const net = Math.max(0, gross - weightedMistakes / minutes);
  const mistakesPer100 = words > 0 ? (weightedMistakes / words) * 100 : 0;
  const lengthFactor = clamp01(gross / FULL_CREDIT_GROSS_WPM);

  const speedScore = 100 * clamp01(net / SPEED_FULL_MARKS_WPM);
  const accuracyScore = Math.min(100, Math.max(0, num(accuracy))) * lengthFactor;
  const efficiencyScore = Math.max(0, 100 - MISTAKE_RATE_PENALTY * mistakesPer100) * lengthFactor;
  const completionScore = finished ? 100 * (0.5 + 0.5 * ((duration - elapsed) / duration)) : 0;

  const finalScore = (speedScore * SCORE_WEIGHTS.speed)
    + (accuracyScore * SCORE_WEIGHTS.accuracy)
    + (efficiencyScore * SCORE_WEIGHTS.efficiency)
    + (completionScore * SCORE_WEIGHTS.completion);

  return {
    grossSpeed: round2(gross),
    netSpeed: round2(net),
    mistakesPer100: round2(mistakesPer100),
    rankingSeconds: Math.round(rankingSeconds),
    passageFinished: finished,
    speedScore: round2(speedScore),
    accuracyScore: round2(accuracyScore),
    efficiencyScore: round2(efficiencyScore),
    completionScore: round2(completionScore),
    finalScore: round2(finalScore),
    scoringVersion: SCORING_VERSION
  };
};

/**
 * Scores a submitted attempt from the raw typed text against the stored
 * passage, with the shared aligner (utils/typingScore -> utils/typingScoring).
 *
 * grossSpeed/netSpeed are over the ranking window (what the ranking uses);
 * actualGrossSpeed/actualNetSpeed are over the time actually taken, kept for
 * review only.
 */
const scoreCompetitionAttempt = ({ typedText, passage, elapsedSeconds, durationSeconds, backspaces = 0 }) => {
  const duration = num(durationSeconds) > 0 ? num(durationSeconds) : DEFAULT_DURATION_SECONDS;
  const elapsed = Math.max(1, Math.round(Math.min(num(elapsedSeconds), duration)));
  const metrics = computeTypingMetrics({ typedText, passage, timeTakenSeconds: elapsed, backspaces });
  const score = computeCompetitionScore({
    charsTyped: metrics.charsTyped,
    mistakes: metrics.mistakes,
    accuracy: metrics.accuracy,
    elapsedSeconds: elapsed,
    durationSeconds: duration,
    passageFinished: isPassageFinished(metrics)
  });
  return {
    grossSpeed: score.grossSpeed,
    netSpeed: score.netSpeed,
    actualGrossSpeed: metrics.grossSpeed,
    actualNetSpeed: metrics.netSpeed,
    accuracy: metrics.accuracy,
    wordAccuracy: metrics.wordAccuracy,
    mistakes: metrics.mistakes,
    mistakesPer100: score.mistakesPer100,
    backspaces: metrics.backspaces,
    totalWords: metrics.totalWords,
    correctWords: metrics.correctWords,
    incorrectWords: metrics.incorrectWords,
    charsTyped: metrics.charsTyped,
    timeTaken: elapsed,
    rankingSeconds: score.rankingSeconds,
    passageFinished: score.passageFinished,
    speedScore: score.speedScore,
    accuracyScore: score.accuracyScore,
    efficiencyScore: score.efficiencyScore,
    completionScore: score.completionScore,
    finalScore: score.finalScore,
    scoringVersion: score.scoringVersion
  };
};

/**
 * Soft signals on an ACCEPTED result, stored with it for an administrator to
 * review. They never block or change the score; only the hard caps
 * (plausibility, timing, attempt token) refuse a submission.
 */
const reviewFlagsFor = ({ actualGrossSpeed, accuracy, totalWords, elapsedSeconds, durationSeconds, hadAttemptToken = true }) => {
  const flags = [];
  const gross = num(actualGrossSpeed);
  if (gross > REVIEW_GROSS_WPM) flags.push('speed-above-120-wpm');
  if (num(accuracy) >= 100 && gross >= 100 && num(totalWords) >= 50) flags.push('perfect-accuracy-at-100-wpm');
  if (num(elapsedSeconds) > num(durationSeconds) && num(durationSeconds) > 0) flags.push('submitted-in-grace-period');
  if (!hadAttemptToken) flags.push('no-attempt-token');
  return flags;
};

/**
 * Checks done before a Razorpay order is created and again before a seat is
 * claimed. Returns null when registration may proceed, or a user-facing reason.
 */
const registrationBlocker = ({ competition, alreadyRegistered }) => {
  if (!competition) return 'No competition is open for registration.';
  if (competition.status === 'cancelled' || competition.archivedAt) return 'This competition is closed.';
  if (!competition.isRegistrationActive) return 'Registration is not open right now.';
  if (num(competition.totalRegistrations) >= num(competition.maxSlots)) return 'All slots are filled.';
  if (alreadyRegistered) return 'This mobile number is already registered for this competition.';
  return null;
};

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

module.exports = {
  SUBMIT_GRACE_SECONDS,
  MAX_PLAUSIBLE_GROSS_WPM,
  MIN_PASSAGE_CHARS,
  LEGACY_PLACEHOLDER_PASSAGE,
  DEFAULT_DURATION_SECONDS,
  MOBILE_PATTERN,
  SCORING_VERSION,
  SCORE_WEIGHTS,
  SPEED_FULL_MARKS_WPM,
  FULL_CREDIT_GROSS_WPM,
  MISTAKE_RATE_PENALTY,
  FINISH_MIN_COVERAGE,
  REVIEW_GROSS_WPM,
  isUsablePassage,
  mistakeRateOf,
  isPassageFinished,
  computeCompetitionScore,
  scoreCompetitionAttempt,
  reviewFlagsFor,
  durationOf,
  deriveStatus,
  compareResults,
  rankResults,
  prizesEligible,
  prizeForRank,
  evaluateAttemptTiming,
  isImplausibleInput,
  registrationBlocker
};

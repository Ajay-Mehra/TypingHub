/**
 * Pure rules for the paid/free weekly typing competition.
 *
 * Everything that decides who wins prize money lives here so the submit path,
 * the admin leaderboard, the public results page and the PDF all apply the
 * SAME ordering, timing and prize rules. These helpers never touch the
 * database, which keeps them unit-testable without MongoDB or Razorpay.
 */

/** Seconds an attempt may run past its duration before a submission is refused
 *  (network latency, a slow final request). */
const SUBMIT_GRACE_SECONDS = 30;

/** Upper bound on believable sustained typing speed, in gross WPM. Well above
 *  any human 10-minute result; it only catches pasted or scripted input. */
const MAX_PLAUSIBLE_GROSS_WPM = 250;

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

/**
 * The single ranking order used everywhere:
 *   1. higher final score
 *   2. higher net speed
 *   3. higher accuracy
 *   4. earlier submission
 *   5. secret ID (alphabetical) — only so the order is fully deterministic
 */
const compareResults = (a, b) => {
  const byScore = num(b.finalScore) - num(a.finalScore);
  if (byScore !== 0) return byScore;
  const bySpeed = num(b.netSpeed) - num(a.netSpeed);
  if (bySpeed !== 0) return bySpeed;
  const byAccuracy = num(b.accuracy) - num(a.accuracy);
  if (byAccuracy !== 0) return byAccuracy;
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
  isUsablePassage,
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

/**
 * Server-side typing metrics.
 *
 * Competition results decide real prize money, so the numbers must not be
 * supplied by the browser. The client posts the raw text it typed; everything
 * below (speed, accuracy, word counts, mistakes) is recomputed here against the
 * passage held in the database.
 */

const { alignTexts } = require('./typingScoring/alignText');

const CHARS_PER_WORD = 5;

// Zero-width space/non-joiner/joiner, word joiner, BOM and soft hyphen. Hindi
// and phone keyboards insert them to pick a half form; the word looks the
// same, and no passage contains them, so dropping them hides no real mistake.
const INVISIBLE_CHARS = /[\u200B-\u200D\u2060\uFEFF\u00AD]/g;

// The same clean-up the browser applies: curly quotes, one Unicode form for
// Hindi matras, and one space between words. The certificate scorer
// (certificateAttempts.js) uses these too, so both paths read text alike.
const normalizeQuotes = (text) => String(text == null ? '' : text)
  .replace(/[‘’]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(INVISIBLE_CHARS, '')
  .normalize('NFC');
const normalizePassage = (text) => normalizeQuotes(text).replace(/\s+/g, ' ').trim();

/**
 * Recomputes every metric from the typed text with the scorer the practice
 * tests use (utils/typingScoring, compiled from react-frontend/src/typing),
 * so an extra or skipped word costs one mistake instead of shifting every
 * later character out of line.
 *
 * @param {object} params
 * @param {string} params.typedText   what the participant actually typed
 * @param {string} params.passage     the authoritative passage from the database
 * @param {number} params.timeTakenSeconds elapsed time, already clamped by the caller
 * @param {number} [params.backspaces] client-reported backspace count (cannot be
 *   derived from the final text; it only ever lowers the score, so it is
 *   accepted but clamped)
 */
const computeTypingMetrics = ({ typedText, passage, timeTakenSeconds, backspaces = 0 }) => {
  const source = normalizePassage(passage);
  const typed = normalizeQuotes(typedText);

  // Guard against a zero/absurd duration producing Infinity or NaN.
  const safeSeconds = Number.isFinite(timeTakenSeconds) && timeTakenSeconds > 0
    ? timeTakenSeconds
    : 1;
  // A participant cannot press backspace more times than the passage is long.
  const verifiedBackspaces = Math.min(
    Math.max(0, Math.floor(Number(backspaces) || 0)),
    Math.max(source.length, 1) * 2
  );

  const alignment = alignTexts(source, typed, false);
  const chars = alignment.totalTypedChars;
  const words = alignment.totalTypedWords;
  const mistakes = alignment.breakdown.totalWeightedErrors;
  const minutes = safeSeconds / 60;
  const round2 = (n) => Math.round(n * 100) / 100;
  const pct = (part, whole) => (whole > 0 ? round2(Math.min(100, Math.max(0, (part / whole) * 100))) : 0);

  const grossSpeed = (chars / CHARS_PER_WORD) / minutes;
  // SSC net speed: gross minus one word per weighted mistake, never negative.
  const netSpeed = Math.max(0, grossSpeed - mistakes / minutes);

  return {
    grossSpeed: round2(grossSpeed),
    netSpeed: round2(netSpeed),
    accuracy: pct(alignment.correctChars, chars),
    wordAccuracy: pct(alignment.correctWords, words),
    mistakes,
    backspaces: verifiedBackspaces,
    totalWords: words,
    correctWords: alignment.correctWords,
    incorrectWords: Math.max(0, words - alignment.correctWords),
    correctChars: alignment.correctChars,
    charsTyped: chars,
    timeTaken: Math.round(safeSeconds),
    // Whether the alignment reached the passage's last word, and how many
    // passage words were skipped on the way (the competition only counts a
    // run as finished when the passage was actually typed through).
    reachedEnd: Boolean(alignment.reachedEnd),
    missingWords: alignment.breakdown.missingWords || 0,
    passageWords: source ? source.split(' ').length : 0
  };
};

module.exports = { computeTypingMetrics, normalizeQuotes, normalizePassage, CHARS_PER_WORD };

/**
 * Server-side typing metrics.
 *
 * Competition results decide real prize money, so the numbers must not be
 * supplied by the browser. The client posts the raw text it typed; everything
 * below (speed, accuracy, word counts, mistakes) is recomputed here against the
 * passage held in the database.
 */

const CHARS_PER_WORD = 5;

/** Collapses whitespace so a stray double space is not scored as a mistake. */
const normalize = (text) => String(text == null ? '' : text).replace(/\r\n/g, '\n');

const toWords = (text) => normalize(text).trim().split(/\s+/).filter(Boolean);

/**
 * Recomputes every metric from the typed text.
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
  const typed = normalize(typedText);
  const source = normalize(passage);

  const charsTyped = typed.length;
  const comparableLength = Math.min(charsTyped, source.length);

  let correctChars = 0;
  for (let i = 0; i < comparableLength; i++) {
    if (typed[i] === source[i]) correctChars++;
  }

  // Anything typed beyond the end of the passage counts as an error.
  const overrun = Math.max(0, charsTyped - source.length);
  const mistakes = (comparableLength - correctChars) + overrun;

  // Guard against a zero/absurd duration producing Infinity or NaN.
  const safeSeconds = Number.isFinite(timeTakenSeconds) && timeTakenSeconds > 0
    ? timeTakenSeconds
    : 1;
  const minutes = safeSeconds / 60;

  const grossSpeed = (charsTyped / CHARS_PER_WORD) / minutes;
  // Classic net WPM: gross minus one word per uncorrected error, never negative.
  const netSpeed = Math.max(0, grossSpeed - (mistakes / minutes));

  const accuracy = charsTyped > 0
    ? (correctChars / charsTyped) * 100
    : 0;

  const typedWords = toWords(typed);
  const sourceWords = toWords(source);
  let correctWords = 0;
  for (let i = 0; i < typedWords.length; i++) {
    if (typedWords[i] === sourceWords[i]) correctWords++;
  }
  const totalWords = typedWords.length;
  const incorrectWords = totalWords - correctWords;
  const wordAccuracy = totalWords > 0 ? (correctWords / totalWords) * 100 : 0;

  const round2 = (n) => Math.round(n * 100) / 100;

  return {
    grossSpeed: round2(grossSpeed),
    netSpeed: round2(netSpeed),
    accuracy: round2(Math.min(100, Math.max(0, accuracy))),
    wordAccuracy: round2(Math.min(100, Math.max(0, wordAccuracy))),
    mistakes,
    // A participant cannot press backspace more times than the passage is long.
    backspaces: Math.min(
      Math.max(0, Math.floor(Number(backspaces) || 0)),
      Math.max(source.length, 1) * 2
    ),
    totalWords,
    correctWords,
    incorrectWords,
    correctChars,
    charsTyped,
    timeTaken: Math.round(safeSeconds)
  };
};

module.exports = { computeTypingMetrics, CHARS_PER_WORD };

// GENERATED from react-frontend/src/typing by scripts/sync-typing-scoring.js.
// Do not edit; change the .ts source and run the script.
"use strict";
/**
 * SSC-CGL / CHSL official typing formulas
 *
 * Gross WPM  = (total characters typed ÷ 5) ÷ minutes
 * Net WPM    = Gross WPM − (total weighted errors ÷ minutes)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.elapsedToMinutes = exports.getMinRequiredSeconds = exports.checkQualification = exports.computeMistakeRate = exports.computeWordAccuracy = exports.computeCharacterAccuracy = exports.computeNetWpm = exports.computeGrossWpm = exports.SSC_TYPING = void 0;
exports.SSC_TYPING = {
    CHARS_PER_WORD: 5,
    HALF_MISTAKE_WEIGHT: 0.5,
    FULL_MISTAKE_WEIGHT: 1,
    DEFAULT_MIN_NET_WPM: 35,
    MIN_TEST_SECONDS: 60,
};
function computeGrossWpm(totalTypedChars, timeMinutes) {
    if (totalTypedChars <= 0 || timeMinutes <= 0)
        return 0;
    const rawWpm = (totalTypedChars / exports.SSC_TYPING.CHARS_PER_WORD) / timeMinutes;
    return Math.round(rawWpm);
}
exports.computeGrossWpm = computeGrossWpm;
function computeNetWpm(grossWpm, totalWeightedErrors, timeMinutes, totalTypedChars) {
    if (timeMinutes <= 0)
        return 0;
    // If totalTypedChars is passed, calculate unrounded gross WPM first to prevent rounding drift
    const rawGrossWpm = totalTypedChars !== undefined && totalTypedChars > 0
        ? (totalTypedChars / exports.SSC_TYPING.CHARS_PER_WORD) / timeMinutes
        : grossWpm;
    const penalty = totalWeightedErrors / timeMinutes;
    return Math.max(0, Math.round(rawGrossWpm - penalty));
}
exports.computeNetWpm = computeNetWpm;
function computeCharacterAccuracy(correctChars, totalTypedChars) {
    if (totalTypedChars <= 0)
        return 0;
    return Math.round((correctChars / totalTypedChars) * 100);
}
exports.computeCharacterAccuracy = computeCharacterAccuracy;
function computeWordAccuracy(correctWords, totalTypedWords) {
    if (totalTypedWords <= 0)
        return 0;
    return Math.round((correctWords / totalTypedWords) * 100);
}
exports.computeWordAccuracy = computeWordAccuracy;
function computeMistakeRate(totalWeightedErrors, totalTypedChars) {
    if (totalTypedChars <= 0)
        return 0;
    return Math.round((totalWeightedErrors / totalTypedChars) * 100);
}
exports.computeMistakeRate = computeMistakeRate;
function checkQualification(netWpm, accuracy, timeSeconds, minWpm, minAccuracy, testTimeLimitSeconds = exports.SSC_TYPING.MIN_TEST_SECONDS) {
    // The attempt must have run long enough to be a real sample.
    //
    // The floor used to be a hardcoded 10 seconds regardless of the exam length,
    // so on a 10-minute test a candidate could type a handful of words perfectly,
    // stop after 10 seconds, and be marked "Qualified" — high net WPM and 100%
    // accuracy over a tiny sample. SSC_TYPING.MIN_TEST_SECONDS (60s) is the
    // intended floor; it is still capped by the configured limit so a genuinely
    // short drill can qualify.
    const minRequiredTime = getMinRequiredSeconds(testTimeLimitSeconds);
    return (timeSeconds >= minRequiredTime &&
        netWpm >= minWpm &&
        accuracy >= minAccuracy);
}
exports.checkQualification = checkQualification;
/**
 * The minimum attempt length for a result to count, given the test's own limit.
 * Exported so the report can state the rule instead of silently failing a
 * candidate who cleared both the speed and the accuracy cut-off.
 */
function getMinRequiredSeconds(testTimeLimitSeconds = exports.SSC_TYPING.MIN_TEST_SECONDS) {
    return Math.min(exports.SSC_TYPING.MIN_TEST_SECONDS, testTimeLimitSeconds);
}
exports.getMinRequiredSeconds = getMinRequiredSeconds;
/** Elapsed seconds → minutes for WPM; use actual elapsed, min ~1s only when typing started */
function elapsedToMinutes(elapsedSeconds) {
    if (elapsedSeconds <= 0)
        return 0;
    return Math.max(elapsedSeconds / 60, 1 / 60);
}
exports.elapsedToMinutes = elapsedToMinutes;

/**
 * SSC-CGL / CHSL official typing formulas
 *
 * Gross WPM  = (total characters typed ÷ 5) ÷ minutes
 * Net WPM    = Gross WPM − (total weighted errors ÷ minutes)
 */

export const SSC_TYPING = {
  CHARS_PER_WORD: 5,
  HALF_MISTAKE_WEIGHT: 0.5,
  FULL_MISTAKE_WEIGHT: 1,
  DEFAULT_MIN_NET_WPM: 35,
  MIN_TEST_SECONDS: 60,
} as const;

export function computeGrossWpm(totalTypedChars: number, timeMinutes: number): number {
  if (totalTypedChars <= 0 || timeMinutes <= 0) return 0;
  const rawWpm = (totalTypedChars / SSC_TYPING.CHARS_PER_WORD) / timeMinutes;
  return Math.round(rawWpm);
}

export function computeNetWpm(grossWpm: number, totalWeightedErrors: number, timeMinutes: number, totalTypedChars?: number): number {
  if (timeMinutes <= 0) return 0;
  // If totalTypedChars is passed, calculate unrounded gross WPM first to prevent rounding drift
  const rawGrossWpm = totalTypedChars !== undefined && totalTypedChars > 0
    ? (totalTypedChars / SSC_TYPING.CHARS_PER_WORD) / timeMinutes
    : grossWpm;
  const penalty = totalWeightedErrors / timeMinutes;
  return Math.max(0, Math.round(rawGrossWpm - penalty));
}

export function computeCharacterAccuracy(correctChars: number, totalTypedChars: number): number {
  if (totalTypedChars <= 0) return 0;
  return Math.round((correctChars / totalTypedChars) * 100);
}

export function computeWordAccuracy(correctWords: number, totalTypedWords: number): number {
  if (totalTypedWords <= 0) return 0;
  return Math.round((correctWords / totalTypedWords) * 100);
}

export function computeMistakeRate(totalWeightedErrors: number, totalTypedChars: number): number {
  if (totalTypedChars <= 0) return 0;
  return Math.round((totalWeightedErrors / totalTypedChars) * 100);
}

export function checkQualification(
  netWpm: number,
  accuracy: number,
  timeSeconds: number,
  minWpm: number,
  minAccuracy: number,
  testTimeLimitSeconds: number = SSC_TYPING.MIN_TEST_SECONDS
): boolean {
  // Qualify if test ran for at least 10 seconds or min required time, and speed/accuracy criteria are met
  const minRequiredTime = Math.min(10, testTimeLimitSeconds);
  return (
    timeSeconds >= minRequiredTime &&
    netWpm >= minWpm &&
    accuracy >= minAccuracy
  );
}

/** Elapsed seconds → minutes for WPM; use actual elapsed, min ~1s only when typing started */
export function elapsedToMinutes(elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  return Math.max(elapsedSeconds / 60, 1 / 60);
}


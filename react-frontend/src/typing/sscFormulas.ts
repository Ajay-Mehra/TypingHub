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
  return Math.round((totalTypedChars / SSC_TYPING.CHARS_PER_WORD) / timeMinutes);
}

export function computeNetWpm(grossWpm: number, totalWeightedErrors: number, timeMinutes: number): number {
  if (timeMinutes <= 0) return 0;
  const penalty = totalWeightedErrors / timeMinutes;
  return Math.max(0, Math.round(grossWpm - penalty));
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
  minAccuracy: number
): boolean {
  return (
    timeSeconds >= SSC_TYPING.MIN_TEST_SECONDS &&
    netWpm >= minWpm &&
    accuracy >= minAccuracy
  );
}

/** Elapsed seconds → minutes for WPM; use actual elapsed, min ~1s only when typing started */
export function elapsedToMinutes(elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  return Math.max(elapsedSeconds / 60, 1 / 60);
}

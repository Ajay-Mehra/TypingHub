/**
 * The Complete Typing Course's Level 30 pass rule, shared by the level page
 * that records a pass and the dashboard that offers the course certificate,
 * so the two cannot drift apart. Kept apart from the drill scorer so the
 * dashboard does not load the alignment code.
 */
import { checkQualification, getMinRequiredSeconds } from './sscFormulas';

/** The Level 30 final assessment bar printed on the graduation modal. */
export const LEVEL30_PASS = { minWpm: 30, minAccuracy: 95 } as const;

export interface Level30Result {
  wpm: number;
  accuracy: number;
  passed: boolean;
  /** Submitted before the shortest attempt that counts as a real sample. */
  tooShort: boolean;
  minSeconds: number;
}

const toNumber = (value: unknown): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

/**
 * Level 30 result from the typing engine's numbers. A real 0 WPM / 0% used to
 * be replaced with 30 / 95 (`|| 30`), which passed and printed on a
 * certificate after typing nothing.
 */
export function evaluateLevel30(
  results: { netSpeed?: unknown; accuracy?: unknown; timeTaken?: unknown },
  timeLimitSeconds: number
): Level30Result {
  const wpm = Math.round(toNumber(results.netSpeed));
  const accuracy = Math.round(toNumber(results.accuracy));
  const seconds = toNumber(results.timeTaken);
  const minSeconds = getMinRequiredSeconds(timeLimitSeconds);
  return {
    wpm,
    accuracy,
    passed: checkQualification(wpm, accuracy, seconds, LEVEL30_PASS.minWpm, LEVEL30_PASS.minAccuracy, timeLimitSeconds),
    tooShort: seconds < minSeconds,
    minSeconds,
  };
}

const isPassingScore = (wpm: number, accuracy: number) =>
  wpm >= LEVEL30_PASS.minWpm && accuracy >= LEVEL30_PASS.minAccuracy && accuracy <= 100;

/**
 * The Level 30 pass the course certificate may print, or null when there is
 * none. Reads the result the level page stores on a pass, and otherwise the
 * Level 30 attempt history kept by older versions of the page, which saved the
 * engine's real numbers but marked a failed Level 30 complete as well.
 */
export function passedLevel30Result(
  progress: unknown,
  level30History: unknown
): { wpm: number; accuracy: number } | null {
  const stored = (progress as { level30Result?: { wpm?: unknown; accuracy?: unknown } } | null)?.level30Result;
  if (stored) {
    const wpm = Math.round(toNumber(stored.wpm));
    const accuracy = Math.round(toNumber(stored.accuracy));
    if (isPassingScore(wpm, accuracy)) return { wpm, accuracy };
  }

  let best: { wpm: number; accuracy: number } | null = null;
  if (Array.isArray(level30History)) {
    for (const attempt of level30History) {
      const wpm = Math.round(toNumber(attempt?.wpm));
      const accuracy = Math.round(toNumber(attempt?.accuracy));
      const seconds = toNumber(attempt?.time);
      if (!isPassingScore(wpm, accuracy) || seconds < getMinRequiredSeconds()) continue;
      if (!best || wpm > best.wpm) best = { wpm, accuracy };
    }
  }
  return best;
}

/**
 * Stars and pass rule for a course level (TypingClub / typing.com style,
 * accuracy first). Measured on the level's check screen (lesson levels) or the
 * engine attempt (engine levels), using FIRST-TRY accuracy: a key that was
 * wrong and then fixed with Backspace still counts as an error.
 *
 *   0 stars: below the pass floor, the level stays open
 *   1 star:  pass floor met (pass.minAccuracy and pass.minWpm)
 *   2 stars: goal accuracy met as well
 *   3 stars: goal accuracy and goal speed
 *
 * Engine levels judged by an exam rule pass when the exam rule qualifies; their
 * stars still come from the same numbers.
 */
import type { CourseLevelV2, ScreenResult } from './types';

export function starsFor(level: Pick<CourseLevelV2, 'pass' | 'goal'>, r: Pick<ScreenResult, 'netWpm' | 'firstTryAccuracy'>): 0 | 1 | 2 | 3 {
  const acc = r.firstTryAccuracy;
  if (acc < level.pass.minAccuracy || r.netWpm < level.pass.minWpm) return 0;
  if (acc < level.goal.accuracy) return 1;
  if (r.netWpm < level.goal.wpm) return 2;
  return 3;
}

/** Best stars per level are kept; a later weaker attempt never lowers them. */
export const bestStars = (a: number | undefined, b: number | undefined): number => Math.max(a || 0, b || 0);

/** Total stars across a track and the maximum possible. */
export function starTotals(stars: Record<string, number> | undefined, levelIds: number[]) {
  const got = levelIds.reduce((sum, id) => sum + Math.min(3, Math.max(0, (stars || {})[String(id)] || 0)), 0);
  return { got, max: levelIds.length * 3 };
}

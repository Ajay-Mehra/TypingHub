/**
 * Scoring for the Complete Typing Course drills (levels 1-13).
 *
 * These levels used to compare the typed text with the drill one character at
 * a time by index, so a single dropped or extra letter shifted every later
 * character and the rest of the drill counted as wrong (one slip read as 4%
 * accuracy and hundreds of errors). They now use the same alignment scorer as
 * levels 14-30 and every exam page. The Level 30 rule is in courseCompletion.
 */
import { AlignmentResult } from './alignmentTypes';
import { alignTexts } from './alignText';
import { alignmentToTypingStats } from './buildForensicReport';

export interface DrillScore {
  alignment: AlignmentResult;
  /** Passage index of the next character to type (the highlighted key). */
  cursor: number;
  /** The typing has reached the last character of the drill. */
  reachedEnd: boolean;
}

/**
 * Aligns a drill attempt. `final` scores the last word as finished (on Submit
 * or at the end of the passage) instead of as a word still being typed.
 */
export function scoreDrill(passage: string, typed: string, final = false): DrillScore {
  const endsWithSpace = /\s$/.test(typed);
  const alignment = alignTexts(passage, typed, !final && typed.length > 0 && !endsWithSpace);
  const highlights = alignment.passageHighlights;

  let lastReached = -1;
  for (let i = highlights.length - 1; i >= 0; i--) {
    if (highlights[i] !== 'none') {
      lastReached = i;
      break;
    }
  }

  // Spaces are never highlighted, so step over the gap after a finished word.
  let cursor = lastReached + 1;
  if (endsWithSpace) {
    while (cursor < passage.length && /\s/.test(passage[cursor])) cursor++;
  }

  const lastChar = passage.replace(/\s+$/, '').length - 1;
  return {
    alignment,
    cursor: Math.min(cursor, passage.length),
    reachedEnd: lastChar >= 0 && lastReached >= lastChar,
  };
}

/** Speed, accuracy and mistakes for a drill attempt, from the shared scorer. */
export function drillTypingStats(
  score: DrillScore,
  elapsedSeconds: number,
  targetWpm: number,
  targetAccuracy: number
) {
  return alignmentToTypingStats(score.alignment, Math.max(0, elapsedSeconds), 0, 0, targetWpm, targetAccuracy);
}

/**
 * A drill is complete only when it was typed to the end and the level's net
 * speed and accuracy targets were met. Any Submit used to mark the level
 * complete and unlock the next one.
 */
export function isDrillPassed(
  stats: { netSpeed: number; accuracy: number },
  reachedEnd: boolean,
  targetWpm: number,
  targetAccuracy: number
): boolean {
  return reachedEnd && stats.netSpeed >= targetWpm && stats.accuracy >= targetAccuracy;
}

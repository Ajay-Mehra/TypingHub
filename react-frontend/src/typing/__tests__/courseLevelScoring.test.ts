/// <reference types="jest" />
import { drillTypingStats, isDrillPassed, scoreDrill } from '../courseLevelScoring';
import { LEVEL30_PASS, evaluateLevel30, passedLevel30Result } from '../courseCompletion';
import level10 from '../../data/levels/level10.json';

/**
 * Regression tests for the Complete Typing Course levels.
 *
 * Levels 1-13 compared typed text with the drill by index, so one dropped
 * letter made the rest of the drill wrong; any Submit completed a level; and a
 * Level 30 attempt of 0 WPM / 0% was rewritten to 30 / 95 and passed.
 */

const DRILL = (level10 as { practice: string[] }).practice.join(' ');

describe('course drills use the shared alignment scorer', () => {
  const firstPart = DRILL.slice(0, DRILL.slice(0, 400).lastIndexOf(' ') + 1);

  it('counts one dropped letter as one mistake, not the rest of the drill', () => {
    const typed = firstPart.replace('brown', 'bown');
    const stats = drillTypingStats(scoreDrill(DRILL, typed, true), 120, 15, 76);
    expect(stats.mistakes).toBe(1);
    expect(stats.accuracy).toBeGreaterThanOrEqual(99);
    expect(stats.netSpeed).toBeGreaterThanOrEqual(stats.grossSpeed - 1);
  });

  it('counts one extra letter as one mistake', () => {
    const typed = firstPart.replace('quick', 'quiick');
    const stats = drillTypingStats(scoreDrill(DRILL, typed, true), 120, 15, 76);
    expect(stats.mistakes).toBe(1);
    expect(stats.accuracy).toBeGreaterThanOrEqual(99);
  });

  it('keeps the highlighted key on the next passage character after a slip', () => {
    const passage = 'the quick brown fox';
    expect(scoreDrill(passage, 'the qu').cursor).toBe(6);
    expect(scoreDrill(passage, 'the quick').cursor).toBe(9);
    expect(scoreDrill(passage, 'the quick ').cursor).toBe(10);
    // "brown" typed as "bown": the next key is still the space after it.
    expect(scoreDrill(passage, 'the quick bown').cursor).toBe(15);
    expect(scoreDrill(passage, 'the quick bown ').cursor).toBe(16);
  });

  it('marks only the wrong letter, not every later one', () => {
    const passage = 'asdf jkl; asdf';
    const { alignment } = scoreDrill(passage, 'asf jkl; asdf', true);
    const errors = alignment.passageHighlights
      .map((h, i) => (h === 'error' ? i : -1))
      .filter((i) => i >= 0);
    expect(errors).toEqual([2]);
  });

  it('reaches the end only when the last character has been typed', () => {
    expect(scoreDrill(DRILL, DRILL).reachedEnd).toBe(true);
    expect(scoreDrill(DRILL, DRILL.slice(0, -1)).reachedEnd).toBe(false);
    expect(scoreDrill(DRILL, '').reachedEnd).toBe(false);
  });
});

describe('a drill counts as complete only when its targets are met', () => {
  const target = { wpm: 15, accuracy: 76 };
  const pass = (typed: string, seconds: number) => {
    const score = scoreDrill(DRILL, typed, true);
    const stats = drillTypingStats(score, seconds, target.wpm, target.accuracy);
    return isDrillPassed(stats, score.reachedEnd, target.wpm, target.accuracy);
  };
  // The whole drill at 30 WPM.
  const seconds = (DRILL.length / 5 / 30) * 60;

  it('does not complete a level when Submit is pressed with nothing typed', () => {
    expect(pass('', 5)).toBe(false);
  });

  it('does not complete a level from a part of the drill', () => {
    expect(pass(DRILL.slice(0, 200), 30)).toBe(false);
  });

  it('completes a level typed in full at the target speed and accuracy', () => {
    expect(pass(DRILL, seconds)).toBe(true);
    expect(pass(DRILL.replace('brown', 'bown'), seconds)).toBe(true);
  });

  it('does not complete a level typed below the target speed', () => {
    expect(pass(DRILL, seconds * 3)).toBe(false);
  });
});

describe('Level 30 uses the real result', () => {
  it('fails an attempt with nothing typed instead of turning 0 into 30 WPM / 95%', () => {
    const r = evaluateLevel30({ netSpeed: 0, accuracy: 0, timeTaken: 4 }, 900);
    expect(r.wpm).toBe(0);
    expect(r.accuracy).toBe(0);
    expect(r.passed).toBe(false);
  });

  it('treats missing numbers as 0', () => {
    expect(evaluateLevel30({}, 900)).toMatchObject({ wpm: 0, accuracy: 0, passed: false });
  });

  it('passes at the published bar and fails just under it', () => {
    expect(evaluateLevel30({ netSpeed: LEVEL30_PASS.minWpm, accuracy: LEVEL30_PASS.minAccuracy, timeTaken: 900 }, 900).passed).toBe(true);
    expect(evaluateLevel30({ netSpeed: 29, accuracy: 99, timeTaken: 900 }, 900).passed).toBe(false);
    expect(evaluateLevel30({ netSpeed: 40, accuracy: 94, timeTaken: 900 }, 900).passed).toBe(false);
  });

  it('does not pass a few seconds of fast typing', () => {
    const r = evaluateLevel30({ netSpeed: 45, accuracy: 100, timeTaken: 20 }, 900);
    expect(r.passed).toBe(false);
    expect(r.tooShort).toBe(true);
  });
});

describe('the dashboard offers the course certificate only for a real Level 30 pass', () => {
  it('has nothing to offer without a Level 30 result', () => {
    expect(passedLevel30Result(null, [])).toBeNull();
    expect(passedLevel30Result({ completedLevels: Array.from({ length: 30 }, (_, i) => i + 1) }, null)).toBeNull();
  });

  it('uses the result stored with a pass', () => {
    expect(passedLevel30Result({ level30Result: { wpm: 34, accuracy: 97 } }, [])).toEqual({ wpm: 34, accuracy: 97 });
    expect(passedLevel30Result({ level30Result: { wpm: 34, accuracy: 90 } }, [])).toBeNull();
  });

  it('reads a pass from older attempt history, ignoring failed and too-short runs', () => {
    const history = [
      { wpm: 28, accuracy: 99, time: 900 },
      { wpm: 33, accuracy: 96, time: 900 },
      { wpm: 50, accuracy: 100, time: 12 },
      { wpm: 31, accuracy: 95, time: 900 },
    ];
    expect(passedLevel30Result({}, history)).toEqual({ wpm: 33, accuracy: 96 });
    expect(passedLevel30Result({}, [{ wpm: 28, accuracy: 99, time: 900 }])).toBeNull();
  });
});

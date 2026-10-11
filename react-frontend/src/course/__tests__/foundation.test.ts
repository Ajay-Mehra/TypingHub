import { keyIdForChar, fingerForKeyId, shiftSideFor, needsShift } from '../fingers';
import { collectKeyStats, mergeKeyStats, weakestKeys } from '../keyStats';
import { starsFor } from '../stars';
import { currentStreak, mergePracticeDays, addPracticeMs, mergePracticeMs } from '../streak';

describe('fingers', () => {
  it('maps characters to key ids and fingers', () => {
    expect(keyIdForChar(';')).toBe(';');
    expect(keyIdForChar(':')).toBe(';');
    expect(keyIdForChar('G')).toBe('g');
    expect(keyIdForChar(' ')).toBe('space');
    expect(fingerForKeyId(';')).toBe('pinkyR');
    expect(fingerForKeyId('g')).toBe('indexL');
    expect(fingerForKeyId('h')).toBe('indexR');
    expect(shiftSideFor('a')).toBe('right');
    expect(shiftSideFor('j')).toBe('left');
    expect(needsShift('A')).toBe(true);
    expect(needsShift('?')).toBe(true);
    expect(needsShift('a')).toBe(false);
  });
});

describe('keyStats', () => {
  it('finds the weakest keys once sampled enough', () => {
    const strokes = [];
    for (let i = 0; i < 20; i++) {
      strokes.push({ expected: 'f', correct: true, ms: 200 });
      strokes.push({ expected: 'j', correct: i % 3 !== 0, ms: 260 });
      strokes.push({ expected: 'd', correct: true, ms: 600 });
    }
    const stats = collectKeyStats(strokes, keyIdForChar);
    expect(stats.f.hits).toBe(20);
    const weak = weakestKeys(stats, 3);
    expect(weak[0]).toBe('j');
    expect(weak).toContain('d');
    expect(weak).not.toContain('f');
  });

  it('decays old totals so recent attempts count more', () => {
    const big = { a: { hits: 1000, errors: 500, totalMs: 300000 } };
    const merged = mergeKeyStats(big, { a: { hits: 10, errors: 0, totalMs: 2000 } });
    expect(merged.a.hits).toBe(210);
    expect(merged.a.errors).toBe(100);
  });
});

describe('stars', () => {
  const level = { pass: { minWpm: 10, minAccuracy: 90 }, goal: { wpm: 18, accuracy: 97 } };
  it('is accuracy first', () => {
    expect(starsFor(level, { netWpm: 30, firstTryAccuracy: 85 })).toBe(0);
    expect(starsFor(level, { netWpm: 9, firstTryAccuracy: 99 })).toBe(0);
    expect(starsFor(level, { netWpm: 12, firstTryAccuracy: 92 })).toBe(1);
    expect(starsFor(level, { netWpm: 12, firstTryAccuracy: 98 })).toBe(2);
    expect(starsFor(level, { netWpm: 20, firstTryAccuracy: 98 })).toBe(3);
  });
});

describe('streak', () => {
  it('counts back from today, forgiving one rest day per week', () => {
    expect(currentStreak([], '2026-10-11')).toBe(0);
    expect(currentStreak(['2026-10-09', '2026-10-10', '2026-10-11'], '2026-10-11')).toBe(3);
    // No practice yet today: the streak still stands from yesterday.
    expect(currentStreak(['2026-10-09', '2026-10-10'], '2026-10-11')).toBe(2);
    // One gap (10-08) is a rest day.
    expect(currentStreak(['2026-10-06', '2026-10-07', '2026-10-09', '2026-10-10', '2026-10-11'], '2026-10-11')).toBe(5);
    // Two days missed in a row break it.
    expect(currentStreak(['2026-10-05', '2026-10-06', '2026-10-09', '2026-10-10', '2026-10-11'], '2026-10-11')).toBe(3);
  });

  it('merges days and per-day time without double counting', () => {
    expect(mergePracticeDays(['2026-10-10'], ['2026-10-10', '2026-10-11', 'bad'])).toEqual(['2026-10-10', '2026-10-11']);
    const a = addPracticeMs({}, 60000, '2026-10-11');
    expect(mergePracticeMs(a, { '2026-10-11': 30000, '2026-10-10': 5000 })).toEqual({ '2026-10-11': 60000, '2026-10-10': 5000 });
  });
});

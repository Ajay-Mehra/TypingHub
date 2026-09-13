/// <reference types="jest" />
import { alignTexts } from '../alignText';
import { alignmentToTypingStats } from '../buildForensicReport';
import { computeGrossWpm, computeNetWpm } from '../sscFormulas';

const ENGLISH =
  'The quick brown fox jumps over the lazy dog while candidates practise for government exams.';
const HINDI = 'भारत एक विशाल देश है और यहाँ कई भाषाएँ बोली जाती हैं।';

const score = (passage: string, typed: string, seconds = 60) =>
  alignmentToTypingStats(alignTexts(passage, typed, false), seconds, 0, 0, 20, 75);

const omitIndex = (text: string, index: number) => text.slice(0, index) + text.slice(index + 1);

const omitTwo = (text: string, a: number, b: number) => {
  const [lo, hi] = a < b ? [a, b] : [b, a];
  return text.slice(0, lo) + text.slice(lo + 1, hi) + text.slice(hi + 1);
};

describe('bulk engine cases: miss characters, extra keys, speed formulas', () => {
  test('perfect English copy: 100% accuracy and net equals gross', () => {
    const stats = score(ENGLISH, ENGLISH, 60);
    expect(stats.accuracy).toBe(100);
    expect(stats.netSpeed).toBe(stats.grossSpeed);
    expect(stats.mistakes).toBe(0);
  });

  test('perfect Hindi copy: 100% accuracy', () => {
    const stats = score(HINDI, HINDI, 60);
    expect(stats.accuracy).toBe(100);
    expect(stats.netSpeed).toBe(stats.grossSpeed);
  });

  test('omit one character at every English index — each run has errors and net <= gross', () => {
    let cases = 0;
    for (let i = 0; i < ENGLISH.length; i += 1) {
      const typed = omitIndex(ENGLISH, i);
      const stats = score(ENGLISH, typed, 60);
      cases += 1;
      expect(stats.netSpeed).toBeLessThanOrEqual(stats.grossSpeed);
      expect(stats.accuracy).toBeGreaterThanOrEqual(0);
      expect(stats.accuracy).toBeLessThanOrEqual(100);
      expect(stats.mistakes).toBeGreaterThan(0);
    }
    expect(cases).toBe(ENGLISH.length);
  });

  test('omit two characters for every English index pair (step 2) — still errors, net <= gross', () => {
    let cases = 0;
    for (let i = 0; i < ENGLISH.length; i += 2) {
      for (let j = i + 2; j < ENGLISH.length; j += 2) {
        const stats = score(ENGLISH, omitTwo(ENGLISH, i, j), 60);
        cases += 1;
        expect(stats.netSpeed).toBeLessThanOrEqual(stats.grossSpeed);
        expect(stats.mistakes).toBeGreaterThan(0);
      }
    }
    expect(cases).toBeGreaterThan(800);
  });

  test('wrong character at every English index — each run has a mistake', () => {
    let cases = 0;
    for (let i = 0; i < ENGLISH.length; i += 1) {
      const replacement = ENGLISH[i] === 'x' ? 'q' : 'x';
      const typed = ENGLISH.slice(0, i) + replacement + ENGLISH.slice(i + 1);
      const stats = score(ENGLISH, typed, 60);
      cases += 1;
      expect(stats.mistakes).toBeGreaterThan(0);
      expect(stats.netSpeed).toBeLessThanOrEqual(stats.grossSpeed);
    }
    expect(cases).toBe(ENGLISH.length);
  });

  test('one extra character inserted at every English index', () => {
    let cases = 0;
    for (let i = 0; i <= ENGLISH.length; i += 1) {
      const typed = `${ENGLISH.slice(0, i)}#${ENGLISH.slice(i)}`;
      const alignment = alignTexts(ENGLISH, typed, false);
      const stats = alignmentToTypingStats(alignment, 60, 0, 0, 20, 75);
      cases += 1;
      expect(stats.netSpeed).toBeLessThanOrEqual(stats.grossSpeed);
      expect(alignment.ops.some((op) => op.type === 'extra_char' || op.weight > 0)).toBe(true);
    }
    expect(cases).toBe(ENGLISH.length + 1);
  });

  test('omit one Hindi character at every index', () => {
    let cases = 0;
    for (let i = 0; i < HINDI.length; i += 1) {
      const stats = score(HINDI, omitIndex(HINDI, i), 60);
      cases += 1;
      expect(stats.netSpeed).toBeLessThanOrEqual(stats.grossSpeed);
      expect(stats.mistakes).toBeGreaterThan(0);
    }
    expect(cases).toBe(HINDI.length);
  });

  test('gross and net WPM formulas stay consistent across durations', () => {
    const chars = 300;
    let cases = 0;
    for (const seconds of [60, 120, 300, 600, 900]) {
      const minutes = seconds / 60;
      const gross = computeGrossWpm(chars, minutes);
      const netClean = computeNetWpm(gross, 0, minutes, chars);
      const netWithErrors = computeNetWpm(gross, 5, minutes, chars);
      cases += 3;
      expect(gross).toBe(Math.round((chars / 5) / minutes));
      expect(netClean).toBe(gross);
      expect(netWithErrors).toBeLessThanOrEqual(netClean);
    }
    expect(cases).toBe(15);
  });

  test('empty typed text cannot qualify', () => {
    const stats = score(ENGLISH, '', 600);
    expect(stats.grossSpeed).toBe(0);
    expect(stats.netSpeed).toBe(0);
    expect(stats.isQualified).toBe(false);
  });
});

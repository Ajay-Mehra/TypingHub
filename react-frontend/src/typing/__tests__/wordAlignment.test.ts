/// <reference types="jest" />
import { alignTexts } from '../alignText';

/**
 * One slip must cost one mistake. The word alignment used to look only
 * forward, so an extra or repeated word shifted every later word out of line
 * and the rest of the passage scored as wrong.
 */

const PASSAGE =
  'The quick brown fox jumps over the lazy dog while the sun sets slowly behind the distant hills.';

const weighted = (typed: string) => alignTexts(PASSAGE, typed).breakdown.totalWeightedErrors;

describe('word alignment counts each slip once', () => {
  it('scores a correct copy with no mistakes', () => {
    const r = alignTexts(PASSAGE, PASSAGE);
    expect(r.breakdown.totalWeightedErrors).toBe(0);
    expect(r.correctWords).toBe(18);
  });

  it('counts a repeated word as one extra word', () => {
    const r = alignTexts(PASSAGE, 'The quick brown fox fox jumps over the lazy dog while the sun sets slowly behind the distant hills.');
    expect(r.breakdown.extraWords).toBe(1);
    expect(r.breakdown.totalWeightedErrors).toBe(1);
    expect(r.correctWords).toBe(18);
  });

  it('counts an inserted word as one extra word', () => {
    expect(weighted('The quick brown fox really jumps over the lazy dog while the sun sets slowly behind the distant hills.')).toBe(1);
  });

  it('counts a skipped word as one missing word', () => {
    const r = alignTexts(PASSAGE, 'The quick brown jumps over the lazy dog while the sun sets slowly behind the distant hills.');
    expect(r.breakdown.missingWords).toBe(1);
    expect(r.breakdown.totalWeightedErrors).toBe(1);
    expect(r.correctWords).toBe(17);
  });

  it('counts a skipped run of words once per word and resyncs', () => {
    const r = alignTexts(PASSAGE, 'The quick brown fox jumps over the sun sets slowly behind the distant hills.');
    expect(r.breakdown.missingWords).toBe(4);
    expect(r.breakdown.totalWeightedErrors).toBe(4);
    expect(r.correctWords).toBe(14);
  });

  it('counts a misspelt word once however many letters are wrong', () => {
    expect(weighted('The quick brown fox jumps over the lazy dgo while the sun sets slowly behind the distant hills.')).toBe(1);
    expect(weighted('The quick brown fox jumps over the lazy xyz while the sun sets slowly behind the distant hills.')).toBe(1);
  });

  it('counts a word split in two as a half mistake', () => {
    const r = alignTexts(PASSAGE, 'The quick brown fox jumps over the lazy dog while the sun sets slow ly behind the distant hills.');
    expect(r.breakdown.extraSpaces).toBe(1);
    expect(r.breakdown.totalWeightedErrors).toBe(0.5);
  });

  it('counts two words run together as a half mistake', () => {
    const r = alignTexts(PASSAGE, 'The quick brown fox jumps over the lazydog while the sun sets slowly behind the distant hills.');
    expect(r.breakdown.missingSpaces).toBe(1);
    expect(r.breakdown.totalWeightedErrors).toBe(0.5);
  });

  it('counts a missing full stop as a half mistake', () => {
    expect(weighted('The quick brown fox jumps over the lazy dog while the sun sets slowly behind the distant hills')).toBe(0.5);
  });

  it('counts a missing danda as a half mistake in Hindi', () => {
    const r = alignTexts('राम घर जाता है।', 'राम घर जाता है');
    expect(r.breakdown.totalWeightedErrors).toBe(0.5);
  });

  it('does not charge passage words that have not been typed yet', () => {
    const r = alignTexts(PASSAGE, 'The quick brown fox jumps', false);
    expect(r.breakdown.totalWeightedErrors).toBe(0);
    expect(r.correctWords).toBe(5);
  });

  it('does not charge a word still being typed', () => {
    const r = alignTexts(PASSAGE, 'The quick brown fox jum', true);
    expect(r.breakdown.totalWeightedErrors).toBe(0);
    expect(r.correctWords).toBe(4);
  });

  it('keeps later words aligned after an extra word early in a long passage', () => {
    const words = Array.from({ length: 400 }, (_, i) => `word${i}`);
    const passage = words.join(' ');
    const typed = ['word0', 'extra', ...words.slice(1)].join(' ');
    const r = alignTexts(passage, typed);
    expect(r.breakdown.totalWeightedErrors).toBe(1);
    expect(r.correctWords).toBe(400);
  });
});

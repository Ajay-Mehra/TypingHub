/// <reference types="jest" />
import { alignTexts, alignTextsAllowingRetype } from '../alignText';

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

  it('resyncs after skipping more than a full band of words', () => {
    const words = Array.from({ length: 400 }, (_, i) => `w${i}`);
    const passage = words.join(' ');
    const typed = [...words.slice(0, 100), ...words.slice(160, 380)].join(' ');
    const r = alignTexts(passage, typed);
    expect(r.breakdown.missingWords).toBe(60);
    expect(r.breakdown.totalWeightedErrors).toBe(60);
    expect(r.correctWords).toBe(320);
  });

  it('counts a retyped block once per extra word', () => {
    const words = Array.from({ length: 300 }, (_, i) => `w${i}`);
    const typed = [...words.slice(0, 150), ...words.slice(100, 300)].join(' ');
    const r = alignTexts(words.join(' '), typed);
    expect(r.breakdown.extraWords).toBe(50);
    expect(r.breakdown.totalWeightedErrors).toBe(50);
    expect(r.correctWords).toBe(300);
  });

  it('settles a skipped line as omissions once two later words are typed', () => {
    const words = Array.from({ length: 200 }, (_, i) => `w${i}`);
    const typed = [...words.slice(0, 80), ...words.slice(96, 99)].join(' ') + ' ';
    const r = alignTexts(words.join(' '), typed);
    expect(r.breakdown.missingWords).toBe(16);
    expect(r.correctWords).toBe(83);
  });

  it('keeps aligning when typing runs far past the passage end', () => {
    const words = Array.from({ length: 60 }, (_, i) => `w${i}`);
    const extra = Array.from({ length: 60 }, (_, i) => `x${i}`);
    const typed = [...words.slice(0, 20), ...words.slice(30), ...extra].join(' ');
    const r = alignTexts(words.join(' '), typed);
    expect(r.breakdown.missingWords).toBe(10);
    expect(r.breakdown.extraWords).toBe(60);
    expect(r.correctWords).toBe(50);
  });

  it('counts a letter typed as a punctuation key as a full mistake', () => {
    expect(alignTexts('hello world', 'he;lo world').breakdown.totalWeightedErrors).toBe(1);
    expect(alignTexts('the quick brown', 'the ;;;;; brown').breakdown.totalWeightedErrors).toBe(1);
    expect(alignTexts('The dog ran fast', 'The dog. ran fast').breakdown.totalWeightedErrors).toBe(0.5);
  });

  it('marks a word with an extra letter or a missing space in red', () => {
    const r = alignTexts('the quick brown fox', 'the quickk brown fox');
    expect(r.passageHighlights.slice(4, 9)).toContain('error');
    const m = alignTexts('the note book is here', 'the notebook is here');
    expect(m.passageHighlights.slice(4, 13)).toContain('error');
  });

  it('counts wrong words in the report breakdown', () => {
    const b = alignTexts('the quick brown fox', 'xq zzv kkkk ppp').breakdown;
    expect(b.wrongWords).toBe(4);
    expect(b.totalWeightedErrors).toBe(4);
  });

  it('treats spacing slips with case or hyphen as half mistakes', () => {
    expect(alignTexts('a well-known fact', 'a well known fact').breakdown.totalWeightedErrors).toBe(0.5);
    expect(alignTexts('the Notebook is here', 'the note book is here').breakdown.totalWeightedErrors).toBe(1);
  });

  it('counts two swapped words as one half mistake', () => {
    expect(alignTexts('I hope to see you soon', 'I to hope see you soon').breakdown.totalWeightedErrors).toBe(0.5);
  });

  it('does not jump to a coincidental pair formed by a slip in the last word', () => {
    const words = Array.from({ length: 300 }, (_, i) => `w${i}`);
    words[50] = 'the'; words[51] = 'count';
    words[250] = 'the'; words[251] = 'court';
    const typed = [...words.slice(0, 51), 'court'].join(' ');
    const r = alignTexts(words.join(' '), typed);
    expect(r.breakdown.totalWeightedErrors).toBe(1);
    expect(r.breakdown.missingWords).toBe(0);
  });

  it('reports whether the attempt reached the passage end', () => {
    const words = Array.from({ length: 50 }, (_, i) => `w${i}`);
    expect(alignTexts(words.join(' '), words.slice(0, 30).join(' ')).reachedEnd).toBe(false);
    // One skipped word still finishes the passage.
    expect(alignTexts(words.join(' '), [...words.slice(0, 20), ...words.slice(21)].join(' ')).reachedEnd).toBe(true);
  });

  it('aligns a retype from the top as a fresh pass where the exam allows it', () => {
    const words = Array.from({ length: 100 }, (_, i) => `w${i}`);
    const passage = words.join(' ');
    const r = alignTextsAllowingRetype(passage, [...words, ...words.slice(0, 30)].join(' '));
    expect(r.breakdown.totalWeightedErrors).toBe(0);
    expect(r.correctWords).toBe(130);
    // A repeated block inside the first pass is still its own words.
    const big = Array.from({ length: 360 }, (_, i) => `v${i}`);
    const rep = alignTextsAllowingRetype(big.join(' '), [...big.slice(0, 150), ...big.slice(100)].join(' '));
    expect(rep.breakdown.extraWords).toBe(50);
    expect(rep.breakdown.totalWeightedErrors).toBe(50);
  });
  it('keeps the retype boundary when Hindi endings recur in the opening', () => {
    const words = Array.from({length: 100}, (_, i) => `शब्द${i}`);
    words.splice(14, 3, 'होती', 'है', 'यहाँ।');
    words.splice(97, 3, 'होती', 'है', 'यहाँ।');
    const passage = words.join(' ');
    const tail = words.slice(0, 35).join(' ');
    const perfect = alignTextsAllowingRetype(passage, passage + '  ' + tail);
    expect(perfect.breakdown.totalWeightedErrors).toBe(0);
    expect(perfect.totalTypedWords).toBe(135);
    const wrong = [...words]; wrong[50] = 'गलत';
    const imperfect = alignTextsAllowingRetype(passage, wrong.join(' ') + ' ' + tail);
    expect(imperfect.breakdown.totalWeightedErrors).toBe(1);
    expect(imperfect.breakdown.wrongWords).toBe(1);
  });

});

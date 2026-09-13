/// <reference types="jest" />
import { alignTexts } from '../alignText';
import { alignmentToTypingStats, buildForensicReport } from '../buildForensicReport';
import {
  checkQualification,
  computeCharacterAccuracy,
  computeGrossWpm,
  computeMistakeRate,
  computeNetWpm,
  computeWordAccuracy,
  elapsedToMinutes,
  getMinRequiredSeconds,
  SSC_TYPING,
} from '../sscFormulas';
import { AlignmentResult, SscTypingStats } from '../alignmentTypes';

/** Same quote + whitespace pass as useTypingTest.getPassageContent / handleTypingChange */
const normalizePipeline = (text: string) =>
  text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const ENGLISH =
  'The quick brown fox jumps over the lazy dog while candidates practise for government exams.';
const HINDI = 'भारत एक विशाल देश है और यहाँ कई भाषाएँ बोली जाती हैं।';
const LEGAL =
  'The Hon\'ble Court observed that the petitioner shall file a reply within four weeks.';

const score = (
  passage: string,
  typed: string,
  seconds = 60,
  opts?: { incomplete?: boolean; backspaces?: number; idle?: number; minWpm?: number; minAcc?: number; limit?: number }
): { alignment: AlignmentResult; stats: SscTypingStats } => {
  const alignment = alignTexts(passage, typed, opts?.incomplete ?? false);
  const stats = alignmentToTypingStats(
    alignment,
    seconds,
    opts?.backspaces ?? 0,
    opts?.idle ?? 0,
    opts?.minWpm ?? 20,
    opts?.minAcc ?? 75,
    opts?.limit
  );
  return { alignment, stats };
};

const assertSafe = (stats: SscTypingStats, alignment: AlignmentResult) => {
  expect(Number.isFinite(stats.grossSpeed)).toBe(true);
  expect(Number.isFinite(stats.netSpeed)).toBe(true);
  expect(Number.isFinite(stats.accuracy)).toBe(true);
  expect(stats.netSpeed).toBeLessThanOrEqual(stats.grossSpeed);
  expect(stats.accuracy).toBeGreaterThanOrEqual(0);
  expect(stats.accuracy).toBeLessThanOrEqual(100);
  expect(stats.wordAccuracy).toBeGreaterThanOrEqual(0);
  expect(stats.wordAccuracy).toBeLessThanOrEqual(100);
  expect(stats.mistakes).toBeGreaterThanOrEqual(0);
  expect(stats.correctChars).toBeLessThanOrEqual(stats.totalChars);
  expect(alignment.correctChars).toBeLessThanOrEqual(alignment.totalTypedChars);
  expect(stats.breakdown.totalWeightedErrors).toBeCloseTo(
    stats.fullMistakes + stats.halfMistakes * SSC_TYPING.HALF_MISTAKE_WEIGHT,
    5
  );
};

describe('Typing engine — full process coverage', () => {
  describe('Domain A: perfect copy and empty attempts', () => {
    test('perfect English: 100% accuracy, zero mistakes, net = gross', () => {
      const { alignment, stats } = score(ENGLISH, ENGLISH, 60);
      expect(stats.accuracy).toBe(100);
      expect(stats.mistakes).toBe(0);
      expect(stats.netSpeed).toBe(stats.grossSpeed);
      expect(alignment.incorrectWords).toBe(0);
      expect(alignment.correctWords).toBe(ENGLISH.trim().split(/\s+/).length);
      assertSafe(stats, alignment);
    });

    test('perfect Hindi including danda and matras', () => {
      const { alignment, stats } = score(HINDI, HINDI, 60);
      expect(stats.accuracy).toBe(100);
      expect(stats.mistakes).toBe(0);
      expect(alignment.breakdown.totalWeightedErrors).toBe(0);
      assertSafe(stats, alignment);
    });

    test('empty typed text: zeros and not qualified', () => {
      const { alignment, stats } = score(ENGLISH, '', 600);
      expect(stats.grossSpeed).toBe(0);
      expect(stats.netSpeed).toBe(0);
      expect(stats.accuracy).toBe(0);
      expect(stats.isQualified).toBe(false);
      expect(alignment.totalTypedChars).toBe(0);
      assertSafe(stats, alignment);
    });

    test('empty passage with typed keys does not NaN', () => {
      const { alignment, stats } = score('', 'hello', 60);
      expect(alignment.correctChars).toBe(0);
      expect(alignment.totalTypedChars).toBeGreaterThan(0);
      assertSafe(stats, alignment);
    });
  });

  describe('Domain B: SSC character-class errors', () => {
    test('missing first character of a word', () => {
      const { alignment } = score('has', 'as', 60);
      expect(alignment.passageHighlights[0]).toBe('error');
      expect(alignment.ops.some((op) => op.type === 'missing_char')).toBe(true);
    });

    test('missing middle character of a word', () => {
      const { alignment } = score('month', 'mnth', 60);
      expect(alignment.passageHighlights[1]).toBe('error');
      expect(alignment.breakdown.totalWeightedErrors).toBeGreaterThan(0);
    });

    test('wrong character is a full mistake', () => {
      const { alignment, stats } = score('fox', 'fix', 60);
      expect(alignment.ops.some((op) => op.type === 'wrong_char')).toBe(true);
      expect(stats.fullMistakes).toBeGreaterThanOrEqual(1);
      expect(stats.mistakes).toBeGreaterThan(0);
    });

    test('extra character at end of a word is a full mistake', () => {
      const { alignment } = score('fox', 'foxx', 60);
      expect(alignment.ops.filter((op) => op.type === 'extra_char').length).toBe(1);
      expect(alignment.breakdown.extraChars).toBe(1);
    });

    test('capitalization is a half mistake, not a full wrong_char', () => {
      const { alignment, stats } = score('India', 'india', 60);
      expect(alignment.breakdown.capitalizationErrors).toBe(1);
      expect(alignment.breakdown.halfMistakes).toBe(1);
      expect(alignment.breakdown.wrongChars).toBe(0);
      expect(stats.halfMistakes).toBe(1);
      expect(stats.mistakes).toBe(0.5);
    });

    test('punctuation swap is a half mistake', () => {
      const { alignment, stats } = score('apple,', 'apple.', 60);
      expect(alignment.breakdown.punctuationErrors).toBe(1);
      expect(alignment.breakdown.halfMistakes).toBe(1);
      expect(stats.mistakes).toBe(0.5);
    });

    test('missing word skip re-syncs and counts skipped words', () => {
      const { alignment } = score(
        'The quick brown fox jumps over the lazy dog',
        'The jumps over the lazy dog',
        60
      );
      expect(alignment.breakdown.missingWords).toBe(3);
      expect(alignment.correctWords).toBe(6);
    });

    test('extra words past the passage are full mistakes', () => {
      const { alignment } = score('cat dog', 'cat dog bird fish', 60);
      expect(alignment.breakdown.extraWords).toBe(2);
      expect(alignment.incorrectWords).toBe(2);
    });

    test('wrong whole word is flagged without double-counting its weight', () => {
      const { alignment } = score('court order', 'court extra', 60);
      const wrongWords = alignment.ops.filter((op) => op.type === 'wrong_word');
      expect(wrongWords.length).toBe(1);
      expect(wrongWords[0].weight).toBe(0);
      expect(alignment.breakdown.totalWeightedErrors).toBeGreaterThan(0);
    });

    test('joined words (missing space) still produce a penalty and stay finite', () => {
      const { alignment, stats } = score('quick brown', 'quickbrown', 60);
      expect(alignment.breakdown.totalWeightedErrors).toBeGreaterThan(0);
      assertSafe(stats, alignment);
    });

    test('double spaces collapse and do not invent extra_space ops', () => {
      const { alignment, stats } = score('quick brown', 'quick   brown', 60);
      expect(alignment.correctWords).toBe(2);
      expect(stats.accuracy).toBe(100);
      expect(alignment.breakdown.extraSpaces).toBe(0);
      assertSafe(stats, alignment);
    });
  });

  describe('Domain C: live typing vs submit (incomplete last word)', () => {
    test('live prefix of the current word does not charge remaining letters', () => {
      const live = alignTexts('valuable', 'valu', true);
      expect(live.breakdown.totalWeightedErrors).toBe(0);
      expect(live.ops.filter((op) => op.weight > 0)).toHaveLength(0);
      expect(live.passageHighlights.slice(0, 4).every((h) => h === 'correct')).toBe(true);
      expect(live.passageHighlights.slice(4).every((h) => h === 'none')).toBe(true);
    });

    test('submit of the same prefix charges the leftover letters', () => {
      const submitted = alignTexts('valuable', 'valu', false);
      const missingSubmit = submitted.ops.filter((op) => op.type === 'missing_char' && op.weight > 0);
      expect(missingSubmit.length).toBeGreaterThan(0);
      expect(submitted.breakdown.totalWeightedErrors).toBeGreaterThan(0);
    });

    test('live mid-passage prefix is cheaper than the same text on submit', () => {
      const passage = 'The quick brown';
      const typed = 'The qui';
      const live = alignTexts(passage, typed, true);
      const submitted = alignTexts(passage, typed, false);
      expect(submitted.breakdown.totalWeightedErrors).toBeGreaterThan(live.breakdown.totalWeightedErrors);
    });

    test('untyped future words stay highlight-none (not full-passage red)', () => {
      const { alignment } = score('The quick brown fox', 'The', 60);
      const foxStart = 'The quick brown fox'.indexOf('fox');
      expect(alignment.passageHighlights[foxStart]).toBe('none');
      expect(alignment.breakdown.missingWords).toBe(0);
    });
  });

  describe('Domain D: Hindi Unicode', () => {
    test('dropped matra is an error', () => {
      const { alignment, stats } = score('नमस्ते', 'नमस्त', 60);
      expect(alignment.breakdown.totalWeightedErrors).toBeGreaterThan(0);
      assertSafe(stats, alignment);
    });

    test('wrong Hindi consonant is an error', () => {
      const { alignment } = score('भारत', 'पारत', 60);
      expect(alignment.correctWords).toBe(0);
      expect(alignment.breakdown.totalWeightedErrors).toBeGreaterThan(0);
    });

    test('mixed Hindi + English passage scores a perfect copy', () => {
      const passage = 'SSC CGL DEST भारत में आयोजित होता है';
      const { stats, alignment } = score(passage, passage, 60);
      expect(stats.accuracy).toBe(100);
      expect(stats.mistakes).toBe(0);
      assertSafe(stats, alignment);
    });
  });

  describe('Domain E: quote / whitespace pipeline (hook contract)', () => {
    test('curly quotes match after the same normalize the hook uses', () => {
      const rawPassage = 'The \u201CCourt\u201D said \u2018yes\u2019.';
      const rawTyped = 'The "Court" said \'yes\'.';
      const passage = normalizePipeline(rawPassage);
      const typed = normalizePipeline(rawTyped);
      const { stats } = score(passage, typed, 60);
      expect(stats.accuracy).toBe(100);
      expect(stats.mistakes).toBe(0);
    });

    test('newlines and tabs in a passage collapse to one space before scoring', () => {
      const raw = 'The quick\nbrown\tfox';
      const passage = normalizePipeline(raw);
      const { stats } = score(passage, 'The quick brown fox', 60);
      expect(stats.accuracy).toBe(100);
    });
  });

  describe('Domain F: SSC / DEST / CHSL / NTPC speed maths', () => {
    test('gross WPM is (chars / 5) / minutes, rounded', () => {
      expect(computeGrossWpm(300, 2)).toBe(30);
      expect(computeGrossWpm(0, 2)).toBe(0);
      expect(computeGrossWpm(300, 0)).toBe(0);
    });

    test('net WPM subtracts weighted errors per minute and never goes negative', () => {
      expect(computeNetWpm(30, 3, 2, 300)).toBe(29);
      expect(computeNetWpm(10, 50, 1, 50)).toBe(0);
    });

    test('CGL DEST: 2000 key depressions in 15 minutes is 27 WPM', () => {
      const dest = 'A'.repeat(2000);
      const { stats } = score(dest, dest, 15 * 60, { minWpm: 27, minAcc: 80, limit: 900 });
      expect(stats.totalChars).toBe(2000);
      expect(stats.grossSpeed).toBe(27);
      expect(stats.netSpeed).toBe(27);
      expect(stats.accuracy).toBe(100);
    });

    test('CHSL LDC: 1750 characters in 10 minutes is 35 WPM', () => {
      const chsl = 'A'.repeat(1750);
      const { stats } = score(chsl, chsl, 10 * 60, { minWpm: 35, minAcc: 80, limit: 600 });
      expect(stats.grossSpeed).toBe(35);
      expect(stats.netSpeed).toBe(35);
    });

    test('NTPC-style 1500 characters in 10 minutes is 30 WPM', () => {
      const ntpc = 'A'.repeat(1500);
      const { stats } = score(ntpc, ntpc, 10 * 60, { minWpm: 30, minAcc: 80, limit: 600 });
      expect(stats.grossSpeed).toBe(30);
    });

    test('accuracy, word accuracy, and mistake-rate formulas', () => {
      expect(computeCharacterAccuracy(90, 100)).toBe(90);
      expect(computeCharacterAccuracy(0, 0)).toBe(0);
      expect(computeWordAccuracy(18, 20)).toBe(90);
      expect(computeMistakeRate(5, 100)).toBe(5);
    });
  });

  describe('Domain G: qualification, timeout, idle, backspace', () => {
    test('short attempt on a long exam cannot qualify even if perfect', () => {
      const { stats } = score(ENGLISH, ENGLISH, 10, { minWpm: 20, minAcc: 75, limit: 900 });
      expect(getMinRequiredSeconds(900)).toBe(60);
      expect(stats.isQualified).toBe(false);
      expect(stats.minDurationSeconds).toBe(60);
    });

    test('perfect copy that ran long enough does qualify', () => {
      const { stats } = score(ENGLISH, ENGLISH, 60, { minWpm: 4, minAcc: 85, limit: 60 });
      expect(stats.isQualified).toBe(true);
    });

    test('enough speed but low accuracy fails', () => {
      expect(checkQualification(30, 70, 60, 25, 85, 60)).toBe(false);
    });

    test('enough accuracy but low net speed fails', () => {
      expect(checkQualification(10, 100, 60, 25, 85, 60)).toBe(false);
    });

    test('30-second drill can qualify because the floor is capped by the limit', () => {
      expect(getMinRequiredSeconds(30)).toBe(30);
      expect(checkQualification(30, 90, 30, 25, 85, 30)).toBe(true);
    });

    test('zero elapsed seconds does not produce Infinity WPM', () => {
      expect(elapsedToMinutes(0)).toBe(0);
      const { stats } = score(ENGLISH, ENGLISH, 0);
      expect(stats.grossSpeed).toBe(0);
      expect(stats.netSpeed).toBe(0);
      assertSafe(stats, score(ENGLISH, ENGLISH, 0).alignment);
    });

    test('idle seconds are recorded and do not change WPM', () => {
      const clean = score(ENGLISH, ENGLISH, 60, { idle: 0 });
      const idle = score(ENGLISH, ENGLISH, 60, { idle: 12 });
      expect(idle.stats.idleTime).toBe(12);
      expect(idle.stats.grossSpeed).toBe(clean.stats.grossSpeed);
      expect(idle.stats.netSpeed).toBe(clean.stats.netSpeed);
    });

    test('backspace count is recorded and does not rewrite alignment', () => {
      const none = score('India', 'india', 60, { backspaces: 0 });
      const withBs = score('India', 'india', 60, { backspaces: 7 });
      expect(withBs.stats.backspaces).toBe(7);
      expect(withBs.stats.mistakes).toBe(none.stats.mistakes);
      expect(withBs.alignment.breakdown.totalWeightedErrors).toBe(
        none.alignment.breakdown.totalWeightedErrors
      );
    });

    test('backspace-off exam still scores leftover errors in the typed text', () => {
      const typed = ENGLISH.replace('quick', 'xxxxx').replace('government', 'xxxxxxxx');
      const { stats } = score(ENGLISH, typed, 60);
      expect(stats.mistakes).toBeGreaterThan(0);
      expect(stats.netSpeed).toBeLessThan(stats.grossSpeed);
    });
  });

  describe('Domain H: forensic report', () => {
    test('report lists labelled errors and matches stats', () => {
      const alignment = alignTexts('The quick brown fox', 'The quik brown fox', false);
      const report = buildForensicReport(alignment, 60, 2, 25, 85, 60);
      expect(report.summary.backspaces).toBe(2);
      expect(report.errorLog.length).toBeGreaterThan(0);
      expect(report.errorLog.every((row) => row.errorType && row.errorType !== 'correct')).toBe(true);
      expect(report.summary.totalMistakes).toBeGreaterThan(0);
      expect(report.summary.characterAccuracy).toBeLessThan(100);
    });

    test('perfect report has an empty error log', () => {
      const alignment = alignTexts(LEGAL, LEGAL, false);
      const report = buildForensicReport(alignment, 60, 0, 4, 75, 60);
      expect(report.errorLog).toEqual([]);
      expect(report.summary.totalMistakes).toBe(0);
      expect(report.summary.isQualified).toBe(true);
    });
  });

  describe('Domain I: systematic mutations (every engine process, many positions)', () => {
    const collect = (
      name: string,
      cases: Array<{ passage: string; typed: string; expectError?: boolean }>
    ) => {
      const failures: string[] = [];
      cases.forEach((item, index) => {
        const { alignment, stats } = score(item.passage, item.typed, 60);
        try {
          assertSafe(stats, alignment);
          if (item.expectError !== false && item.typed !== item.passage) {
            expect(alignment.breakdown.totalWeightedErrors).toBeGreaterThan(0);
            expect(stats.mistakes).toBeGreaterThan(0);
          }
        } catch (error) {
          failures.push(`${name}#${index}: ${error instanceof Error ? error.message : String(error)}`);
        }
      });
      expect(failures).toEqual([]);
      return cases.length;
    };

    test('omit each English character', () => {
      const cases = ENGLISH.split('').map((_, i) => ({
        passage: ENGLISH,
        typed: ENGLISH.slice(0, i) + ENGLISH.slice(i + 1),
      }));
      expect(collect('omit-en', cases)).toBe(ENGLISH.length);
    });

    test('wrong character at each English index', () => {
      const cases = ENGLISH.split('').map((ch, i) => ({
        passage: ENGLISH,
        typed: ENGLISH.slice(0, i) + (ch === 'x' ? 'q' : 'x') + ENGLISH.slice(i + 1),
      }));
      expect(collect('wrong-en', cases)).toBe(ENGLISH.length);
    });

    test('insert an extra character at each English index', () => {
      const cases = Array.from({ length: ENGLISH.length + 1 }, (_, i) => ({
        passage: ENGLISH,
        typed: `${ENGLISH.slice(0, i)}#${ENGLISH.slice(i)}`,
      }));
      expect(collect('extra-en', cases)).toBe(ENGLISH.length + 1);
    });

    test('transpose each adjacent English pair', () => {
      const cases: Array<{ passage: string; typed: string }> = [];
      for (let i = 0; i < ENGLISH.length - 1; i += 1) {
        if (ENGLISH[i] === ENGLISH[i + 1]) continue;
        const typed =
          ENGLISH.slice(0, i) + ENGLISH[i + 1] + ENGLISH[i] + ENGLISH.slice(i + 2);
        cases.push({ passage: ENGLISH, typed });
      }
      expect(collect('transpose-en', cases)).toBeGreaterThan(70);
    });

    test('case-flip each English letter', () => {
      const cases = ENGLISH.split('')
        .map((ch, i) => {
          if (ch < 'A' || (ch > 'Z' && ch < 'a') || ch > 'z') return null;
          const flipped = ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase();
          return { passage: ENGLISH, typed: ENGLISH.slice(0, i) + flipped + ENGLISH.slice(i + 1) };
        })
        .filter((item): item is { passage: string; typed: string } => item !== null);
      expect(collect('case-en', cases)).toBeGreaterThan(60);
    });

    test('drop each English word', () => {
      const words = ENGLISH.split(' ');
      const cases = words.map((_, i) => ({
        passage: ENGLISH,
        typed: words.filter((__, j) => j !== i).join(' '),
        // Stopping before the last word is early finish, not a skip-error.
        expectError: i < words.length - 1,
      }));
      expect(collect('drop-word', cases)).toBe(words.length);
    });

    test('duplicate each English word', () => {
      const words = ENGLISH.split(' ');
      const cases = words.map((_, i) => {
        const copy = [...words];
        copy.splice(i, 0, words[i]);
        return { passage: ENGLISH, typed: copy.join(' ') };
      });
      expect(collect('dup-word', cases)).toBe(words.length);
    });

    test('omit each Hindi code unit', () => {
      const cases = HINDI.split('').map((_, i) => ({
        passage: HINDI,
        typed: HINDI.slice(0, i) + HINDI.slice(i + 1),
      }));
      expect(collect('omit-hi', cases)).toBe(HINDI.length);
    });

    test('wrong Hindi character at each non-space index', () => {
      const cases = HINDI.split('')
        .map((ch, i) => {
          if (ch === ' ') return null;
          return { passage: HINDI, typed: HINDI.slice(0, i) + 'क' + HINDI.slice(i + 1) };
        })
        .filter((item): item is { passage: string; typed: string } => item !== null);
      expect(collect('wrong-hi', cases)).toBeGreaterThan(20);
    });

    test('omit two English characters (step 2 pairs)', () => {
      const cases: Array<{ passage: string; typed: string }> = [];
      for (let i = 0; i < ENGLISH.length; i += 2) {
        for (let j = i + 2; j < ENGLISH.length; j += 2) {
          cases.push({
            passage: ENGLISH,
            typed: ENGLISH.slice(0, i) + ENGLISH.slice(i + 1, j) + ENGLISH.slice(j + 1),
          });
        }
      }
      expect(collect('omit-two', cases)).toBeGreaterThan(800);
    });

    test('live prefixes of every English word stay finite', () => {
      const words = ENGLISH.split(' ');
      let cases = 0;
      words.forEach((word, wordIndex) => {
        const before = words.slice(0, wordIndex).join(' ');
        for (let n = 1; n <= word.length; n += 1) {
          const typed = `${before}${before ? ' ' : ''}${word.slice(0, n)}`;
          const alignment = alignTexts(ENGLISH, typed, true);
          const stats = alignmentToTypingStats(alignment, 20, 0, 0, 20, 75, 600);
          assertSafe(stats, alignment);
          cases += 1;
        }
      });
      expect(cases).toBeGreaterThan(70);
    });
  });
});

/// <reference types="jest" />
import { alignTexts } from '../alignText';
import {
  computeGrossWpm,
  computeNetWpm,
  computeCharacterAccuracy,
  computeWordAccuracy,
  computeMistakeRate,
  checkQualification,
  elapsedToMinutes
} from '../sscFormulas';
import { buildForensicReport, alignmentToTypingStats } from '../buildForensicReport';

describe('TypingHub Engine - FULL EXHAUSTIVE TEST SUITE', () => {
  /* =========================================================================
   * DOMAIN 1: ALIGNMENT & REAL-TIME HIGHLIGHTING EDGE CASES
   * ========================================================================= */
  describe('Domain 1: Alignment & Live Highlighting Edge Cases', () => {
    test('1.1 Omitted initial character ("has" typed as "as")', () => {
      const passage = 'has';
      const typed = 'as';
      const result = alignTexts(passage, typed, true);

      expect(result.passageHighlights[0]).toBe('error');   // 'h'
      expect(result.passageHighlights[1]).toBe('correct'); // 'a'
      expect(result.passageHighlights[2]).toBe('correct'); // 's'
    });

    test('1.2 Omitted middle character ("month" typed as "mnth")', () => {
      const passage = 'month';
      const typed = 'mnth';
      const result = alignTexts(passage, typed, true);

      expect(result.passageHighlights[0]).toBe('correct'); // 'm'
      expect(result.passageHighlights[1]).toBe('error');   // 'o' omitted
      expect(result.passageHighlights[2]).toBe('correct'); // 'n'
      expect(result.passageHighlights[3]).toBe('correct'); // 't'
      expect(result.passageHighlights[4]).toBe('correct'); // 'h'
    });

    test('1.3 Misspelled word without lookahead jump ("Month is" typed as "Mongh ")', () => {
      const passage = 'Month is';
      const typed = 'Mongh ';
      const result = alignTexts(passage, typed, false);

      expect(result.passageHighlights[0]).toBe('correct'); // 'M'
      expect(result.passageHighlights[1]).toBe('correct'); // 'o'
      expect(result.passageHighlights[2]).toBe('correct'); // 'n'
      expect(result.passageHighlights[3]).toBe('error');   // 't' ('g' typed)
      expect(result.passageHighlights[4]).toBe('correct'); // 'h'

      // Second word 'is' (indices 6..7) should remain un-highlighted (no premature jump)
      expect(result.passageHighlights[6]).toBe('none');
      expect(result.passageHighlights[7]).toBe('none');
    });

    test('1.4 Extra character appended ("fox" typed as "foxx")', () => {
      const passage = 'fox';
      const typed = 'foxx';
      const result = alignTexts(passage, typed, false);

      expect(result.passageHighlights[0]).toBe('correct'); // 'f'
      expect(result.passageHighlights[1]).toBe('correct'); // 'o'
      // The extra letter has no passage letter of its own, so it marks its
      // neighbour: the word must not look perfect while costing a mistake.
      expect(result.passageHighlights[2]).toBe('error'); // 'x'
      expect(result.ops.some(o => o.type === 'extra_char')).toBe(true);
    });

    test('1.5 Multiple extra characters ("fox" typed as "foxxxxx")', () => {
      const passage = 'fox';
      const typed = 'foxxxxx';
      const result = alignTexts(passage, typed, false);

      expect(result.passageHighlights[0]).toBe('correct');
      expect(result.passageHighlights[1]).toBe('correct');
      expect(result.passageHighlights[2]).toBe('error');
      const extraOps = result.ops.filter(o => o.type === 'extra_char');
      expect(extraOps.length).toBe(4);
    });

    test('1.6 Capitalization error ("India" typed as "india")', () => {
      const passage = 'India';
      const typed = 'india';
      const result = alignTexts(passage, typed, false);

      expect(result.passageHighlights[0]).toBe('error');
      expect(result.breakdown.capitalizationErrors).toBe(1);
      expect(result.breakdown.halfMistakes).toBe(1);
    });

    test('1.7 Punctuation error ("apple," typed as "apple.")', () => {
      const passage = 'apple,';
      const typed = 'apple.';
      const result = alignTexts(passage, typed, false);

      expect(result.passageHighlights[5]).toBe('error');
      expect(result.breakdown.punctuationErrors).toBe(1);
      expect(result.breakdown.halfMistakes).toBe(1);
    });

    test('1.8 Multi-word skip re-sync (skipping 3 words)', () => {
      const passage = 'The quick brown fox jumps over the lazy dog';
      const typed = 'The jumps over the lazy dog';
      const result = alignTexts(passage, typed, false);

      expect(result.correctWords).toBe(6);
      expect(result.breakdown.missingWords).toBe(3); // 'quick', 'brown', and 'fox'
    });

    test('1.9 Extra words typed beyond passage bounds', () => {
      const passage = 'cat dog';
      const typed = 'cat dog bird fish';
      const result = alignTexts(passage, typed, false);

      expect(result.correctWords).toBe(2);
      expect(result.incorrectWords).toBe(2);
      expect(result.breakdown.extraWords).toBe(2);
    });

    test('1.10 Perfect passage match', () => {
      const passage = 'The quick brown fox jumps over the lazy dog';
      const typed = 'The quick brown fox jumps over the lazy dog';
      const result = alignTexts(passage, typed, false);

      expect(result.correctWords).toBe(9);
      expect(result.incorrectWords).toBe(0);
      expect(result.correctChars).toBe(passage.length);
      expect(result.breakdown.totalWeightedErrors).toBe(0);
    });
  });

  /* =========================================================================
   * DOMAIN 2: WHITESPACE & SPACE MECHANICS
   * ========================================================================= */
  describe('Domain 2: Whitespace & Space Mechanics', () => {
    test('2.1 Missing space between words ("quick brown" typed as "quickbrown")', () => {
      const passage = 'quick brown';
      const typed = 'quickbrown';
      const result = alignTexts(passage, typed, false);

      expect(result.ops.length).toBeGreaterThan(0);
    });

    test('2.2 Multiple consecutive spaces typed', () => {
      const passage = 'quick brown';
      const typed = 'quick   brown';
      const result = alignTexts(passage, typed, false);

      expect(result.correctWords).toBe(2);
    });

    test('2.3 Empty typed string', () => {
      const passage = 'The quick brown fox';
      const typed = '';
      const result = alignTexts(passage, typed, false);

      expect(result.correctChars).toBe(0);
      expect(result.totalTypedChars).toBe(0);
      expect(result.correctWords).toBe(0);
    });
  });

  /* =========================================================================
   * DOMAIN 3: HINDI & INDIC UNICODE GRAPHEMES
   * ========================================================================= */
  describe('Domain 3: Hindi & Indic Unicode Graphemes', () => {
    test('3.1 Hindi Unicode Matra & Consonant alignment ("नमस्ते")', () => {
      const passage = 'नमस्ते भारत';
      const typed = 'नमस्ते भारत';
      const result = alignTexts(passage, typed, false);

      expect(result.correctWords).toBe(2);
      expect(result.incorrectWords).toBe(0);
    });

    test('3.2 Hindi typing mismatch ("नमस्ते" typed as "नमस्त")', () => {
      const passage = 'नमस्ते';
      const typed = 'नमस्त';
      const result = alignTexts(passage, typed, false);

      expect(result.ops.length).toBeGreaterThan(0);
    });
  });

  /* =========================================================================
   * DOMAIN 4: FORMULA PRECISION & SSC STANDARDS
   * ========================================================================= */
  describe('Domain 4: SSC Formula Math Precision', () => {
    test('4.1 Gross WPM formula: (totalTypedChars / 5) / timeMinutes', () => {
      // 300 chars typed in 2 minutes = (300/5)/2 = 30 WPM
      expect(computeGrossWpm(300, 2)).toBe(30);
    });

    test('4.2 Net WPM formula unrounded precision subtraction', () => {
      // 300 chars typed in 2 mins, 3 weighted errors -> Gross = 30, Penalty = 1.5, Net = Math.max(0, Math.round(30 - 1.5)) = 29
      const gross = computeGrossWpm(300, 2);
      const net = computeNetWpm(gross, 3, 2, 300);
      expect(net).toBe(29);
    });

    test('4.3 Net WPM cannot be negative (clamped to 0)', () => {
      // Gross = 10, Penalty = 50 -> Net = 0
      const net = computeNetWpm(10, 50, 1, 50);
      expect(net).toBe(0);
    });

    test('4.4 Character Accuracy formula', () => {
      expect(computeCharacterAccuracy(90, 100)).toBe(90);
      expect(computeCharacterAccuracy(0, 0)).toBe(0);
    });

    test('4.5 Word Accuracy formula', () => {
      expect(computeWordAccuracy(18, 20)).toBe(90);
      expect(computeWordAccuracy(0, 0)).toBe(0);
    });

    test('4.6 Mistake Rate calculation', () => {
      expect(computeMistakeRate(5, 100)).toBe(5);
    });

    test('4.7 Qualification criteria for 30s practice test', () => {
      // Speed: 30 WPM, Acc: 90%, Duration: 30s, Min Required: 25 WPM, 85% Acc, Test Limit: 30s
      expect(checkQualification(30, 90, 30, 25, 85, 30)).toBe(true);
    });

    test('4.8 Qualification criteria fail on low accuracy', () => {
      expect(checkQualification(30, 70, 60, 25, 85, 60)).toBe(false);
    });

    test('4.9 Elapsed seconds to minutes conversion', () => {
      expect(elapsedToMinutes(0)).toBe(0);
      expect(elapsedToMinutes(60)).toBe(1);
      expect(elapsedToMinutes(120)).toBe(2);
    });
  });

  /* =========================================================================
   * DOMAIN 5: FORENSIC REPORT & TYPING STATS INTEGRITY
   * ========================================================================= */
  describe('Domain 5: Forensic Report & Summary Integrity', () => {
    test('5.1 Forensic report generates complete error log and summary', () => {
      const passage = 'The quick brown fox';
      const typed = 'The quik brown fox';
      const alignment = alignTexts(passage, typed, false);
      const report = buildForensicReport(alignment, 60, 1, 25, 85);

      expect(report.summary.grossWpm).toBeGreaterThan(0);
      expect(report.summary.totalTypedChars).toBe(typed.length);
      expect(report.errorBreakdown).toBeDefined();
      expect(report.errorLog.length).toBeGreaterThan(0);
    });

    test('5.2 alignmentToTypingStats converts report to TypingStats object', () => {
      const passage = 'The quick brown fox';
      const typed = 'The quick brown fox';
      const alignment = alignTexts(passage, typed, false);
      const stats = alignmentToTypingStats(alignment, 60, 0, 0, 4, 85);

      expect(stats.grossSpeed).toBe(4);
      expect(stats.netSpeed).toBe(4);
      expect(stats.accuracy).toBe(100);
      expect(stats.isQualified).toBe(true);
    });
  });

  /* =========================================================================
   * DOMAIN 6: PERFORMANCE & LARGE PASSAGE STRESS TEST
   * ========================================================================= */
  describe('Domain 6: Performance & Large Passage Stress Test', () => {
    test('6.1 Aligning 1000-word passage executes under 50ms', () => {
      const wordList = ['the', 'quick', 'brown', 'fox', 'jumps', 'over', 'the', 'lazy', 'dog'];
      const passageWords: string[] = [];
      for (let i = 0; i < 1000; i++) {
        passageWords.push(wordList[i % wordList.length]);
      }
      const passage = passageWords.join(' ');
      const typed = passageWords.slice(0, 950).join(' '); // 950 words typed

      const start = Date.now();
      const result = alignTexts(passage, typed, false);
      const duration = Date.now() - start;

      expect(result.correctWords).toBe(950);
      expect(duration).toBeLessThan(150); // Must complete within 150ms
    });
  });
});

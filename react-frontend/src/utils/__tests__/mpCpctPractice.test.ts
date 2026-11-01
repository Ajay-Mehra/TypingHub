import { MP_CPCT_EVALUATION } from '../mpCpctPractice';
import { EvaluationInput, evaluateAttempt } from '../../typing/examProfiles';
import { alignTexts } from '../../typing/alignText';
import { buildForensicReport, alignmentToTypingStats } from '../../typing/buildForensicReport';

const attempt: EvaluationInput = {
  testName: 'MP CPCT', timeSeconds: 900, timeLimitSeconds: 900,
  totalTypedChars: 4000, totalTypedWords: 500, correctWords: 450,
  weightedMistakes: 50, netWpm: 50, characterAccuracy: 80,
  minWpm: 30, minAccuracy: 85, passageWords: 600, passageFinished: false,
};

test('counts correct space-separated words without a five-character conversion or extra deduction', () => {
  const result = evaluateAttempt(attempt, MP_CPCT_EVALUATION);
  expect(result.assessedNetWpm).toBe(30);
  expect(result.isQualified).toBe(true);
  expect(evaluateAttempt({ ...attempt, correctWords: 449 }, MP_CPCT_EVALUATION).isQualified).toBe(false);
  expect(evaluateAttempt({ ...attempt, correctWords: 300, minWpm: 20 }, MP_CPCT_EVALUATION).isQualified).toBe(true);
});

test('allows a completed passage to submit early; an incomplete early attempt fails', () => {
  const early = { ...attempt, timeSeconds: 600, passageWords: 500, passageFinished: true };
  expect(evaluateAttempt(early, MP_CPCT_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({ ...early, passageFinished: false }, MP_CPCT_EVALUATION).isQualified).toBe(false);
  expect(MP_CPCT_EVALUATION.allowRetype).toBeUndefined();
});

test('uses NWPM consistently in report and live net tiles', () => {
  const passage = Array.from({ length: 100 }, (_, i) => `subject${i}`).join(' ');
  const alignment = alignTexts(passage, passage);
  const expected = Math.round(alignment.correctWords / 15 * 10) / 10;
  expect(buildForensicReport(alignment, 900, 0, 30, 85, 900, { evaluation: MP_CPCT_EVALUATION }).summary.netWpm).toBe(expected);
  expect(alignmentToTypingStats(alignment, 900, 0, 0, 30, 85, 900, { evaluation: MP_CPCT_EVALUATION }).netSpeed).toBe(expected);
});

import { SUPREME_COURT_JCA_EVALUATION } from '../supremeCourtJcaPractice';
import { EvaluationInput, evaluateAttempt } from '../../typing/examProfiles';

const attempt: EvaluationInput = {
  testName: 'Supreme Court JCA', timeSeconds: 600, timeLimitSeconds: 600,
  totalTypedChars: 2200, totalTypedWords: 350, correctWords: 340,
  weightedMistakes: 10, netWpm: 43, characterAccuracy: 98,
  minWpm: 35, minAccuracy: 97, passageWords: 400, passageFinished: false,
};

test('uses the word-error ceiling rather than a character-accuracy substitute', () => {
  expect(evaluateAttempt(attempt, SUPREME_COURT_JCA_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({ ...attempt, weightedMistakes: 11 }, SUPREME_COURT_JCA_EVALUATION).isQualified).toBe(false);
  expect(evaluateAttempt({ ...attempt, netWpm: 34.9 }, SUPREME_COURT_JCA_EVALUATION).isQualified).toBe(false);
});

test('does not award a practice pass for a brief incomplete attempt or claim official marks', () => {
  const result = evaluateAttempt({ ...attempt, timeSeconds: 60 }, SUPREME_COURT_JCA_EVALUATION);
  expect(result.isQualified).toBe(false);
  expect(result.detail).toContain('Submitted before');
  expect(SUPREME_COURT_JCA_EVALUATION.practiceTarget).toBe(true);
  expect(SUPREME_COURT_JCA_EVALUATION.allowRetype).toBeUndefined();
});

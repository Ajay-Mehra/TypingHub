import { RRB_NTPC_EVALUATION } from '../rrbNtpcPractice';
import { evaluateAttempt, EvaluationInput } from '../../typing/examProfiles';

const attempt: EvaluationInput = {
  testName: 'RRB NTPC', timeSeconds: 600, timeLimitSeconds: 600,
  totalTypedChars: 2000, totalTypedWords: 400, correctWords: 370,
  weightedMistakes: 30, netWpm: 37, characterAccuracy: 96,
  minWpm: 30, minAccuracy: 95, passageWords: 450, passageFinished: false,
};

test('the shared RRB preset uses the allowance rather than generic one-word penalties', () => {
  // 400 standard words, 20 ignored errors, 10 remaining × 10 words: 30 WPM.
  expect(evaluateAttempt(attempt, RRB_NTPC_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({ ...attempt, weightedMistakes: 31 }, RRB_NTPC_EVALUATION).isQualified).toBe(false);
});

test('finishing early never inflates the RRB speed by shrinking the fixed ten-minute denominator', () => {
  const result = evaluateAttempt({ ...attempt, timeSeconds: 300, passageFinished: true }, RRB_NTPC_EVALUATION);
  expect(result.criteria[0].achieved).toBe('30 WPM');
});

test('Hindi uses its own 25 WPM target and a short unfinished attempt does not pass', () => {
  const hindi = { ...attempt, minWpm: 25, totalTypedChars: 1250, totalTypedWords: 250, weightedMistakes: 0 };
  expect(evaluateAttempt(hindi, RRB_NTPC_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({ ...hindi, timeSeconds: 60 }, RRB_NTPC_EVALUATION).isQualified).toBe(false);
});

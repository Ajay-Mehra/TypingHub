import { CSIR_JSA_EVALUATION } from '../csirJsaPractice';
import { evaluateAttempt, EvaluationInput } from '../../typing/examProfiles';
const attempt: EvaluationInput = {
  testName: 'CSIR JSA', timeSeconds: 600, timeLimitSeconds: 600,
  totalTypedChars: 1600, totalTypedWords: 320, correctWords: 301,
  weightedMistakes: 19, netWpm: 30, characterAccuracy: 98,
  minWpm: 35, minAccuracy: 95, passageWords: 450, passageFinished: false,
};
test('matches the official CSIR worked speed example, using the 5% practice preset', () => {
  const result = evaluateAttempt(attempt, CSIR_JSA_EVALUATION);
  expect(result.criteria[0].achieved).toBe('29 WPM');
  expect(result.isQualified).toBe(false);
});
test('a counted mistake beyond the allowance changes a threshold attempt', () => {
  const target={...attempt,totalTypedChars:1750,totalTypedWords:350,weightedMistakes:17};
  expect(evaluateAttempt(target,CSIR_JSA_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({...target,weightedMistakes:18},CSIR_JSA_EVALUATION).isQualified).toBe(false);
});
test('Hindi uses 30 WPM and early completion does not shrink the speed denominator', () => {
  const target={...attempt,totalTypedChars:1500,totalTypedWords:300,weightedMistakes:0,minWpm:30};
  expect(evaluateAttempt(target,CSIR_JSA_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({...target,timeSeconds:60},CSIR_JSA_EVALUATION).isQualified).toBe(false);
  expect(evaluateAttempt({...target,timeSeconds:300,passageFinished:true},CSIR_JSA_EVALUATION).criteria[0].achieved).toBe('30 WPM');
});

import { alignTexts } from '../../typing/alignText';
import { buildForensicReport, alignmentToTypingStats } from '../../typing/buildForensicReport';
import { CAPF_HCM_EVALUATION } from '../capfHcmPractice';
import { evaluateAttempt, EvaluationInput } from '../../typing/examProfiles';
const attempt: EvaluationInput = {
  testName: 'CAPF HCM', timeSeconds: 600, timeLimitSeconds: 600,
  totalTypedChars: 1600, totalTypedWords: 320, correctWords: 301,
  weightedMistakes: 19, netWpm: 30, characterAccuracy: 98,
  minWpm: 35, minAccuracy: 95, passageWords: 450, passageFinished: false,
};
test('applies the CAPF practice allowance and ten-word deduction', () => {
  const result = evaluateAttempt(attempt, CAPF_HCM_EVALUATION);
  expect(result.criteria[0].achieved).toBe('29 WPM');
  expect(result.isQualified).toBe(false);
});
test('a counted mistake beyond the allowance changes a threshold attempt', () => {
  const target={...attempt,totalTypedChars:1750,totalTypedWords:350,weightedMistakes:17};
  expect(evaluateAttempt(target,CAPF_HCM_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({...target,weightedMistakes:18},CAPF_HCM_EVALUATION).isQualified).toBe(false);
});
test('Hindi uses 30 WPM and early completion does not shrink the speed denominator', () => {
  const target={...attempt,totalTypedChars:1500,totalTypedWords:300,weightedMistakes:0,minWpm:30};
  expect(evaluateAttempt(target,CAPF_HCM_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({...target,timeSeconds:60},CAPF_HCM_EVALUATION).isQualified).toBe(false);
  expect(evaluateAttempt({...target,timeSeconds:300,passageFinished:true},CAPF_HCM_EVALUATION).criteria[0].achieved).toBe('30 WPM');
});

test('allowance-adjusted net speed is displayed in both the report and live statistics', () => {
  const words=Array.from({length:150},(_,i)=>`record${i}`);
  const typed=[...words];typed[20]='incorrect';typed[50]='mistaken';
  const alignment=alignTexts(words.join(' '),typed.join(' '));
  // These two errors are within 5%: generic penalties must not reduce this net display.
  const expected=Math.round(alignment.totalTypedChars/50*10)/10;
  const report=buildForensicReport(alignment,600,0,35,95,600,{evaluation:CAPF_HCM_EVALUATION});
  expect(report.summary.netWpm).toBe(expected);
  expect(alignmentToTypingStats(alignment,600,0,0,35,95,600,{evaluation:CAPF_HCM_EVALUATION}).netSpeed).toBe(expected);
  expect(buildForensicReport(alignment,600,0,35,95,600).summary.netWpm).not.toBe(expected);
});

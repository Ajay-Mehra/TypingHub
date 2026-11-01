import { UPSSSC_JA_EVALUATION } from '../upssscJaPractice';
import { EvaluationInput, evaluateAttempt } from '../../typing/examProfiles';
import { alignTexts } from '../../typing/alignText';
import { buildForensicReport, alignmentToTypingStats } from '../../typing/buildForensicReport';
const attempt: EvaluationInput={testName:'UPSSSC JA',timeSeconds:300,timeLimitSeconds:300,totalTypedChars:900,totalTypedWords:180,correctWords:172,weightedMistakes:8,netWpm:34.4,characterAccuracy:95,minWpm:30,minAccuracy:85,passageWords:200,passageFinished:false};
test('uses five free mistakes, then five words per excess error, not five percent',()=>{
  const result=evaluateAttempt(attempt,UPSSSC_JA_EVALUATION);expect(result.assessedNetWpm).toBe(33);expect(result.isQualified).toBe(true);
  expect(evaluateAttempt({...attempt,totalTypedChars:750,weightedMistakes:5},UPSSSC_JA_EVALUATION).isQualified).toBe(true);
  expect(evaluateAttempt({...attempt,totalTypedChars:750,weightedMistakes:5.5},UPSSSC_JA_EVALUATION).isQualified).toBe(false);
});
test('requires the full five minutes even after finishing and uses the Hindi target',()=>{
  expect(evaluateAttempt({...attempt,timeSeconds:120,passageFinished:true},UPSSSC_JA_EVALUATION).isQualified).toBe(false);
  expect(evaluateAttempt({...attempt,totalTypedChars:625,weightedMistakes:5,minWpm:25},UPSSSC_JA_EVALUATION).isQualified).toBe(true);
});
test('the report and live net display use the fixed-count allowance',()=>{
  const words=Array.from({length:100},(_,i)=>`entry${i}`),typed=[...words];typed[20]='mistake';
  const alignment=alignTexts(words.join(' '),typed.join(' '));const expected=Math.round(alignment.totalTypedChars/25*10)/10;
  expect(buildForensicReport(alignment,300,0,30,85,300,{evaluation:UPSSSC_JA_EVALUATION}).summary.netWpm).toBe(expected);
  expect(alignmentToTypingStats(alignment,300,0,0,30,85,300,{evaluation:UPSSSC_JA_EVALUATION}).netSpeed).toBe(expected);
});

import { DELHI_POLICE_HCM_EVALUATION } from '../delhiPoliceHcmPractice';
import { evaluateAttempt, EvaluationInput } from '../../typing/examProfiles';
import { alignTexts } from '../../typing/alignText';
import { buildForensicReport, alignmentToTypingStats } from '../../typing/buildForensicReport';
const attempt: EvaluationInput = {testName:'Delhi Police HCM',timeSeconds:600,timeLimitSeconds:600,totalTypedChars:2000,totalTypedWords:400,correctWords:390,weightedMistakes:10,netWpm:39,characterAccuracy:99,minWpm:30,minAccuracy:90,passageWords:500,passageFinished:false};
test('matches 40 minus 10 equals 30 WPM without an allowance',()=>{
  const result=evaluateAttempt(attempt,DELHI_POLICE_HCM_EVALUATION);
  expect(result.assessedNetWpm).toBe(30);expect(result.isQualified).toBe(true);
  expect(evaluateAttempt({...attempt,weightedMistakes:11},DELHI_POLICE_HCM_EVALUATION).isQualified).toBe(false);
});
test('uses the full ten-minute window and Hindi 25 WPM target',()=>{
  expect(evaluateAttempt({...attempt,timeSeconds:60},DELHI_POLICE_HCM_EVALUATION).isQualified).toBe(false);
  expect(evaluateAttempt({...attempt,timeSeconds:300,passageFinished:true},DELHI_POLICE_HCM_EVALUATION).assessedNetWpm).toBe(30);
  expect(evaluateAttempt({...attempt,totalTypedChars:1750,minWpm:25},DELHI_POLICE_HCM_EVALUATION).isQualified).toBe(true);
});
test('the report summary and live net statistic use the selected penalty, preserving generic scoring',()=>{
  const words=Array.from({length:150},(_,i)=>`word${i}`);const typed=[...words];typed[30]='incorrect';
  const alignment=alignTexts(words.join(' '),typed.join(' '));
  const report=buildForensicReport(alignment,600,0,30,90,600,{evaluation:DELHI_POLICE_HCM_EVALUATION});
  const expected=Math.round(Math.max(0,alignment.totalTypedChars/50-alignment.breakdown.totalWeightedErrors)*10)/10;
  expect(report.summary.netWpm).toBe(expected);
  expect(alignmentToTypingStats(alignment,600,0,0,30,90,600,{evaluation:DELHI_POLICE_HCM_EVALUATION}).netSpeed).toBe(expected);
  expect(buildForensicReport(alignment,600,0,30,90,600).summary.netWpm).not.toBe(expected);
});

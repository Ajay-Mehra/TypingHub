import { evaluateAttempt, EvaluationInput } from '../examProfiles';
import { upPolicePracticePreset, aiimsCrcPracticePreset, allahabadHighCourtPracticePreset } from '../../data/nextExamPracticePresets';

const attempt: EvaluationInput = {testName:'Local diagnostic fixture',timeSeconds:900,timeLimitSeconds:900,
  totalTypedWords:450,totalTypedChars:2800,correctWords:425,weightedMistakes:25,
  netWpm:35,characterAccuracy:99,minWpm:30,minAccuracy:85,passageWords:500};

test('UP reference accuracy includes untyped given words instead of using character or attempted-word accuracy', () => {
  const pass=evaluateAttempt(attempt,upPolicePracticePreset.evaluation);
  expect(pass.isQualified).toBe(true);
  expect(pass.criteria[1]).toMatchObject({achieved:'85%',required:'85% of given words',met:true});
  expect(pass.detail).toContain('practice target');
  const incomplete=evaluateAttempt({...attempt,totalTypedWords:250,correctWords:250,characterAccuracy:100,netWpm:60},upPolicePracticePreset.evaluation);
  expect(incomplete.criteria[1]).toMatchObject({achieved:'50%',met:false});
  expect(incomplete.isQualified).toBe(false);
  expect(evaluateAttempt({...attempt,correctWords:424},upPolicePracticePreset.evaluation).isQualified).toBe(false);
});

test('UP accuracy cannot qualify without a reference or full sitting, and Hindi accounts uses its own speed', () => {
  for(const passageWords of [undefined,0])expect(evaluateAttempt({...attempt,passageWords},upPolicePracticePreset.evaluation).isQualified).toBe(false);
  expect(evaluateAttempt({...attempt,timeSeconds:200,passageFinished:true},upPolicePracticePreset.evaluation).isQualified).toBe(false);
  const accounts={...attempt,passageWords:250,totalTypedWords:225,correctWords:213,minWpm:15};
  expect(evaluateAttempt(accounts,upPolicePracticePreset.evaluation).isQualified).toBe(true);
  expect(evaluateAttempt({...accounts,correctWords:212},upPolicePracticePreset.evaluation).isQualified).toBe(false);
});

test('CRE-5 applies fifty-stroke deductions without a free allowance and never rounds DEO up to27WPM', () => {
  const clerical={...attempt,totalTypedChars:2700,weightedMistakes:1,minWpm:35};
  const pass=evaluateAttempt(clerical,aiimsCrcPracticePreset.evaluation);
  expect(pass.assessedNetWpm).toBeCloseTo((2700-50)/75);
  expect(pass.isQualified).toBe(true);
  expect(evaluateAttempt({...clerical,weightedMistakes:2},aiimsCrcPracticePreset.evaluation).isQualified).toBe(false);
  const deo={...attempt,totalTypedChars:2000,weightedMistakes:0,minWpm:8000/300};
  expect(evaluateAttempt(deo,aiimsCrcPracticePreset.evaluation).isQualified).toBe(true);
  expect(evaluateAttempt({...deo,totalTypedChars:1999},aiimsCrcPracticePreset.evaluation).isQualified).toBe(false);
});

test('new diagnostic profiles produce the same server and frontend report', () => {
  const server=require('../../../../backend/utils/typingScoring/examProfiles');
  for(const evaluation of [upPolicePracticePreset.evaluation,aiimsCrcPracticePreset.evaluation,allahabadHighCourtPracticePreset.evaluation]) {
    expect(server.evaluateAttempt(attempt,evaluation)).toEqual(evaluateAttempt(attempt,evaluation));
  }
});

test('RO practice counts actual words, so a perfect short-word500-word sitting can reach25WPM',()=>{
 const ro={...attempt,timeSeconds:1200,timeLimitSeconds:1200,totalTypedWords:500,totalTypedChars:2000,correctWords:500,passageWords:500,minWpm:25,minAccuracy:95,characterAccuracy:100,weightedMistakes:0,netWpm:20};
 expect(evaluateAttempt(ro,allahabadHighCourtPracticePreset.evaluation).isQualified).toBe(true);
 expect(evaluateAttempt({...ro,totalTypedWords:499},allahabadHighCourtPracticePreset.evaluation).isQualified).toBe(false);
 expect(evaluateAttempt({...ro,characterAccuracy:94},allahabadHighCourtPracticePreset.evaluation).isQualified).toBe(false);
 expect(evaluateAttempt(ro,allahabadHighCourtPracticePreset.evaluation).formulaNote).toContain('does not award official marks');
});

test('District Clerk needs its own full ten-minute sitting even after completing the reference',()=>{
 const clerk=allahabadHighCourtPracticePreset.practiceTargets?.find(t=>t.id==='district-clerk-2024')?.settings?.evaluation;
 expect(clerk?.requireFullDuration).toBe(true);
 const full={...attempt,timeSeconds:600,timeLimitSeconds:600,totalTypedWords:300,correctWords:300,passageWords:300,minWpm:30,minAccuracy:95,characterAccuracy:100,weightedMistakes:0};
 expect(evaluateAttempt(full,clerk).isQualified).toBe(true);
 expect(evaluateAttempt({...full,timeSeconds:200,passageFinished:true},clerk).isQualified).toBe(false);
});

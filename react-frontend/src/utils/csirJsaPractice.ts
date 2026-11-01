import { ExamEvaluation } from '../typing/examProfiles';

// Standard 5% allowance training preset. Some categories have a 7% allowance;
// laboratory notices also differ on editing keys and paper/screen format.
export const CSIR_JSA_PRACTICE_CRITERIA = { minWpm: 35, minAccuracy: 95 };
export const CSIR_JSA_EVALUATION: ExamEvaluation = {
  profile: { kind: 'allowance', allowancePct: 5, wordsPerMistake: 10, source: 'CSIR JSA-style practice (5% allowance preset)' },
  fixedWindow: true,
  practiceTarget: true,
};

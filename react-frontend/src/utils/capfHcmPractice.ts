import { ExamEvaluation } from '../typing/examProfiles';

// 5% allowance training preset. Error weights are platform diagnostics;
// keyboard/layout and current-cycle instructions must come from the force.
export const CAPF_HCM_PRACTICE_CRITERIA = { minWpm: 35, minAccuracy: 95 };
export const CAPF_HCM_EVALUATION: ExamEvaluation = {
  profile: { kind: 'allowance', allowancePct: 5, wordsPerMistake: 10, source: 'CAPF HC Ministerial-style practice (5% allowance)' },
  fixedWindow: true,
  practiceTarget: true,
};

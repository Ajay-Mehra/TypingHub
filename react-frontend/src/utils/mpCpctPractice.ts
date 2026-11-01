import { ExamEvaluation } from '../typing/examProfiles';

// CPCT's published assessment formula counts space-separated correct words,
// not five-character units or UPSSSC's fixed-count mistake allowance.
export const MP_CPCT_PRACTICE_CRITERIA = { minWpm: 30, minAccuracy: 85 };
export const MP_CPCT_EVALUATION: ExamEvaluation = {
  profile: { kind: 'nwpm', source: 'MP CPCT assessment formula (practice alignment)' },
  fixedWindow: true,
  practiceTarget: true,
};

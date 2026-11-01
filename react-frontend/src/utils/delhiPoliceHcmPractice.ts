import { ExamEvaluation } from '../typing/examProfiles';

// Speed deduction follows the notice's 40 - 10 = 30 WPM example.
// Error weights remain platform diagnostics; do not claim official marks.
export const DELHI_POLICE_HCM_PRACTICE_CRITERIA = { minWpm: 30, minAccuracy: 90 };
export const DELHI_POLICE_HCM_EVALUATION: ExamEvaluation = {
  profile: { kind: 'wpmPenalty', source: 'Delhi Police HCM-style practice (SSC 2025 speed formula)' },
  fixedWindow: true,
  practiceTarget: true,
};

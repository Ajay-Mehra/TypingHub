import { ExamEvaluation } from '../typing/examProfiles';

// ~2,000 key depressions / 5 / 15 = ~26.7 WPM, not an official 27 WPM cut-off.
// The report uses completion/time and an explicitly labelled training accuracy.
export const SSC_CGL_PRACTICE_CRITERIA = { minWpm: 27, minAccuracy: 98 };
export const SSC_CGL_EVALUATION: ExamEvaluation = {
  profile: { kind: 'completion', source: 'SSC CGL DEST practice', maxMistakePct: 2 },
  fixedWindow: true,
  practiceTarget: true,
};

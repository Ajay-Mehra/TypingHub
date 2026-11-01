import { ExamEvaluation } from '../typing/examProfiles';

// LDC/JSA practice only: standard 10-minute window, 35 English / 30 Hindi WPM.
// Character accuracy is a TypingHub training target, not SSC's word-error
// percentage or a universal category cutoff. DEO needs a separate preset/bank.
export const SSC_CHSL_PRACTICE_CRITERIA = { minWpm: 35, minAccuracy: 93 };
export const SSC_CHSL_EVALUATION: ExamEvaluation = {
  profile: { kind: 'generic' },
  fixedWindow: true,
  practiceTarget: true,
};

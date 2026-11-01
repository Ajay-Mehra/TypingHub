import { ExamEvaluation } from '../typing/examProfiles';

// Historical December 2024 candidate instructions, reproduced as a scan.
// Independent language drills: not a combined official EN+HI qualification.
export const UPSSSC_JA_PRACTICE_CRITERIA = { minWpm: 30, minAccuracy: 85 };
export const UPSSSC_JA_EVALUATION: ExamEvaluation = {
  profile: { kind: 'fixedAllowance', freeMistakes: 5, wordsPerMistake: 5, source: 'UPSSSC historical-instruction practice' },
  fixedWindow: true,
  requireFullDuration: true,
  practiceTarget: true,
};

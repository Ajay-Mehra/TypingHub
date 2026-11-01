import { ExamEvaluation } from '../typing/examProfiles';

export const SUPREME_COURT_JCA_CRITERIA = { minWpm: 35, minAccuracy: 97 };
export const SUPREME_COURT_JCA_EVALUATION: ExamEvaluation = {
  profile: { kind: 'mistakePct', maxPct: 3, source: 'SCI JCA September 2026 notice (practice estimate)' },
  fixedWindow: true,
  practiceTarget: true,
};

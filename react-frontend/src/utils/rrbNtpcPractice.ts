import { ExamEvaluation } from '../typing/examProfiles';

// Historical CBTST practice preset; not a claim that all NTPC CENs require it.
// RBE 82/2026 removes pre-joining CBTST for the specified 2026-notified posts.
// Shared alignment/full-half diagnostics are TypingHub practice analysis.
export const RRB_NTPC_PRACTICE_CRITERIA = { minWpm: 30, minAccuracy: 95 };
export const RRB_NTPC_EVALUATION: ExamEvaluation = {
  profile: { kind: 'allowance', allowancePct: 5, wordsPerMistake: 10, source: 'RRB CBTST-style practice (earlier CEN instructions)' },
  fixedWindow: true,
  allowRetype: true,
  practiceTarget: true,
};

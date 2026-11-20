import type { TypingEngineConfig } from '../components/common/TypingEngine';

type CourtPracticePreset = Pick<TypingEngineConfig,
  'timeLimit' | 'qualificationCriteria' | 'evaluation' | 'referenceWordLimit' | 'hindiMinWpm' | 'hindiLayout'>;

export const apCourtPractice: CourtPracticePreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 0, minAccuracy: 95 },
  referenceWordLimit: { english: 450 },
  evaluation: { practiceTarget: true },
};

export const telanganaCourtPractice: CourtPracticePreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 45, minAccuracy: 95 },
  evaluation: { practiceTarget: true },
};

export const ssscClerkPractice: CourtPracticePreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 30, minAccuracy: 0 },
  evaluation: {
    practiceTarget: true,
    profile: { kind: 'actualWordPenalty', source: 'SSSC Clerk English typing criteria' },
  },
};

export const bombayClerkPractice: CourtPracticePreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 40, minAccuracy: 90 },
  referenceWordLimit: { english: 400 },
  evaluation: { practiceTarget: true, profile: { kind: 'wordSpeed', source: 'Bombay High Court Clerk practice' } },
};

export const hpClerkPractice: CourtPracticePreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 },
  hindiMinWpm: 25,
  hindiLayout: 'krutidev',
  evaluation: { practiceTarget: true, profile: { kind: 'mistakePct', maxPct: 10, source: 'HP District Judiciary typing instructions (practice estimate)' } },
};

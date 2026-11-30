import type { TypingEngineConfig } from '../components/common/TypingEngine';

type ClerkPreset = Pick<TypingEngineConfig, 'timeLimit' | 'qualificationCriteria' |
  'evaluation' | 'hindiMinWpm'>;

export const hprcaClerkPractice: ClerkPreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 },
  hindiMinWpm: 25,
  evaluation: { practiceTarget: true },
};

export const wbpscClerkshipPractice: ClerkPreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 20, minAccuracy: 90 },
  evaluation: { practiceTarget: true },
};

export const psssbClerkPractice: ClerkPreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 30, minAccuracy: 92 },
  evaluation: { practiceTarget: true },
};

export const agniveerClerkPractice: ClerkPreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 },
  evaluation: { practiceTarget: true },
};

export const districtCourtPractice: ClerkPreset = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 },
  hindiMinWpm: 25,
  evaluation: { practiceTarget: true },
};

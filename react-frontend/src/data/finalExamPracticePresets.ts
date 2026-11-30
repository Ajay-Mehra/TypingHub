import type { TypingEngineConfig } from '../components/common/TypingEngine';

export const juniorAssistantPractice = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 30, minAccuracy: 90 },
  hindiMinWpm: 25,
  evaluation: { practiceTarget: true },
} satisfies Partial<TypingEngineConfig>;

export const superintendentPractice = {
  timeLimit: 600,
  qualificationCriteria: { minWpm: 35, minAccuracy: 95 },
  hindiMinWpm: 30,
  evaluation: { practiceTarget: true },
} satisfies Partial<TypingEngineConfig>;

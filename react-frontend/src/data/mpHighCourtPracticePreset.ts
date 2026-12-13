import type { CoursePageLayoutProps } from '../components/common/CoursePageLayout';

// MPHC district courts, ordinary Assistant Grade-III, Advt 614/Exam/2026, pp. 17–18.
export const mpHighCourtPracticePreset = {
  timeLimit: 600,
  hindiMinWpm: 35,
  hindiLayout: 'remington',
  defaultLanguage: 'hindi',
  practiceLanguages: ['hindi'],
  referenceWordLimit: { hindi: 350 },
  qualificationCriteria: { minWpm: 35, minAccuracy: 90 },
  strictPassageCategory: true,
  // The page's speed and accuracy are TypingHub practice targets.
  evaluation: { practiceTarget: true },
} satisfies Partial<CoursePageLayoutProps>;

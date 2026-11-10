/** Shared by the free test and paid course. Targets are practice feedback,
 * not an RSSB marks calculation. 2026 Phase-II speed instructions, p. 3,
 * item 10: Space/Enter commits the preceding word.
 * https://rssb.rajasthan.gov.in/storage/news_item/1792682309.pdf */
export const rssbPracticePreset = {
  timeLimit: 600,
  hindiMinWpm: 25,
  hindiLayout: 'krutidev' as const,
  qualificationCriteria: { minWpm: 28, minAccuracy: 85 },
  evaluation: { practiceTarget: true },
  correctionMode: 'current-word' as const,
  lockBackspaceSetting: true,
};

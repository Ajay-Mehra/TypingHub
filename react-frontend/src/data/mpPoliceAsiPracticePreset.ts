/** MPESB 2026 Schedule Two, p.36: two Hindi references, 600 words and
 * 30 minutes each. This is one practice sitting, not the whole practical.
 * WPM/90% character accuracy are training targets, not the official marks.
 * The reviewed page does not specify a font, committed-word lock or retype.
 * https://esb.mp.gov.in/rulebooks/RB_2026/Steno_ASI_2026_Rulebook_17092026.pdf */
export const mpPoliceAsiPracticePreset = {
  timeLimit: 1800,
  strictPassageCategory: true,
  practiceLanguages: ['hindi'] as Array<'hindi'>,
  hindiMinWpm: 20,
  hindiLayout: 'remington' as const,
  defaultLanguage: 'hindi' as const,
  qualificationCriteria: { minWpm: 20, minAccuracy: 90 },
  evaluation: { practiceTarget: true, fixedWindow: true },
};

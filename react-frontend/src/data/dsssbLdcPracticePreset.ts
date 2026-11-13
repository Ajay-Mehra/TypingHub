/** DSSSB 802/23 instructions, issued15Jul/uploaded16Jul2026, pp.1–2:
 * screen-to-screen, EN35/HI30, ten minutes; Hindi KrutiDev/Mangal with
 * Remington GAIL/Inscript. Error allowance/edit restrictions are not stated.
 * 93% character accuracy is a practice target, not a published7% error limit.
 * dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/general_instructions_1978_1.pdf */
export const dsssbLdcPracticePreset = {
  timeLimit: 600,
  strictPassageCategory: true,
  practiceLanguages: ['english', 'hindi'] as Array<'english' | 'hindi'>,
  defaultLanguage: 'english' as const,
  hindiMinWpm: 30,
  hindiLayout: 'krutidev' as const,
  qualificationCriteria: { minWpm: 35, minAccuracy: 93 },
  evaluation: { practiceTarget: true, fixedWindow: true },
};

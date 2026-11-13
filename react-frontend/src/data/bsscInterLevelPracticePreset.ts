/** BSSC revised Advt 02/23(A), p. 17, Note B defers detailed typing/computer
 * instructions until after the written examination. Page 1 has post-specific
 * Hindi and English requirements. The 13 February 2026 corrigendum, p. 3,
 * gives Hindi30/English40 WPM for two specified LDC entries, not every post.
 * Timer,90% accuracy, layout and report remain TypingHub training defaults;
 * no official editing restrictions or error formula are established here.
 * https://bssc.bihar.gov.in/Advertisement/02_23A_Advt.pdf
 * https://bssc.bihar.gov.in/Advertisement/766_13_02_2026.pdf */
export const bsscInterLevelPracticePreset = {
  strictPassageCategory: true,
  timeLimit: 600,
  hindiMinWpm: 30,
  hindiLayout: 'remington' as const,
  qualificationCriteria: { minWpm: 40, minAccuracy: 90 },
  evaluation: { practiceTarget: true },
};

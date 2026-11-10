/** PHC/02/2026, pp. 7, 14 and 16: separate ten-minute English/Hindi
 * sittings, 40/30 WPM and 90/85% accuracy, Hindi Remington GAIL/Mangal.
 * The notice does not define the detailed error denominator or editing keys.
 * Keep TypingHub practice reporting; do not claim to calculate official marks.
 * https://patnahighcourt.gov.in/getfile/MTA1MDc%3D-m31Xuk1D5BQ%3D */
export const patnaHighCourtPracticePreset = {
  timeLimit: 600,
  hindiMinWpm: 30,
  hindiMinAccuracy: 85,
  hindiLayout: 'remington' as const,
  qualificationCriteria: { minWpm: 40, minAccuracy: 90 },
  evaluation: { practiceTarget: true },
};

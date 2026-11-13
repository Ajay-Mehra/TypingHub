/** Hindi-focused practice, not all Advt80 posts or the official physical-KD score.
 * Standing typing instructions pp.1–2: Kruti Dev010, ten-minute Hindi sitting,
 * 4000KDPH and key-depression error allowance. Unicode characters/weighted word
 * errors here are not those physical key depressions.14WPM/95% are training
 * targets; preserve the full selected practice window without inventing retype.
 * https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2025/06/202506061578669666.pdf */
export const ukssscJaPracticePreset = {
  timeLimit: 600,
  strictPassageCategory: true,
  practiceLanguages: ['hindi'] as Array<'hindi'>,
  hindiMinWpm: 14,
  hindiLayout: 'krutidev' as const,
  defaultLanguage: 'hindi' as const,
  qualificationCriteria: { minWpm: 14, minAccuracy: 95 },
  evaluation: { practiceTarget: true, fixedWindow: true, requireFullDuration: true },
};

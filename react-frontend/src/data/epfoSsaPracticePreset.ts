/** Direct SSA recruitment 2023, not departmental/probation examinations.
 * Archived official instructions pp.1–2: 10min, EN35/HI30, Hindi Mangal with
 * Inscript, corrections throughout the sitting. Correct-word derivation and
 * all-full official mistakes differ from the general practice aligner here.
 * 95% character accuracy is a training target, not an official error allowance.
 * Original: epfindia.gov.in/site_docs/PDFs/Recruitments_PDFs/Exam_SSATypingTest_02112023.pdf */
export const epfoSsaPracticePreset = {
  timeLimit: 600,
  strictPassageCategory: true,
  practiceLanguages: ['english', 'hindi'] as Array<'english' | 'hindi'>,
  defaultLanguage: 'english' as const,
  hindiMinWpm: 30,
  hindiLayout: 'inscript' as const,
  qualificationCriteria: { minWpm: 35, minAccuracy: 95 },
  evaluation: { practiceTarget: true, fixedWindow: true, requireFullDuration: true },
};

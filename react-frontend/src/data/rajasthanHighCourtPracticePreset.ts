/** Independent language drills based on the 2022 joint recruitment and its
 * January 2026 candidate instructions, pp. 2–4. These feedback targets do not
 * calculate the court's official marks or simulate the efficiency paper.
 * https://hcraj.nic.in/hcraj/hcraj_admin/uploadfile/recruitment/cns176899653055.pdf */
export const rajasthanHighCourtPracticePreset = {
  timeLimit: 300,
  hindiMinWpm: 25,
  hindiLayout: 'krutidev' as const,
  qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
  evaluation: { practiceTarget: true, allowRetype: true, fixedWindow: true, requireFullDuration: true },
  correctionMode: 'current-word' as const,
  lockBackspaceSetting: true,
  disableDelete: true,
  disableEnter: true,
};

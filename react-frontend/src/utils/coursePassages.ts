/**
 * Premium passage counts shown on course pages, free exam pages and the
 * Typing Course page. Every exam course carries 150+ English passages; the
 * courses whose exam also has a Hindi typing test carry 100+ Hindi passages
 * on top (seeded from backend/data/hindiPassages/coursePool.json).
 */
export const HINDI_COURSE_IDS = new Set([
  'aiims-crc', 'allahabad-high-court', 'bihar-police', 'capf-hcm', 'csir-jsa',
  'delhi-police-hcm', 'district-court', 'dsssb-ldc', 'emrs-jsa', 'epfo-ssa',
  'hp-court-clerk', 'hprca-clerk', 'junior-assistant', 'kvs-nvs', 'mp-cpct',
  'patna-high-court', 'rajasthan-high-court', 'rrb-ntpc', 'rsmssb-ldc',
  'ssc-chsl', 'superintendent', 'up-police', 'upsssc-ja',
  'uksssc-ja', 'mp-police-asi', 'bssc-inter-level',
]);

export const ENGLISH_PASSAGES = '150+';
export const HINDI_PASSAGES = '100+';
export const TOTAL_WITH_HINDI = '250+';

export const courseHasHindi = (courseId?: string | null) => !!courseId && HINDI_COURSE_IDS.has(courseId);

/** "250+ premium passages (150+ English, 100+ Hindi)" or "150+ premium English passages". */
export const coursePassageSummary = (courseId?: string | null) =>
  courseHasHindi(courseId)
    ? `${TOTAL_WITH_HINDI} premium passages (${ENGLISH_PASSAGES} English, ${HINDI_PASSAGES} Hindi)`
    : `${ENGLISH_PASSAGES} premium English passages`;

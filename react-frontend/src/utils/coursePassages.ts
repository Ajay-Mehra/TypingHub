/**
 * Premium passage counts shown on course pages, free exam pages, the report
 * sheet and the Typing Course page. Each exam course carries its own passages
 * in the languages its exam uses (owner, 17 Oct 2026: 200+ English where the
 * exam has an English test, 100+ Hindi where it has a Hindi test).
 *
 * COURSE_PASSAGES holds the counts actually in each course's passage category
 * (admin database, read 17 Oct 2026; batch 3 courses 18 Oct). Update a row whenever passages are
 * added to or removed from a course, so the pages never promise more than
 * the course holds. Counts are shown rounded down to the nearest ten, with a
 * "+".
 */
export const COURSE_PASSAGES: Record<string, { en: number; hi: number }> = {
  'ssc-cgl': { en: 200, hi: 0 },
  'ssc-chsl': { en: 200, hi: 100 },
  'rrb-ntpc': { en: 200, hi: 100 },
  'supreme-court': { en: 200, hi: 0 },
  'up-police': { en: 200, hi: 100 },
  'banking-exam': { en: 200, hi: 0 },
  'junior-assistant': { en: 200, hi: 100 },
  'superintendent': { en: 200, hi: 100 },
  'allahabad-high-court': { en: 200, hi: 100 },
  'bihar-police': { en: 200, hi: 100 },
  'aiims-crc': { en: 200, hi: 100 },
  'delhi-police-hcm': { en: 200, hi: 100 },
  'epfo-ssa': { en: 200, hi: 100 },
  'kvs-nvs': { en: 200, hi: 100 },
  'mp-cpct': { en: 200, hi: 100 },
  'capf-hcm': { en: 200, hi: 100 },
  'dsssb-jja': { en: 200, hi: 0 },
  'dsssb-ldc': { en: 200, hi: 100 },
  'hprca-clerk': { en: 200, hi: 100 },
  'hp-court-clerk': { en: 200, hi: 100 },
  'telangana-court-typist': { en: 200, hi: 0 },
  'ap-court-typist': { en: 200, hi: 0 },
  'csir-jsa': { en: 200, hi: 100 },
  'emrs-jsa': { en: 200, hi: 100 },
  'wbpsc-clerkship': { en: 200, hi: 0 },
  'rsmssb-ldc': { en: 200, hi: 100 },
  'upsssc-ja': { en: 200, hi: 100 },
  'psssb-clerk': { en: 200, hi: 0 },
  'district-court': { en: 220, hi: 140 },
  'delhi-high-court': { en: 200, hi: 0 },
  'patna-high-court': { en: 200, hi: 100 },
  'rajasthan-high-court': { en: 200, hi: 100 },
  'punjab-haryana-high-court': { en: 200, hi: 0 },
  'bombay-high-court': { en: 200, hi: 0 },
  'mp-high-court': { en: 0, hi: 102 },
  'uksssc-ja': { en: 0, hi: 100 },
  'mp-police-asi': { en: 0, hi: 100 },
  'bssc-inter-level': { en: 200, hi: 100 },
  'agniveer-clerk': { en: 200, hi: 0 },
};

/** Courses whose exam also has a Hindi typing test. */
export const HINDI_COURSE_IDS = new Set(
  Object.entries(COURSE_PASSAGES).filter(([, c]) => c.hi > 0).map(([id]) => id),
);

const plus = (n: number) => `${Math.floor(n / 10) * 10}+`;

export const courseHasHindi = (courseId?: string | null) => !!courseId && HINDI_COURSE_IDS.has(courseId);

/** "260+ premium passages (160+ English, 100+ Hindi)", "200+ premium English
 *  passages" or "100+ premium Hindi passages", from the course's real counts. */
export const coursePassageSummary = (courseId?: string | null) => {
  const c = courseId ? COURSE_PASSAGES[courseId] : undefined;
  if (!c) return 'premium exam-length passages';
  if (c.en && c.hi) return `${plus(c.en + c.hi)} premium passages (${plus(c.en)} English, ${plus(c.hi)} Hindi)`;
  if (c.hi) return `${plus(c.hi)} premium Hindi passages`;
  return `${plus(c.en)} premium English passages`;
};

/** "260+": all of a course's premium passages, rounded down to ten. */
export const coursePassageTotal = (courseId?: string | null) => {
  const c = courseId ? COURSE_PASSAGES[courseId] : undefined;
  return c ? plus(c.en + c.hi) : '';
};

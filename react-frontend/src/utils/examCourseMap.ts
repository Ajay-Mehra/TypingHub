// Free exam practice route <-> paid course id. Used to suggest the matching
// course after a free test, and to link a course page back to its free test.
export const EXAM_TEST_COURSE: Record<string, string> = {
  '/ssc-cgl-test': 'ssc-cgl',
  '/ssc-chsl-test': 'ssc-chsl',
  '/rrb-ntpc-test': 'rrb-ntpc',
  '/supreme-court-jca-test': 'supreme-court',
  '/up-police-test': 'up-police',
  '/aiims-crc-test': 'aiims-crc',
  '/allahabad-high-court-test': 'allahabad-high-court',
  '/bihar-police-test': 'bihar-police',
  '/delhi-police-hcm-test': 'delhi-police-hcm',
  '/epfo-ssa-test': 'epfo-ssa',
  '/junior-assistant-test': 'junior-assistant',
  '/kvs-nvs-test': 'kvs-nvs',
  '/mp-cpct-test': 'mp-cpct',
  '/superintendent-test': 'superintendent',
  '/capf-hcm-test': 'capf-hcm',
  '/dsssb-jja-test': 'dsssb-jja',
  '/dsssb-ldc-test': 'dsssb-ldc',
  '/hprca-clerk-test': 'hprca-clerk',
  '/hp-court-clerk-test': 'hp-court-clerk',
  '/telangana-court-typist-test': 'telangana-court-typist',
  '/ap-court-typist-test': 'ap-court-typist',
  '/csir-jsa-test': 'csir-jsa',
  '/emrs-jsa-test': 'emrs-jsa',
  '/wbpsc-clerkship-test': 'wbpsc-clerkship',
  '/rsmssb-ldc-test': 'rsmssb-ldc',
  '/upsssc-junior-assistant-test': 'upsssc-ja',
  '/psssb-clerk-test': 'psssb-clerk',
  '/district-court-test': 'district-court',
  '/delhi-high-court-test': 'delhi-high-court',
  '/patna-high-court-test': 'patna-high-court',
  '/rajasthan-high-court-test': 'rajasthan-high-court',
  '/punjab-haryana-high-court-test': 'punjab-haryana-high-court',
  '/bombay-high-court-test': 'bombay-high-court',
  '/uksssc-junior-assistant-test': 'uksssc-ja',
  '/mp-police-asi-test': 'mp-police-asi',
  '/bssc-inter-level-test': 'bssc-inter-level',
  '/agniveer-clerk-test': 'agniveer-clerk',
  // Generic court-assistant practice shares the Supreme Court JCA course;
  // freeTestForCourse('supreme-court') still returns /supreme-court-jca-test.
  '/junior-court-assistant-test': 'supreme-court'
};

/** Course id for a free exam test path, if that exam has a course. */
export const courseForTestPath = (pathname: string): string | undefined =>
  EXAM_TEST_COURSE[pathname.replace(/\/+$/, '')];

/** Free practice route for a course id, if one exists. */
export const freeTestForCourse = (courseId: string): string | undefined =>
  Object.keys(EXAM_TEST_COURSE).find((path) => EXAM_TEST_COURSE[path] === courseId);

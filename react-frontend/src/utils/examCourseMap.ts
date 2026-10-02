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
  '/superintendent-test': 'superintendent'
};

/** Course id for a free exam test path, if that exam has a course. */
export const courseForTestPath = (pathname: string): string | undefined =>
  EXAM_TEST_COURSE[pathname.replace(/\/+$/, '')];

/** Free practice route for a course id, if one exists. */
export const freeTestForCourse = (courseId: string): string | undefined =>
  Object.keys(EXAM_TEST_COURSE).find((path) => EXAM_TEST_COURSE[path] === courseId);

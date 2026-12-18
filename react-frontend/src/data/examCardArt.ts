// Cover artwork for every typing-test and course card: one scene per exam,
// chosen for what aspirants know that exam by (its building, its workplace
// or its best-known post). Files: public/images/exam-art/<key>-{320,640}.webp.
// Sources, photographers and licences: ./examArtCredits.ts (shown on
// /photo-credits). The illustrations depict fictional people.
import { EXAM_TEST_COURSE } from '../utils/examCourseMap';

export type ExamArtScene = string;

/** Photo key per course id (the same ids key the free exam tests). */
const COURSE_PHOTO: Record<string, string> = {
  'ssc-cgl': 'ssc-cgl',
  'ssc-chsl': 'ssc-chsl',
  'bssc-inter-level': 'bssc-inter-level',
  'uksssc-ja': 'uksssc-ja',
  'mp-police-asi': 'mp-police-asi',
  'agniveer-clerk': 'agniveer-clerk',
  'rrb-ntpc': 'rrb-ntpc',
  'supreme-court-jca': 'supreme-court',
  'junior-court-assistant': 'supreme-court',
  'supreme-court': 'supreme-court',
  'junior-assistant': 'junior-assistant',
  'superintendent': 'superintendent',
  'up-police': 'up-police',
  'bihar-police': 'bihar-police',
  'aiims-crc': 'aiims-crc',
  'allahabad-high-court': 'allahabad-high-court',
  'delhi-police-hcm': 'delhi-police-hcm',
  'epfo-ssa': 'epfo-ssa',
  'kvs-nvs': 'kvs-nvs',
  'mp-cpct': 'mp-cpct',
  'capf-hcm': 'capf-hcm',
  'dsssb-jja': 'dsssb-jja',
  'dsssb-ldc': 'dsssb-ldc',
  'hprca-clerk': 'hprca-clerk',
  'hp-court-clerk': 'hp-court-clerk',
  'telangana-court-typist': 'telangana-court-typist',
  'ap-court-typist': 'ap-court-typist',
  'csir-jsa': 'csir-jsa',
  'emrs-jsa': 'emrs-jsa',
  'wbpsc-clerkship': 'wbpsc-clerkship',
  'rsmssb-ldc': 'rsmssb-ldc',
  'upsssc-ja': 'upsssc-ja',
  'psssb-clerk': 'psssb-clerk',
  'district-court': 'district-court',
  'delhi-high-court': 'delhi-high-court',
  'patna-high-court': 'patna-high-court',
  'rajasthan-high-court': 'rajasthan-high-court',
  'punjab-haryana-high-court': 'punjab-haryana-high-court',
  'bombay-high-court': 'bombay-high-court',
  'mp-high-court': 'mp-high-court',
  'banking-exam': 'banking-exams',
  'banking-exams': 'banking-exams',
  'complete-typing-course': 'complete-typing-course',
  'all-courses-access': 'all-courses-access'
};

/** Free tests whose route is not in the exam/course map, or that should not
 *  share their course's photo. */
const PATH_PHOTO: Record<string, string> = {
  '/mp-high-court-test': 'mp-high-court'
};

const FALLBACK = 'complete-typing-course';

export const examArtSrc = (scene: ExamArtScene, width: 320 | 640): string =>
  `/images/exam-art/${scene}-${width}.webp${scene === 'ssc-cgl' ? '?v=2' : '?v=3'}`;

/** Photo for a course id; unknown courses get the touch-typing keyboard illustration. */
export const artForCourse = (courseId: string): ExamArtScene =>
  COURSE_PHOTO[courseId] || FALLBACK;

/** Photo for a free-test route such as /rrb-ntpc-test or /typing-test. */
export const artForTestPath = (path: string): ExamArtScene => {
  const clean = path.replace(/\/+$/, '');
  const course = EXAM_TEST_COURSE[clean];
  return PATH_PHOTO[clean] || (course && COURSE_PHOTO[course]) || FALLBACK;
};

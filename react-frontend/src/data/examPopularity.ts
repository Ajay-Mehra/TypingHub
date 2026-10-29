// Display order for exam cards (Exam Wise Test) and exam courses (Typing
// Course page): most-searched first. Ranked from Google Trends, India, past
// 12 months and past 3 months, for "<exam> typing" searches (10 Oct 2026),
// with candidate volume only as a tie-break among near-zero terms.
// Re-check every few months; an exam missing here sorts after the listed ones.
// 17 Oct 2026 (owner): high-vacancy exams with a typing test coming up are
// placed high: BSSC Inter Level (about 24,000 posts reported) and UPSSSC JA
// (typing test reported from 13 Nov 2026) right after the four national
// exams, then UKSSSC JA, Agniveer Clerk and MP Police ASI (new pages).
// 29 Oct 2026 (owner): CGL and CHSL lead the exam-season priorities.
import { EXAM_TEST_COURSE } from '../utils/examCourseMap';

export const TRENDING_EXAMS: string[] = [
  'ssc-cgl',
  'ssc-chsl',
  'mp-cpct',
  'rrb-ntpc',
  'bssc-inter-level',
  'upsssc-ja',
  'psssb-clerk',
  'delhi-police-hcm',
  'capf-hcm',
  'uksssc-ja',
  'agniveer-clerk',
  'mp-police-asi',
  'supreme-court-jca',
  'junior-assistant',
  'epfo-ssa',
  'dsssb-ldc',
  'dsssb-jja',
  'bombay-high-court',
  'aiims-crc',
  'up-police',
  'kvs-nvs',
  'allahabad-high-court',
  'district-court',
  'supreme-court',
  'mp-high-court',
  'wbpsc-clerkship',
  'patna-high-court',
  'delhi-high-court',
  'punjab-haryana-high-court',
  'telangana-court-typist',
  'hp-court-clerk',
  'hprca-clerk',
  'rsmssb-ldc',
  'rajasthan-high-court',
  'emrs-jsa',
  'ap-court-typist',
  'csir-jsa',
  'bihar-police',
  'superintendent',
  'banking-exams',
  'banking-exam'
];

/** Course ids that always lead the course list, in this order. */
export const PINNED_COURSES = ['all-courses-access', 'complete-typing-course'];

const RANK = new Map(TRENDING_EXAMS.map((key, i) => [key, i]));

/** Free tests that are their own exam, not their course's exam. */
const PATH_EXAM: Record<string, string> = {
  '/supreme-court-jca-test': 'supreme-court-jca',
  '/mp-high-court-test': 'mp-high-court'
};

const rankOf = (key: string | undefined) => (key !== undefined && RANK.has(key) ? (RANK.get(key) as number) : TRENDING_EXAMS.length);

/** Trending rank of a free-test route such as /rrb-ntpc-test (lower = first). */
export const trendRankForTestPath = (path: string): number => {
  const clean = path.replace(/\/+$/, '');
  return rankOf(PATH_EXAM[clean] || EXAM_TEST_COURSE[clean]);
};

/** Sort position of a course id: pinned courses first, then trending exams. */
export const trendRankForCourse = (courseId: string): number => {
  const pinned = PINNED_COURSES.indexOf(courseId);
  return pinned >= 0 ? pinned - PINNED_COURSES.length : rankOf(courseId);
};

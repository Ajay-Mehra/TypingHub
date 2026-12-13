export const COMPLETE_COURSE_ID = 'complete-typing-course';
export const ALL_ACCESS_COURSE_ID = 'all-courses-access';

/** Public course pages: only the admin-panel Super Admin may skip sequential locks. */
export const isSuperAdminRole = (role?: string | null): boolean =>
  role === 'super_admin';

export const COURSE_ROUTE_MAP: Record<string, string> = {
  'complete-typing-course': '/courses/complete-typing-course',
  'all-courses-access': '/typing-course',
  'ssc-cgl': '/courses/ssc-cgl',
  'ssc-chsl': '/courses/ssc-chsl',
  'rrb-ntpc': '/courses/rrb-ntpc',
  'supreme-court': '/courses/junior-court-assistant',
  'junior-court-assistant': '/courses/junior-court-assistant',
  'junior-assistant': '/courses/junior-assistant',
  'superintendent': '/courses/superintendent',
  'up-police': '/courses/up-police',
  'bihar-police': '/courses/bihar-police',
  'aiims-crc': '/courses/aiims-crc',
  'allahabad-high-court': '/courses/allahabad-high-court',
  'delhi-police-hcm': '/courses/delhi-police-hcm',
  'epfo-ssa': '/courses/epfo-ssa',
  'kvs-nvs': '/courses/kvs-nvs',
  'mp-cpct': '/courses/mp-cpct',
  'banking-exam': '/courses/banking-exam',
  'banking-exams': '/courses/banking-exam',
  'capf-hcm': '/courses/capf-hcm',
  'dsssb-jja': '/courses/dsssb-jja',
  'dsssb-ldc': '/courses/dsssb-ldc',
  'hprca-clerk': '/courses/hprca-clerk',
  'hp-court-clerk': '/courses/hp-court-clerk',
  'telangana-court-typist': '/courses/telangana-court-typist',
  'ap-court-typist': '/courses/ap-court-typist',
  'csir-jsa': '/courses/csir-jsa',
  'emrs-jsa': '/courses/emrs-jsa',
  'wbpsc-clerkship': '/courses/wbpsc-clerkship',
  'rsmssb-ldc': '/courses/rsmssb-ldc',
  'upsssc-ja': '/courses/upsssc-ja',
  'psssb-clerk': '/courses/psssb-clerk',
  'district-court': '/courses/district-court',
  'delhi-high-court': '/courses/delhi-high-court',
  'patna-high-court': '/courses/patna-high-court',
  'rajasthan-high-court': '/courses/rajasthan-high-court',
  'punjab-haryana-high-court': '/courses/punjab-haryana-high-court',
  'bombay-high-court': '/courses/bombay-high-court',
  'mp-high-court': '/courses/mp-high-court',
  'uksssc-ja': '/courses/uksssc-ja',
  'mp-police-asi': '/courses/mp-police-asi',
  'bssc-inter-level': '/courses/bssc-inter-level',
  'agniveer-clerk': '/courses/agniveer-clerk'
};

export const getCourseRoute = (courseId: string): string =>
  COURSE_ROUTE_MAP[courseId] || `/courses/${courseId}`;

export const getCourseSlug = (course: { courseId?: string; id?: string }): string =>
  course.courseId || course.id || '';

export const isCompleteTypingCourse = (courseId: string): boolean =>
  courseId === COMPLETE_COURSE_ID;

export const isAllAccessCourse = (courseId: string): boolean =>
  courseId === ALL_ACCESS_COURSE_ID;

export const isSingleExamCourse = (course: { courseId?: string; id?: string }): boolean => {
  const id = getCourseSlug(course);
  return Boolean(id) && id !== COMPLETE_COURSE_ID && id !== ALL_ACCESS_COURSE_ID;
};

export const formatAccessPeriod = (months: number): string => {
  if (months === 12) return '1 year';
  if (months === 1) return '1 month';
  return `${months} months`;
};

export const formatPeriodSuffix = (months: number): string =>
  `/ ${formatAccessPeriod(months)}`;

export const formatPeriodRangeSuffix = (minMonths: number, maxMonths: number): string => {
  if (minMonths === maxMonths) return formatPeriodSuffix(minMonths);
  return `/ ${minMonths}–${maxMonths} months`;
};

export const formatMonthsLabel = (months: number): string => {
  if (months === 12) return '12 Months';
  if (months === 1) return '1 Month';
  return `${months} Months`;
};

/** End date of access bought today, e.g. "2 April 2027". */
export const accessUntilLabel = (months: number, from: Date = new Date()): string => {
  const end = new Date(from.getTime());
  end.setMonth(end.getMonth() + (Number(months) > 0 ? Number(months) : 12));
  return end.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const discountPercent = (originalPrice: number, price: number): number => {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
};

type CatalogLike = {
  courseId?: string;
  id?: string;
  discountedPrice?: number;
  priceNumeric?: number;
  originalPrice?: number;
  validityMonths?: number;
};

export const getCatalogPrice = (course: CatalogLike): number =>
  Number(course.discountedPrice ?? course.priceNumeric ?? 0);

export type ExamPlanSummary = {
  minPrice: number;
  maxPrice: number;
  minOriginal: number;
  maxOriginal: number;
  minMonths: number;
  maxMonths: number;
  samePrice: boolean;
  sameOriginal: boolean;
  sameMonths: boolean;
};

export const summarizeExamPlans = (courses: CatalogLike[]): ExamPlanSummary => {
  const exams = courses.filter(isSingleExamCourse);
  if (exams.length === 0) {
    return {
      minPrice: 79,
      maxPrice: 79,
      minOriginal: 249,
      maxOriginal: 249,
      minMonths: 6,
      maxMonths: 6,
      samePrice: true,
      sameOriginal: true,
      sameMonths: true
    };
  }

  const prices = exams.map(getCatalogPrice);
  const originals = exams.map((course) => Number(course.originalPrice ?? getCatalogPrice(course)));
  const months = exams.map((course) => Number(course.validityMonths ?? 6));

  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const minOriginal = Math.min(...originals);
  const maxOriginal = Math.max(...originals);
  const minMonths = Math.min(...months);
  const maxMonths = Math.max(...months);

  return {
    minPrice,
    maxPrice,
    minOriginal,
    maxOriginal,
    minMonths,
    maxMonths,
    samePrice: minPrice === maxPrice,
    sameOriginal: minOriginal === maxOriginal,
    sameMonths: minMonths === maxMonths
  };
};

export const validityFaqCopy = (
  exam: ExamPlanSummary,
  complete?: CatalogLike | null,
  allAccess?: CatalogLike | null
): string => {
  const examPart = exam.sameMonths
    ? `Single exam courses ki validity ${formatAccessPeriod(exam.minMonths)} hai`
    : `Single exam courses ki validity exam ke hisaab se ${exam.minMonths}–${exam.maxMonths} months hai`;

  const completeMonths = Number(complete?.validityMonths);
  const completePart = Number.isFinite(completeMonths) && completeMonths > 0
    ? `Complete Typing Course ki validity ${formatAccessPeriod(completeMonths)} hai`
    : '';

  const bundleMonths = Number(allAccess?.validityMonths);
  const bundlePart = Number.isFinite(bundleMonths) && bundleMonths > 0
    ? `All Courses Access Pass ${formatAccessPeriod(bundleMonths)} ke liye saare exam courses aur Complete Typing Course dono unlock karta hai`
    : '';

  return [examPart, completePart, bundlePart].filter(Boolean).join('. ') + '.';
};

export const toCheckoutCourse = (course: CatalogLike & {
  title?: string;
  description?: string;
  category?: string;
  features?: string[];
  color?: string;
  price?: string;
}) => {
  const priceNumeric = getCatalogPrice(course);
  return {
    id: getCourseSlug(course),
    title: course.title || '',
    description: course.description || '',
    price: course.price || `₹${priceNumeric}`,
    priceNumeric,
    originalPrice: Number(course.originalPrice ?? priceNumeric),
    validityMonths: Number(course.validityMonths ?? 6),
    category: course.category || 'Govt',
    features: course.features || [],
    color: course.color
  };
};

/**
 * Where an owner's "Go to course" leads. The All Courses Access pass has no
 * page of its own (its catalog link is the sales page), so its owners go to
 * My Courses, which lists every course the pass opens.
 */
export const MY_COURSES_PATH = '/user/dashboard?view=my-courses';
export const getOwnedCourseRoute = (courseId: string): string =>
  courseId === ALL_ACCESS_COURSE_ID ? MY_COURSES_PATH : getCourseRoute(courseId);

/**
 * "Go to dashboard" by who is signed in: admins to the admin panel, buyers
 * to My Courses, other students to their dashboard; null when signed out
 * (show "Sign in" instead).
 */
export const dashboardPathFor = (role: string | null | undefined, signedIn: boolean, ownsACourse: boolean): string | null => {
  if (!signedIn) return null;
  if (role === 'super_admin' || role === 'sub_admin') return '/admin/dashboard';
  return ownsACourse ? MY_COURSES_PATH : '/user/dashboard';
};

/**
 * End date of a purchase made now, as the server grants it: an early
 * renewal adds the period after the current end date (userController).
 */
export const accessEndAfterPurchase = (months: number, currentExpiry?: string | null, from: Date = new Date()): Date => {
  const current = currentExpiry ? new Date(currentExpiry).getTime() : NaN;
  const base = Number.isFinite(current) && current > from.getTime() ? new Date(current) : new Date(from.getTime());
  base.setMonth(base.getMonth() + (Number(months) > 0 ? Number(months) : 12));
  return base;
};

export const formatLongDate = (value: string | number | Date): string =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/** A readable name for a course id with no catalog row ("ssc-cgl" -> "SSC CGL Course"). */
export const readableCourseTitle = (courseId: string): string => {
  const words = String(courseId || '').split(/[-_\s]+/).filter(Boolean);
  if (!words.length) return 'Course';
  const name = words
    .map((w) => (w.length <= 4 && /^[a-z]+$/i.test(w) && !/^(of|and|the|test|exam|high|court|clerk)$/i.test(w)
      ? w.toUpperCase()
      : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
  return /course$/i.test(name) ? name : `${name} Course`;
};

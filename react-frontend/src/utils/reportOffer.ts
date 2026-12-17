// The course suggested under a finished test on the evaluation sheet, priced
// from the live catalog with the best active coupon (e.g. the Diwali offer).
import { courseService, Coupon } from '../services/courseService';
import { courseForTestPath } from './examCourseMap';
import { COMPLETE_COURSE_ID, getCatalogPrice } from './coursePlans';
import { coursePassageSummary } from './coursePassages';
import type { ForensicReport } from '../typing/alignmentTypes';

export interface ReportOffer {
  courseId: string;
  title: string;
  price: number;
  /** Price after the coupon; equals `price` when no coupon applies. */
  finalPrice: number;
  coupon: { code: string; title: string; label: string; validTo: string } | null;
}

/** Pages that are already part of a course (or the course store) get no card. */
export const isCoursePath = (pathname: string): boolean =>
  /^\/(courses|typing-course|admin|user)(\/|$)/.test(pathname);

/** The exam's own course on a free exam test, else the Complete Typing Course. */
export const offerCourseFor = (pathname: string): string =>
  courseForTestPath(pathname) || COMPLETE_COURSE_ID;

/** Copy follows the scored verdict, never speed alone or a guessed official cut-off. */
export const reportRecommendation = ({ courseId, testName, summary, unmetCriteria }: {
  courseId: string;
  testName: string;
  summary: ForensicReport['summary'];
  unmetCriteria: string[];
}): { text: string; resultText: string; ctaLabel: string } => {
  const progress = summary.isQualified
    ? 'Practice target met. Keep that consistency on unfamiliar passages.'
    : `Practice target not met yet${unmetCriteria.length ? `: ${unmetCriteria.join(', ')}` : ''}. Review this report before your next attempt.`;
  const passages = coursePassageSummary(courseId);
  let practice: string;
  let ctaLabel = 'View Course & Passages';
  if (courseId === 'ssc-cgl') {
    practice = `SSC CGL DEST uses about 2,000 key depressions in 15 minutes. Build a daily routine with ${passages}, including practice with punctuation and numbers.`;
    ctaLabel = 'Explore SSC CGL Course';
  } else if (courseId === 'ssc-chsl') {
    practice = `SSC CHSL LDC/JSA uses a 10-minute test: 35 WPM English or 30 WPM Hindi (Mangal). Prepare in your chosen language with ${passages}. DEO has a separate skill-test pattern.`;
    ctaLabel = 'Explore SSC CHSL Course';
  } else if (courseId === 'district-court') {
    practice = 'Practise legal passages in English or Hindi with ' + passages + '. Choose the language and target in your court notice.';
    ctaLabel = 'View District Court Practice';
  } else if (courseId === 'mp-cpct') {
    practice = 'Build consistency with ' + passages + '. Compare net speed on separate 15-minute English and Hindi attempts.';
    ctaLabel = 'View MP CPCT Practice';
  } else if (courseId === 'wbpsc-clerkship') {
    practice = 'Practise English typing with ' + passages + '. Check whether you can hold 20 WPM on fresh text while reducing errors.';
    ctaLabel = 'View WBPSC Clerkship Practice';
  } else if (courseId === COMPLETE_COURSE_ID) {
    practice = 'Build a daily routine through 66 guided levels in English, Hindi Remington and Hindi Inscript, from the home row to the certificate test.';
  } else {
    practice = `Continue your ${testName} preparation with ${passages}, with speed, accuracy and mistake reports on each attempt.`;
  }
  return {
    text: `${progress} ${practice}`,
    resultText: `This attempt: ${summary.netWpm} WPM net · ${summary.characterAccuracy}% character accuracy.`,
    ctaLabel,
  };
};

// Same rounding as the server's order (courseController create-order).
export const couponDiscount = (price: number, coupon: Pick<Coupon, 'discountType' | 'discountValue'>): number => {
  const value = Number(coupon.discountValue) || 0;
  if (value <= 0 || price <= 0) return 0;
  const off = coupon.discountType === 'percentage' ? Math.round((price * value) / 100) : value;
  return Math.min(price, off);
};

let catalogPromise: Promise<any[]> | null = null;
const loadCatalog = () => {
  if (!catalogPromise) {
    catalogPromise = courseService.getAllCourses().catch(() => {
      catalogPromise = null;
      return [];
    });
  }
  return catalogPromise;
};

export const loadReportOffer = async (courseId: string, now: number = Date.now()): Promise<ReportOffer | null> => {
  const [catalog, coupons] = await Promise.all([
    loadCatalog(),
    courseService.getActiveCoupons(courseId).catch(() => [] as Coupon[]),
  ]);
  const course = (catalog || []).find((c: any) => (c.courseId || c.id) === courseId && c.isActive !== false);
  if (!course) return null;
  const price = getCatalogPrice(course);
  if (!(price > 0)) return null;

  let best: Coupon | null = null;
  let bestOff = 0;
  (Array.isArray(coupons) ? coupons : []).forEach((c) => {
    if (!c || !c.code || !(Date.parse(c.validTo) >= now)) return;
    const off = couponDiscount(price, c);
    if (off > bestOff) { best = c; bestOff = off; }
  });
  const chosen = best as Coupon | null;

  return {
    courseId,
    title: String(course.title || course.name || 'Typing Course'),
    price,
    finalPrice: price - bestOff,
    coupon: chosen
      ? {
        code: chosen.code,
        title: chosen.title || 'Offer',
        label: chosen.discountType === 'percentage' ? `${chosen.discountValue}% off` : `₹${chosen.discountValue} off`,
        validTo: chosen.validTo,
      }
      : null,
  };
};

/** "15 Nov" */
export const shortDate = (value: string): string =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

/** Test hook: forget the cached catalog. */
export const resetReportOfferCache = () => { catalogPromise = null; };

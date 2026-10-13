// The course suggested under a finished test on the evaluation sheet, priced
// from the live catalog with the best active coupon (e.g. the Diwali offer).
import { courseService, Coupon } from '../services/courseService';
import { courseForTestPath } from './examCourseMap';
import { COMPLETE_COURSE_ID, getCatalogPrice } from './coursePlans';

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
    if (!c || !c.code || new Date(c.validTo).getTime() <= now) return;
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
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/** Test hook: forget the cached catalog. */
export const resetReportOfferCache = () => { catalogPromise = null; };

import { api } from '../utils/api';
import { getAccessToken } from '../utils/authToken';
import { readPublicBootstrap } from '../utils/publicPageBootstrap';
import { todayInIndia } from '../utils/courseCouponDates';

export interface Course {
  _id: string;
  courseId: string;
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  validityMonths: number;
  category: string;
  color: string;
  features: string[];
  featured: boolean;
  isActive: boolean;
  icon?: string;
}

export interface Coupon {
  _id: string;
  code: string;
  /** Offer name shown to visitors, e.g. "Diwali Offer". */
  title?: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  validFrom: string;
  validTo: string;
  isActive: boolean;
  appliesTo: string[];
  maxUses: number;
  usedCount: number;
}

export type CoursePurchaseStatus = 'live' | 'expired' | 'legacy';

export interface CoursePurchaseRow {
  userId: string;
  name: string;
  email: string;
  mobile: string;
  courseMongoId: string;
  courseId: string;
  courseTitle: string;
  purchasedAt: string | null;
  expiresAt: string | null;
  amountPaid: number;
  razorpayPaymentId: string;
  status: CoursePurchaseStatus;
  grantNote: string | null;
  grantedByEmail: string | null;
  grantedAt: string | null;
}

export interface CoursePurchaseList {
  success: boolean;
  purchases: CoursePurchaseRow[];
  total: number;
  page: number;
  limit: number;
}

export interface GrantCourseAccessPayload {
  identifier: string;
  courseId: string;
  validityMonths?: number;
  razorpayPaymentId?: string;
  grantNote?: string;
}

export interface GrantCourseAccessResult {
  success: boolean;
  action: 'create' | 'extend' | 'already-live' | 'already-legacy' | 'already-lifetime';
  expiresAt: string | null;
  message: string;
}

const getAuthHeader = () => {
  const token = getAccessToken();
  return token ? { headers: { 'Authorization': `Bearer ${token}` } } : {};
};

// Share the anonymous catalogue across header, plans and course cards. Prices
// at purchase still come from the authenticated, server-validated order API.
const CATALOG_TTL = 60_000;
let catalog: { at: number; courses: Course[] } | null = null;
let catalogRequest: Promise<Course[]> | null = null;
let catalogVersion = 0;
let allowBootstrap = true;
const clearCatalog = <T,>(result: T): T => {
  catalog = null;
  catalogRequest = null;
  catalogVersion++;
  allowBootstrap = false;
  return result;
};

export const courseService = {
  // Public APIs
  getAllCourses: async (): Promise<Course[]> => {
    if (catalog && Date.now() - catalog.at < CATALOG_TTL) return catalog.courses;
    const initial = readPublicBootstrap('th-course-bootstrap');
    if (allowBootstrap && !catalog && Array.isArray(initial?.courses) && initial.courses.length && Date.now() - initial.generatedAt < CATALOG_TTL) {
      catalog = { at: initial.generatedAt, courses: initial.courses };
      return catalog.courses;
    }
    if (!catalogRequest) {
      const version = catalogVersion;
      const request: Promise<Course[]> = api.get('/api/courses').then((data: any) => {
        const courses = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : [];
        if (version === catalogVersion) catalog = { at: Date.now(), courses };
        return courses;
      }).finally(() => { if (catalogRequest === request) catalogRequest = null; });
      catalogRequest = request;
    }
    return catalogRequest;
  },

  getActiveCoupons: async (courseId?: string): Promise<Coupon[]> => {
    const initial = readPublicBootstrap('th-course-bootstrap');
    if (allowBootstrap && Array.isArray(initial?.coupons) && Date.now() - initial.generatedAt < CATALOG_TTL
      && todayInIndia(initial.generatedAt) === todayInIndia()) {
      return initial.coupons.filter((coupon: Coupon) => Date.parse(coupon.validTo) >= Date.now()
        && (!courseId || (coupon.appliesTo || ['all']).some(id => id === 'all' || id === courseId)));
    }
    const url = courseId ? `/api/courses/coupons/active?courseId=${courseId}` : '/api/courses/coupons/active';
    return api.get(url);
  },

  validateCoupon: async (courseId: string, code: string) => {
    return api.post('/api/courses/coupons/validate', { courseId, code }, getAuthHeader());
  },

  // Admin APIs
  getAdminCourses: async (): Promise<Course[]> => {
    return api.get(`/api/courses/admin/all?t=${Date.now()}`, getAuthHeader());
  },

  createCourse: async (courseData: Partial<Course>): Promise<Course> => {
    return api.post('/api/courses', courseData, getAuthHeader()).then(clearCatalog);
  },

  updateCourse: async (id: string, courseData: Partial<Course>): Promise<Course> => {
    return api.put(`/api/courses/${id}`, courseData, getAuthHeader()).then(clearCatalog);
  },

  deleteCourse: async (id: string): Promise<any> => {
    return api.delete(`/api/courses/${id}`, getAuthHeader()).then(clearCatalog);
  },

  getAllCoupons: async (): Promise<Coupon[]> => {
    return api.get('/api/courses/coupons', getAuthHeader());
  },

  createCoupon: async (couponData: Partial<Coupon>): Promise<Coupon> => {
    return api.post('/api/courses/coupons', couponData, getAuthHeader()).then(clearCatalog);
  },

  deleteCoupon: async (id: string): Promise<any> => {
    return api.delete(`/api/courses/coupons/${id}`, getAuthHeader()).then(clearCatalog);
  },

  getAdminPurchases: async (params: { q?: string; courseId?: string; page?: number; limit?: number } = {}): Promise<CoursePurchaseList> => {
    const query = new URLSearchParams();
    if (params.q) query.set('q', params.q);
    if (params.courseId) query.set('courseId', params.courseId);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return api.get(`/api/courses/admin/purchases${qs ? `?${qs}` : ''}`, getAuthHeader());
  },

  grantCourseAccess: async (payload: GrantCourseAccessPayload): Promise<GrantCourseAccessResult> => {
    return api.post('/api/courses/admin/grant', payload, getAuthHeader());
  }
};

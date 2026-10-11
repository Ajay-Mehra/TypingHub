import { api } from '../utils/api';
import { getAccessToken } from '../utils/authToken';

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

export const courseService = {
  // Public APIs
  getAllCourses: async (): Promise<Course[]> => {
    const data = await api.get(`/api/courses?t=${Date.now()}`);
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  },

  getActiveCoupons: async (courseId?: string): Promise<Coupon[]> => {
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
    return api.post('/api/courses', courseData, getAuthHeader());
  },

  updateCourse: async (id: string, courseData: Partial<Course>): Promise<Course> => {
    return api.put(`/api/courses/${id}`, courseData, getAuthHeader());
  },

  deleteCourse: async (id: string): Promise<any> => {
    return api.delete(`/api/courses/${id}`, getAuthHeader());
  },

  getAllCoupons: async (): Promise<Coupon[]> => {
    return api.get('/api/courses/coupons', getAuthHeader());
  },

  createCoupon: async (couponData: Partial<Coupon>): Promise<Coupon> => {
    return api.post('/api/courses/coupons', couponData, getAuthHeader());
  },

  deleteCoupon: async (id: string): Promise<any> => {
    return api.delete(`/api/courses/coupons/${id}`, getAuthHeader());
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

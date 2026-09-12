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
  discountType: 'percentage' | 'flat';
  discountValue: number;
  validFrom: string;
  validTo: string;
  isActive: boolean;
  appliesTo: string[];
  maxUses: number;
  usedCount: number;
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
  }
};

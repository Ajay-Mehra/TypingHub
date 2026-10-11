import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { getAccessToken } from '../utils/authToken';
import { getCourseRefToken } from '../utils/courseReferral';
import { API_CONFIG } from '../config/api';
import { courseService } from '../services/courseService';
import { ALL_ACCESS_COURSE_ID } from '../utils/coursePlans';
import { COMPLETE_COURSE_ID, TRACK_LEVEL_COUNTS } from '../utils/courseProgressSync';
import { PROGRESS_CHANGED_EVENT, readProgressV2 } from '../course/progressStore';

/**
 * Complete Typing Course progress for "My Courses": English levels completed
 * out of 30, from the course progress this browser holds (synced with the
 * server for a signed-in learner). Other courses keep their own value.
 */
const completeCourseProgressPercent = (): number => {
  try {
    const levels = TRACK_LEVEL_COUNTS.english;
    const done = (readProgressV2().tracks.english?.completedLevels || []).filter((n) => Number.isInteger(n) && n >= 1 && n <= levels);
    return Math.round((new Set(done).size / levels) * 100);
  } catch {
    return 0;
  }
};

interface Course {
  id: string;
  title: string;
  description: string;
  price: string;
  category: string;
  color: string;
  icon: any;
  validityMonths?: number;
  originalPrice?: number;
  priceNumeric?: number;
  discountedPrice?: number;
}

interface PurchasedCourse extends Course {
  purchaseDate: string;
  enrolledDate: string;
  transactionId: string;
  progress: number;
  validityMonths: number;
  expiryDate: string | null;
}

interface CourseContextType {
  purchasedCourses: PurchasedCourse[];
  /** False while the signed-in user's purchases are still being fetched. */
  purchasesLoaded: boolean;
  isCoursePurchased: (courseId: string) => boolean;
  isCourseExpired: (courseId: string) => boolean;
  purchaseCourse: (
    course: Course, 
    paymentDetails?: { 
      razorpayPaymentId: string; 
      razorpayOrderId: string; 
      razorpaySignature: string; 
      couponCode?: string;
    }
  ) => Promise<boolean>;
  getCourseProgress: (courseId: string) => number;
  updateCourseProgress: (courseId: string, progress: number) => void;
  getPurchasedCourse: (courseId: string) => PurchasedCourse | null;
}

const CourseContext = createContext<CourseContextType | undefined>(undefined);

export const CourseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [storedCourses, setPurchasedCourses] = useState<PurchasedCourse[]>([]);
  const [purchasesLoaded, setPurchasesLoaded] = useState(false);
  const [completeCoursePercent, setCompleteCoursePercent] = useState<number>(completeCourseProgressPercent);

  // Re-read when a level is recorded or a server sync changes the progress.
  useEffect(() => {
    const refresh = () => setCompleteCoursePercent(completeCourseProgressPercent());
    refresh();
    window.addEventListener(PROGRESS_CHANGED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(PROGRESS_CHANGED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, [user]);

  const purchasedCourses = useMemo(
    () => storedCourses.map((course) => (course.id === COMPLETE_COURSE_ID
      ? { ...course, progress: Math.max(course.progress || 0, completeCoursePercent) }
      : course)),
    [storedCourses, completeCoursePercent]
  );

  // Load purchased courses from database on mount or user change
  useEffect(() => {
    const fetchUserPurchased = async () => {
      const isSuperAdmin = user?.role === 'super_admin';
      
      // If user is super_admin, grant full access to ALL courses for free
      if (isSuperAdmin) {
        try {
          const allDbCourses = await courseService.getAllCourses();
          const allFreeCourses: PurchasedCourse[] = allDbCourses.map((refCourse: any) => ({
            id: refCourse.courseId,
            title: refCourse.title || refCourse.courseId,
            description: refCourse.description || '',
            price: 'Free (Super Admin)',
            category: refCourse.category || 'Complete',
            color: refCourse.color || '#1976d2',
            icon: refCourse.icon || null,
            purchaseDate: new Date().toISOString(),
            enrolledDate: new Date().toISOString(),
            transactionId: `SUPER-ADMIN-PASS-${refCourse.courseId}`,
            progress: 0,
            validityMonths: 1200,
            expiryDate: new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000).toISOString()
          }));
          setPurchasedCourses(allFreeCourses);
        } catch (e) {
          console.error('Error granting super admin courses:', e);
        }
        return;
      }

      const userId = user?.id || user?._id;
      const isSubAdmin = user?.role === 'sub_admin';
      if (!userId || isSubAdmin) {
        setPurchasedCourses([]);
        return;
      }
      try {
        const token = getAccessToken();
        const response = await fetch(`${API_CONFIG.BASE_URL}/users/${userId}/purchased-courses`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const list = await response.json(); // list of courseId string/objects
          const allDbCourses = await courseService.getAllCourses();
          
          const mapped: PurchasedCourse[] = list.map((item: any) => {
            const courseId = typeof item === 'string' ? item : (item.courseId || item);
            const refCourse = allDbCourses.find(c => c.courseId === courseId);
            const title = refCourse ? refCourse.title : courseId;
            const validityMonths = refCourse ? refCourse.validityMonths : 6;
            const purchasedAt = typeof item === 'object' && item?.purchasedAt ? item.purchasedAt : null;
            const storedExpiry = typeof item === 'object' && item?.expiresAt ? item.expiresAt : null;

            return {
              id: courseId,
              title: title,
              description: refCourse?.description || '',
              price: `₹${refCourse?.discountedPrice || 79}`,
              priceNumeric: refCourse?.discountedPrice,
              originalPrice: refCourse?.originalPrice,
              category: refCourse?.category || 'Complete',
              color: refCourse?.color || '#1976d2',
              icon: refCourse?.icon || null,
              purchaseDate: purchasedAt || '',
              enrolledDate: purchasedAt || '',
              transactionId: `DB-${courseId}`,
              progress: 0,
              validityMonths: validityMonths,
              expiryDate: storedExpiry
            };
          });
          setPurchasedCourses(mapped);
        }
      } catch (err) {
        console.error('Error fetching purchased courses from DB:', err);
      }
    };
    setPurchasesLoaded(false);
    let cancelled = false;
    fetchUserPurchased().finally(() => { if (!cancelled) setPurchasesLoaded(true); });
    return () => { cancelled = true; };
  }, [user]);

  const isEntitlementLive = (course: PurchasedCourse | undefined): boolean => {
    if (!course) return false;
    if (!course.expiryDate) return true;
    return new Date(course.expiryDate).getTime() >= Date.now();
  };

  const isCoursePurchased = (courseId: string): boolean => {
    if (user?.role === 'super_admin') return true;
    const direct = purchasedCourses.find(course => course.id === courseId);
    if (isEntitlementLive(direct)) return true;
    if (courseId === ALL_ACCESS_COURSE_ID) return false;
    const bundle = purchasedCourses.find(course => course.id === ALL_ACCESS_COURSE_ID);
    return isEntitlementLive(bundle);
  };

  const isCourseExpired = (courseId: string): boolean => {
    if (user?.role === 'super_admin') return false;
    if (isCoursePurchased(courseId)) return false;
    const course = purchasedCourses.find(c => c.id === courseId);
    if (!course || !course.expiryDate) return false;
    return new Date(course.expiryDate).getTime() < Date.now();
  };

  const purchaseCourse = async (
    course: Course, 
    paymentDetails?: { 
      razorpayPaymentId: string; 
      razorpayOrderId: string; 
      razorpaySignature: string; 
      couponCode?: string;
    }
  ): Promise<boolean> => {
    const userId = user?.id || user?._id;
    if (!userId) return false;
    try {
      const token = getAccessToken();
      const ref = getCourseRefToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}/users/${userId}/purchase`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-Course-Ref': ref
        },
        body: JSON.stringify({
          courseId: course.id,
          ...paymentDetails,
          attributionToken: ref
        })
      });
      if (response.ok) {
        const body = await response.json().catch(() => ({}));
        const currentDate = new Date();
        const validityMonths = course.validityMonths || 6;
        const fallbackExpiry = new Date(currentDate);
        fallbackExpiry.setMonth(fallbackExpiry.getMonth() + validityMonths);
        const expiryDate = body.expiresAt || fallbackExpiry.toISOString();

        const purchased: PurchasedCourse = {
          ...course,
          purchaseDate: currentDate.toISOString(),
          enrolledDate: currentDate.toISOString(),
          transactionId: `TXN${Date.now()}`,
          progress: 0,
          validityMonths: validityMonths,
          expiryDate
        };
        setPurchasedCourses(prev => [...prev.filter(c => c.id !== course.id), purchased]);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error purchasing course:', err);
      return false;
    }
  };

  const getCourseProgress = (courseId: string): number => {
    const course = purchasedCourses.find(c => c.id === courseId);
    return course?.progress || 0;
  };

  const updateCourseProgress = (courseId: string, progress: number) => {
    setPurchasedCourses(prev => 
      prev.map(course => 
        course.id === courseId 
          ? { ...course, progress: Math.min(100, Math.max(0, progress)) }
          : course
      )
    );
  };

  const getPurchasedCourse = (courseId: string): PurchasedCourse | null => {
    return purchasedCourses.find(course => course.id === courseId) || null;
  };

  return (
    <CourseContext.Provider
      value={{
        purchasedCourses,
        purchasesLoaded,
        isCoursePurchased,
        isCourseExpired,
        purchaseCourse,
        getCourseProgress,
        updateCourseProgress,
        getPurchasedCourse
      }}
    >
      {children}
    </CourseContext.Provider>
  );
};

export const useCourse = () => {
  const context = useContext(CourseContext);
  if (context === undefined) {
    throw new Error('useCourse must be used within a CourseProvider');
  }
  return context;
};

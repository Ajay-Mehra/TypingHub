import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getAccessToken } from '../utils/authToken';
import { API_CONFIG } from '../config/api';
import { courseService } from '../services/courseService';

interface Course {
  id: string;
  title: string;
  description: string;
  price: string;
  category: string;
  color: string;
  icon: any;
  validityMonths?: number;
}

interface PurchasedCourse extends Course {
  purchaseDate: string;
  enrolledDate: string;
  transactionId: string;
  progress: number;
  validityMonths: number;
  expiryDate: string;
}

interface CourseContextType {
  purchasedCourses: PurchasedCourse[];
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
  const [purchasedCourses, setPurchasedCourses] = useState<PurchasedCourse[]>([]);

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
            
            return {
              id: courseId,
              title: title,
              description: refCourse?.description || '',
              price: `₹${refCourse?.discountedPrice || 79}`,
              category: refCourse?.category || 'Complete',
              color: refCourse?.color || '#1976d2',
              icon: refCourse?.icon || null,
              purchaseDate: new Date().toISOString(),
              enrolledDate: new Date().toISOString(),
              transactionId: `DB-${courseId}`,
              progress: 0,
              validityMonths: validityMonths,
              expiryDate: new Date(Date.now() + validityMonths * 30 * 24 * 60 * 60 * 1000).toISOString()
            };
          });
          setPurchasedCourses(mapped);
        }
      } catch (err) {
        console.error('Error fetching purchased courses from DB:', err);
      }
    };
    fetchUserPurchased();
  }, [user]);

  const isCoursePurchased = (courseId: string): boolean => {
    if (user?.role === 'super_admin') return true;
    return purchasedCourses.some(course => course.id === courseId);
  };

  const isCourseExpired = (courseId: string): boolean => {
    if (user?.role === 'super_admin') return false;
    const course = purchasedCourses.find(c => c.id === courseId);
    if (!course || !course.expiryDate) return false;
    
    const expiryDate = new Date(course.expiryDate);
    const today = new Date();
    return expiryDate < today;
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
      const response = await fetch(`${API_CONFIG.BASE_URL}/users/${userId}/purchase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          courseId: course.id,
          ...paymentDetails
        })
      });
      if (response.ok) {
        const currentDate = new Date();
        const validityMonths = course.validityMonths || 6;
        const expiryDate = new Date(currentDate);
        expiryDate.setMonth(expiryDate.getMonth() + validityMonths);
        
        const purchased: PurchasedCourse = {
          ...course,
          purchaseDate: currentDate.toISOString(),
          enrolledDate: currentDate.toISOString(),
          transactionId: `TXN${Date.now()}`,
          progress: 0,
          validityMonths: validityMonths,
          expiryDate: expiryDate.toISOString()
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

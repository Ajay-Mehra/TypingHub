import React, { createContext, useContext, useState, useEffect } from 'react';

interface Course {
  id: string;
  title: string;
  description: string;
  price: string;
  category: string;
  color: string;
  icon: any;
}

interface PurchasedCourse extends Course {
  purchaseDate: string;
  enrolledDate: string;
  transactionId: string;
  progress: number;
  validityMonths: number; // Added validity in months
  expiryDate: string; // Added expiry date
}

interface CourseContextType {
  purchasedCourses: PurchasedCourse[];
  isCoursePurchased: (courseId: string) => boolean;
  isCourseExpired: (courseId: string) => boolean;
  purchaseCourse: (course: Course) => Promise<boolean>;
  getCourseProgress: (courseId: string) => number;
  updateCourseProgress: (courseId: string, progress: number) => void;
  getPurchasedCourse: (courseId: string) => PurchasedCourse | null;
}

const CourseContext = createContext<CourseContextType | undefined>(undefined);

export const CourseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [purchasedCourses, setPurchasedCourses] = useState<PurchasedCourse[]>([]);

  // Load purchased courses from localStorage on mount
  useEffect(() => {
    const storedCourses = localStorage.getItem('purchasedCourses');
    if (storedCourses) {
      try {
        const courses = JSON.parse(storedCourses);
        
        // Filter out All Access Pass courses
        const filteredCourses = courses.filter((course: any) => 
          course.id !== 'all-access-pass'
        );
        
        // Migration: Add validity to existing courses that don't have it
        const migratedCourses = filteredCourses.map((course: any) => {
          if (!course.expiryDate || !course.validityMonths) {
            const purchaseDate = new Date(course.purchaseDate || course.enrolledDate);
            const validityMonths = 6; // Default 6 months
            const expiryDate = new Date(purchaseDate);
            expiryDate.setMonth(expiryDate.getMonth() + validityMonths);
            
            return {
              ...course,
              validityMonths: validityMonths,
              expiryDate: expiryDate.toISOString()
            };
          }
          return course;
        });
        
        setPurchasedCourses(migratedCourses);
        
        // Save migrated/filtered data back to localStorage
        if (JSON.stringify(courses) !== JSON.stringify(migratedCourses)) {
          localStorage.setItem('purchasedCourses', JSON.stringify(migratedCourses));
        }
      } catch (error) {
        console.error('Error loading purchased courses:', error);
      }
    }
  }, []);

  // Save purchased courses to localStorage whenever they change
  useEffect(() => {
    console.log('purchasedCourses changed:', purchasedCourses);
    if (purchasedCourses.length > 0) {
      localStorage.setItem('purchasedCourses', JSON.stringify(purchasedCourses));
      console.log('Saved to localStorage:', purchasedCourses);
    }
  }, [purchasedCourses]);

  const isCoursePurchased = (courseId: string): boolean => {
    return purchasedCourses.some(course => course.id === courseId);
  };

  const isCourseExpired = (courseId: string): boolean => {
    const course = purchasedCourses.find(c => c.id === courseId);
    if (!course || !course.expiryDate) return false;
    
    const expiryDate = new Date(course.expiryDate);
    const today = new Date();
    return expiryDate < today;
  };

  const purchaseCourse = async (course: Course): Promise<boolean> => {
    console.log('purchaseCourse called with:', course);
    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      const currentDate = new Date();
      const validityMonths = 6; // Default 6 months validity
      const expiryDate = new Date(currentDate);
      expiryDate.setMonth(expiryDate.getMonth() + validityMonths);

      const purchasedCourse: PurchasedCourse = {
        ...course,
        purchaseDate: currentDate.toISOString(),
        enrolledDate: currentDate.toISOString(),
        transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        progress: 0,
        validityMonths: validityMonths,
        expiryDate: expiryDate.toISOString()
      };
      
      console.log('Adding course to purchasedCourses:', purchasedCourse);
      setPurchasedCourses(prev => {
        console.log('Previous courses:', prev);
        const newCourses = [...prev, purchasedCourse];
        console.log('New courses:', newCourses);
        return newCourses;
      });
      
      console.log('Course purchase completed successfully');
      return true;
    } catch (error) {
      console.error('Error purchasing course:', error);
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

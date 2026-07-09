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
}

interface CourseContextType {
  purchasedCourses: PurchasedCourse[];
  isCoursePurchased: (courseId: string) => boolean;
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
        setPurchasedCourses(JSON.parse(storedCourses));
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

  const purchaseCourse = async (course: Course): Promise<boolean> => {
    console.log('purchaseCourse called with:', course);
    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      const currentDate = new Date().toISOString();
      const purchasedCourse: PurchasedCourse = {
        ...course,
        purchaseDate: currentDate,
        enrolledDate: currentDate,
        transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        progress: 0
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

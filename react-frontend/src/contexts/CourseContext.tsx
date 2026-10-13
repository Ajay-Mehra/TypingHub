import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getAccessToken } from '../utils/authToken';
import { getCourseRefToken } from '../utils/courseReferral';
import { API_CONFIG } from '../config/api';
import { courseService } from '../services/courseService';
import { ALL_ACCESS_COURSE_ID, readableCourseTitle } from '../utils/coursePlans';
import { COMPLETE_COURSE_ID, TRACK_LEVEL_COUNTS } from '../utils/courseProgressSync';
import { PROGRESS_CHANGED_EVENT, readProgressV2 } from '../course/progressStore';
import PurchaseNotice, { PurchaseNoticeData } from '../components/common/PurchaseNotice';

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

export interface PurchasedCourse extends Course {
  purchaseDate: string;
  enrolledDate: string;
  transactionId: string;
  progress: number;
  validityMonths: number;
  expiryDate: string | null;
  /** Amount paid for the latest purchase or renewal (rupees), when known. */
  amountPaid?: number;
}

/**
 * Where a course's access stands for this user:
 *  - status 'admin': a super admin (everything open);
 *  - 'live': open through `source` ('direct' purchase or the 'pass');
 *  - 'expired': the entitlement that would open it ended (`source` says which
 *    one to renew: its own purchase, or the All Courses Access pass);
 *  - 'none': never bought.
 */
export interface CourseAccess {
  status: 'admin' | 'live' | 'expired' | 'none';
  source: 'direct' | 'pass' | 'admin' | null;
  expiryDate: string | null;
  enrolledDate: string | null;
}

export type PurchaseOutcome =
  | { ok: true; expiresAt: string | null }
  | { ok: false; message: string; pending?: boolean; status?: number };

interface CourseContextType {
  purchasedCourses: PurchasedCourse[];
  /**
   * False while the signed-in user's purchases are still being fetched (and
   * while the session itself is being restored). Signed out = loaded.
   */
  purchasesLoaded: boolean;
  isCoursePurchased: (courseId: string) => boolean;
  isCourseExpired: (courseId: string) => boolean;
  getCourseAccess: (courseId: string) => CourseAccess;
  purchaseCourse: (
    course: Course,
    paymentDetails?: {
      razorpayPaymentId: string;
      razorpayOrderId: string;
      razorpaySignature: string;
      couponCode?: string;
    }
  ) => Promise<PurchaseOutcome>;
  /** Re-reads the purchase list from the server; resolves the new list (null when it failed). */
  refreshPurchases: () => Promise<PurchasedCourse[] | null>;
  getCourseProgress: (courseId: string) => number;
  updateCourseProgress: (courseId: string, progress: number) => void;
  getPurchasedCourse: (courseId: string) => PurchasedCourse | null;
}

const CourseContext = createContext<CourseContextType | undefined>(undefined);

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isEntitlementLive = (course: PurchasedCourse | undefined | null): boolean => {
  if (!course) return false;
  if (!course.expiryDate) return true;
  return new Date(course.expiryDate).getTime() >= Date.now();
};

const expiryTime = (c: PurchasedCourse | null | undefined) => (c?.expiryDate ? new Date(c.expiryDate).getTime() : Infinity);

/** Server /purchased-courses rows (populated course docs) to PurchasedCourse. */
const mapPurchasedRows = (list: any[], allDbCourses: any[]): PurchasedCourse[] => list.map((item: any) => {
  const courseId = typeof item === 'string' ? item : (item.courseId || item);
  const refCourse = allDbCourses.find((c) => c.courseId === courseId);
  // Inactive courses are missing from the public catalog; the row itself is
  // the populated course document, so its title is still there.
  const row = typeof item === 'object' && item ? item : {};
  const title = refCourse?.title || row.title || readableCourseTitle(String(courseId));
  const validityMonths = Number(refCourse?.validityMonths ?? row.validityMonths ?? 6);
  const purchasedAt = row.purchasedAt || null;
  const storedExpiry = row.expiresAt || null;
  const price = refCourse?.discountedPrice ?? row.discountedPrice;
  return {
    id: String(courseId),
    title,
    description: refCourse?.description || row.description || '',
    price: price !== undefined ? `₹${price}` : '',
    priceNumeric: price,
    originalPrice: refCourse?.originalPrice ?? row.originalPrice,
    category: refCourse?.category || row.category || 'Complete',
    color: refCourse?.color || row.color || '#1976d2',
    icon: refCourse?.icon || null,
    purchaseDate: purchasedAt || '',
    enrolledDate: purchasedAt || '',
    transactionId: `DB-${courseId}`,
    progress: 0,
    validityMonths,
    expiryDate: storedExpiry,
    amountPaid: typeof row.amountPaid === 'number' ? row.amountPaid : undefined
  };
});

export const CourseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading: authLoading } = useAuth();
  const [storedCourses, setPurchasedCourses] = useState<PurchasedCourse[]>([]);
  // Whose purchases `storedCourses` holds. purchasesLoaded is derived from it,
  // so it is false in the very render a new user appears (a stored boolean
  // was still true for one render after sign-in, and the "intended course"
  // effects opened checkout for a course the buyer already owned).
  const [loadedForKey, setLoadedForKey] = useState<string | null>(null);
  const listOwnerRef = useRef<string | null>(null);
  const [completeCoursePercent, setCompleteCoursePercent] = useState<number>(completeCourseProgressPercent);
  const [notice, setNotice] = useState<PurchaseNoticeData | null>(null);
  const closeNotice = useCallback(() => setNotice(null), []);

  const userId = user ? String(user.id || user._id || '') : '';
  const userKey = user ? `${user.role || 'user'}:${userId || user.email || ''}` : null;
  const purchasesLoaded = user ? loadedForKey === userKey : !authLoading;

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

  // Until this user's list has loaded, nobody's list is shown (the previous
  // user's, kept for one render after a switch, must not unlock anything).
  const listIsCurrent = loadedForKey === userKey;
  const purchasedCourses = useMemo(
    () => (listIsCurrent ? storedCourses : []).map((course) => (course.id === COMPLETE_COURSE_ID
      ? { ...course, progress: Math.max(course.progress || 0, completeCoursePercent) }
      : course)),
    [storedCourses, completeCoursePercent, listIsCurrent]
  );

  /**
   * The signed-in student's purchases from the server. A non-401 failure is
   * retried once; null means "could not load" (the caller keeps what it has).
   */
  const fetchStudentPurchases = useCallback(async (id: string): Promise<PurchasedCourse[] | null> => {
    const load = async (): Promise<Response | null> => {
      try {
        return await fetch(`${API_CONFIG.BASE_URL}/users/${id}/purchased-courses`, {
          headers: { Authorization: `Bearer ${getAccessToken()}` }
        });
      } catch {
        return null;
      }
    };
    let response = await load();
    if (!response || (!response.ok && response.status !== 401 && response.status !== 403)) {
      await delay(800);
      response = await load();
    }
    if (!response) return null;
    if (response.status === 401 || response.status === 403) return [];
    if (!response.ok) return null;
    const list = await response.json().catch(() => null);
    if (!Array.isArray(list)) return null;
    const allDbCourses = await courseService.getAllCourses().catch(() => [] as any[]);
    return mapPurchasedRows(list, allDbCourses);
  }, []);

  // Load purchased courses from database on mount or user change
  useEffect(() => {
    let cancelled = false;
    const key = userKey;
    // A different person's list must never show for this one.
    if (listOwnerRef.current !== key) {
      listOwnerRef.current = key;
      setPurchasedCourses([]);
    }
    const settle = (list: PurchasedCourse[] | null) => {
      if (cancelled) return;
      if (list) setPurchasedCourses(list);
      setLoadedForKey(key);
    };

    const run = async () => {
      if (!user) return settle([]);
      // Super admins open every course for free.
      if (user.role === 'super_admin') {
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
          return settle(allFreeCourses);
        } catch (e) {
          console.error('Error granting super admin courses:', e);
          return settle(null);
        }
      }
      // Sub admins have no student purchases.
      if (!userId || user.role === 'sub_admin') return settle([]);
      try {
        return settle(await fetchStudentPurchases(userId));
      } catch (err) {
        console.error('Error fetching purchased courses from DB:', err);
        return settle(null);
      }
    };
    void run();
    return () => { cancelled = true; };
    // userKey identifies the user; `user` object identity changes on every check-auth.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userKey]);

  const refreshPurchases = useCallback(async (): Promise<PurchasedCourse[] | null> => {
    if (!user || !userId || user.role === 'super_admin' || user.role === 'sub_admin') return null;
    const list = await fetchStudentPurchases(userId);
    if (list && listOwnerRef.current === userKey) setPurchasedCourses(list);
    return list;
  }, [user, userId, userKey, fetchStudentPurchases]);

  const findCourse = (list: PurchasedCourse[], courseId: string) => list.find((course) => course.id === courseId) || null;

  const isCoursePurchased = (courseId: string): boolean => {
    if (user?.role === 'super_admin') return true;
    const direct = findCourse(purchasedCourses, courseId);
    if (isEntitlementLive(direct)) return true;
    if (courseId === ALL_ACCESS_COURSE_ID) return false;
    return isEntitlementLive(findCourse(purchasedCourses, ALL_ACCESS_COURSE_ID));
  };

  /**
   * The entitlement that gives this course: its own purchase, or the All
   * Courses Access pass when that lasts longer (or is the only one). A course
   * opened by the pass reports the pass's enrolment and expiry dates.
   */
  const getPurchasedCourse = (courseId: string): PurchasedCourse | null => {
    const direct = findCourse(purchasedCourses, courseId);
    if (courseId === ALL_ACCESS_COURSE_ID) return direct;
    const bundle = findCourse(purchasedCourses, ALL_ACCESS_COURSE_ID);
    if (!bundle || !isEntitlementLive(bundle)) return direct;
    if (direct && isEntitlementLive(direct) && expiryTime(direct) >= expiryTime(bundle)) return direct;
    return {
      ...(direct || bundle),
      id: courseId,
      title: direct?.title || courseId,
      enrolledDate: bundle.enrolledDate,
      purchaseDate: bundle.purchaseDate,
      expiryDate: bundle.expiryDate,
      validityMonths: bundle.validityMonths,
      progress: direct?.progress || (courseId === COMPLETE_COURSE_ID ? completeCoursePercent : 0),
    };
  };

  const getCourseAccess = (courseId: string): CourseAccess => {
    if (user?.role === 'super_admin') return { status: 'admin', source: 'admin', expiryDate: null, enrolledDate: null };
    const direct = findCourse(purchasedCourses, courseId);
    const bundle = courseId === ALL_ACCESS_COURSE_ID ? null : findCourse(purchasedCourses, ALL_ACCESS_COURSE_ID);
    const directLive = isEntitlementLive(direct);
    const bundleLive = isEntitlementLive(bundle);
    if (directLive || bundleLive) {
      const viaPass = bundleLive && (!directLive || expiryTime(bundle) > expiryTime(direct));
      const from = viaPass ? bundle! : direct!;
      return { status: 'live', source: viaPass ? 'pass' : 'direct', expiryDate: from.expiryDate, enrolledDate: from.enrolledDate || null };
    }
    // Nothing live: renew the course's own purchase when there is one, else
    // the pass that used to open it.
    if (direct && direct.expiryDate) return { status: 'expired', source: 'direct', expiryDate: direct.expiryDate, enrolledDate: direct.enrolledDate || null };
    if (bundle && bundle.expiryDate) return { status: 'expired', source: 'pass', expiryDate: bundle.expiryDate, enrolledDate: bundle.enrolledDate || null };
    return { status: 'none', source: null, expiryDate: null, enrolledDate: null };
  };

  const isCourseExpired = (courseId: string): boolean => getCourseAccess(courseId).status === 'expired';

  const purchaseCourse = async (
    course: Course,
    paymentDetails?: {
      razorpayPaymentId: string;
      razorpayOrderId: string;
      razorpaySignature: string;
      couponCode?: string;
    }
  ): Promise<PurchaseOutcome> => {
    const id = user?.id || user?._id;
    if (!id) return { ok: false, message: 'Please sign in to continue.' };
    if (user?.role === 'super_admin' || user?.role === 'sub_admin') {
      return { ok: false, message: 'Admin preview: courses are bought with student accounts only.' };
    }
    const paid = Boolean(paymentDetails?.razorpayPaymentId);
    const ref = getCourseRefToken();
    const send = () => fetch(`${API_CONFIG.BASE_URL}/users/${id}/purchase`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAccessToken()}`,
        'X-Course-Ref': ref
      },
      body: JSON.stringify({
        courseId: course.id,
        ...paymentDetails,
        attributionToken: ref
      })
    });

    // A paid purchase is idempotent on the server (one payment, one grant), so
    // a 5xx or a dropped connection is retried; a free one is sent once.
    const attempts = paid ? 3 : 1;
    let response: Response | null = null;
    for (let i = 0; i < attempts; i += 1) {
      try {
        response = await send();
      } catch {
        response = null;
      }
      if (response && response.status < 500) break;
      if (i < attempts - 1) await delay(1000 * (i + 1));
    }

    if (response && response.ok) {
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
        validityMonths,
        expiryDate
      };
      setPurchasedCourses(prev => [...prev.filter(c => c.id !== course.id), purchased]);
      setNotice({ kind: 'success', courseId: course.id, title: course.title, expiresAt: expiryDate });
      // The server copy has the saved dates and amount; merge it in quietly.
      void refreshPurchases();
      return { ok: true, expiresAt: body.expiresAt || null };
    }

    if (response && response.status < 500) {
      const body = await response.json().catch(() => ({}));
      return {
        ok: false,
        status: response.status,
        message: body.error || body.message || 'Could not activate the course. Please contact support if you were charged.'
      };
    }

    if (!paid) {
      return { ok: false, message: 'Could not reach the server. Please check your connection and try again.' };
    }

    // The payment went through but the confirmation did not. The Razorpay
    // webhook grants access on its own, so tell the buyer that and watch the
    // purchase list for it instead of showing a scary error.
    setNotice({ kind: 'pending', courseId: course.id, title: course.title, expiresAt: null });
    void (async () => {
      for (let i = 0; i < 5; i += 1) {
        await delay(5000);
        const list = await refreshPurchases();
        const row = list ? list.find((c) => c.id === course.id) : null;
        if (row && isEntitlementLive(row)) {
          setNotice({ kind: 'success', courseId: course.id, title: course.title, expiresAt: row.expiryDate });
          return;
        }
      }
    })();
    return { ok: false, pending: true, message: 'Payment received. Your access will appear shortly; you do not need to pay again.' };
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

  return (
    <CourseContext.Provider
      value={{
        purchasedCourses,
        purchasesLoaded,
        isCoursePurchased,
        isCourseExpired,
        getCourseAccess,
        purchaseCourse,
        refreshPurchases,
        getCourseProgress,
        updateCourseProgress,
        getPurchasedCourse
      }}
    >
      {children}
      {notice && <PurchaseNotice notice={notice} onClose={closeNotice} />}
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

/** Like useCourse, but undefined outside a CourseProvider (e.g. isolated tests). */
export const useOptionalCourse = () => useContext(CourseContext);

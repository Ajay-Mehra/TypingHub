import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser, faKey,
  faUserCircle, faHeadset, faFileAlt,
  faSearch, faGraduationCap, faHome,
  faTimes, faLock, faBookOpen, faShieldAlt,
  faRocket, faKeyboard,
  faBox, faTruck, faExternalLinkAlt, faCreditCard,
  faTrain, faGavel, faUniversity, faUserTie, faBriefcase, faHospital,
  faStar, faGlobe, faDesktop, faDatabase, faCode, faPercent,
  faTasks, faCalculator, faLightbulb, faBell, faHeart, faFlag, faAward
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faTelegram } from '@fortawesome/free-brands-svg-icons';
import './UserDashboard.css';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import { orderAPI } from '../../services/api';
import { getAccessToken, setAccessToken, getCsrfToken } from '../../utils/authToken';
import { CourseCheckoutModal } from '../Checkout/CourseCheckoutModal';
import UserAuthModal from '../Auth/UserAuthModal';
import { CourseCertificateModal } from '../Certificate/CourseCertificateModal';
import CourseCard, { Course } from '../CourseCard/CourseCard';
import { courseService } from '../../services/courseService';
import { fetchTypingResults, SavedTypingResult } from '../../services/typingResults';
import { trendRankForCourse } from '../../data/examPopularity';
import { safeExternalUrl, isSafeExternalUrl } from '../../utils/safeUrl';
import { API_CONFIG } from '../../config/api';
import { readJSON, readJSONArray } from '../../utils/safeStorage';
import { passedLevel30Result } from '../../typing/courseCompletion';
import { syncCourseProgress } from '../../utils/courseProgressSync';
import SectionHead from '../common/SectionHead';
import CourseStoreHeader from '../common/CourseStoreHeader';
import {
  usePlanPricing, WhyChooseSection, PricingSection, PlanComparisonSection,
  CourseFaqSection, CommunitySection
} from '../common/CoursePlanSections';
import '../../styles/th-system.css';
import '../../pages/TypingCourseLanding.css';
import {
  ALL_ACCESS_COURSE_ID,
  COMPLETE_COURSE_ID,
  MY_COURSES_PATH,
  formatLongDate,
  getCourseRoute,
  getOwnedCourseRoute
} from '../../utils/coursePlans';

type DashboardView = 'home' | 'my-courses' | 'my-reports' | 'my-orders';

/** ?view=my-courses, ?view=my-reports, ?view=results or router state. */
const viewFromLocation = (search: string, state: unknown): DashboardView | null => {
  let view: string | null = null;
  try {
    view = new URLSearchParams(search).get('view');
  } catch {
    view = null;
  }
  if (!view && state && typeof state === 'object') view = String((state as { view?: unknown }).view || '');
  if (view === 'my-reports' || view === 'results' || view === 'saved-results') return 'my-reports';
  return view === 'my-courses' || view === 'my-orders' || view === 'home' ? view : null;
};

const iconMap: Record<string, any> = {
  faKeyboard,
  faShieldAlt,
  faGavel,
  faTrain,
  faFileAlt,
  faGraduationCap,
  faBookOpen,
  faUniversity,
  faUserTie,
  faBriefcase,
  faHospital,
  faRocket,
  faBox,
  faStar,
  faGlobe,
  faDesktop,
  faDatabase,
  faCode,
  faPercent,
  faTasks,
  faCalculator,
  faLightbulb,
  faLock,
  faBell,
  faHeart,
  faFlag
};

/** Dashboard modal in the checkout modal's style: light header with an icon,
 *  outlined close button. Closes on Escape and on a backdrop click. */
const DashModal: React.FC<{
  id: string;
  title: string;
  icon: any;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ id, title, icon, onClose, children }) => {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="udb-modal-overlay" onClick={onClose}>
      <div className="udb-modal" role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} onClick={e => e.stopPropagation()}>
        <div className="udb-modal-head">
          <h3 id={`${id}-title`}>
            <FontAwesomeIcon icon={icon} className="udb-modal-icon" aria-hidden="true" />
            {title}
          </h3>
          <button type="button" className="udb-modal-close" onClick={onClose} aria-label="Close">
            <FontAwesomeIcon icon={faTimes} aria-hidden="true" /> Close
          </button>
        </div>
        <div className="udb-modal-body">{children}</div>
      </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isLoading, isAdmin } = useAuth();
  const { purchasedCourses, isCoursePurchased, isCourseExpired, getPurchasedCourse, getCourseAccess, purchasesLoaded } = useCourse();
  // Student endpoints need a student session; an admin (signed in to the admin
  // panel) is shown a short notice instead and nothing is requested for them.
  const isStudent = !!user && !isAdmin;

  const [courses, setCourses] = useState<any[]>([]);
  const [currentView, setCurrentView] = useState<DashboardView>(() => viewFromLocation(location.search, location.state) || 'home');
  // A link to My Courses opens that view, also when the dashboard is already open.
  React.useEffect(() => {
    const view = viewFromLocation(location.search, location.state);
    if (view) setCurrentView(view);
    // location.key changes on every navigation, including to the same URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);
  const [showSignIn, setShowSignIn] = useState(false);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [showCourseCertModal, setShowCourseCertModal] = useState(false);

  // Signed out: offer sign-in here and stay on the dashboard afterwards (it
  // used to render nothing and silently replace the page with the sales page).
  React.useEffect(() => {
    if (!isLoading && !user) setShowSignIn(true);
    if (user) setShowSignIn(false);
  }, [user, isLoading]);

  // The certificate needs a real Level 30 pass. Counting 30 completed levels
  // used to include a failed Level 30, and the modal then printed 35 WPM / 98%.
  // Course progress also lives on the server for a signed-in learner, so a
  // pass made on another device shows up here once the sync has run.
  const [progressVersion, setProgressVersion] = React.useState(0);
  React.useEffect(() => {
    if (!isStudent) return undefined;
    let cancelled = false;
    syncCourseProgress().then((changed) => {
      if (changed && !cancelled) setProgressVersion((v) => v + 1);
    });
    return () => { cancelled = true; };
  }, [isStudent]);

  const level30Pass = React.useMemo(() => passedLevel30Result(
    readJSON<unknown>('completeTypingCourseProgress', null),
    readJSONArray<unknown>('level_practice_history_complete_course_30')
    // progressVersion: re-read localStorage after a server sync changed it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [progressVersion]);

  const isCompleteCourseFinished = React.useMemo(() => {
    try {
      const savedCert = localStorage.getItem('typinghub_course_cert');
      if (savedCert) return true;
    } catch (e) {}
    return level30Pass !== null;
  }, [level30Pass]);

  React.useEffect(() => {
    const fetchAllCourses = async () => {
      try {
        const data = await courseService.getAllCourses();
        const mapped = data.map(c => {
          let icon = faKeyboard;
          if (c.icon && iconMap[c.icon]) {
            icon = iconMap[c.icon];
          } else {
            if (c.category === 'SSC') icon = faFileAlt;
            else if (c.category === 'Railway') icon = faTrain;
            else if (c.category === 'Court') icon = faGavel;
            else if (c.category === 'Police') icon = faShieldAlt;
            else if (c.category === 'Banking') icon = faUniversity;
            else if (c.category === 'Govt') {
              if (c.courseId === 'junior-assistant') icon = faUserTie;
              else if (c.courseId === 'superintendent') icon = faBriefcase;
              else icon = faHospital;
            }
          }
          
          return {
            id: c.courseId,
            title: c.title,
            description: c.description,
            price: `₹${c.discountedPrice}`,
            priceNumeric: c.discountedPrice,
            originalPrice: c.originalPrice,
            validityMonths: c.validityMonths,
            featured: c.featured,
            category: c.category,
            color: c.color || '#2e7d32',
            icon,
            features: c.features || []
          };
        });
        // Same order as the Typing Course page: All Courses Access, the
        // Complete Course, then exam courses by search popularity.
        setCourses(mapped.sort((a, b) => trendRankForCourse(a.id) - trendRankForCourse(b.id)));
      } catch (err) {
        console.error('Error fetching courses for dashboard:', err);
      }
    };
    fetchAllCourses();
  }, []);

  // Results saved from a test's report sheet ("Save this score").
  const [savedResults, setSavedResults] = useState<SavedTypingResult[]>([]);
  const userKey = user?.id || user?._id;
  React.useEffect(() => {
    // Saved results belong to a student session; without one the request
    // could only fail.
    if (!userKey || !isStudent || !getAccessToken()) return undefined;
    let cancelled = false;
    fetchTypingResults().then((rows) => { if (!cancelled) setSavedResults(rows); });
    return () => { cancelled = true; };
  }, [userKey, isStudent]);

  React.useEffect(() => {
    const fetchOrders = async () => {
      if (currentView === 'my-orders' && isStudent) {
        setOrdersLoading(true);
        try {
          const token = getAccessToken() || localStorage.getItem('accessToken') || '';
          const resp = await orderAPI.getMyOrders(token);
          if (resp.success && resp.orders) {
            setUserOrders(resp.orders);
          }
        } catch (err) {
          console.error('Failed to fetch user orders:', err);
        } finally {
          setOrdersLoading(false);
        }
      }
    };
    fetchOrders();
  }, [currentView, isStudent]);

  // Guards against a second "Pay Now" click while a checkout is being opened.
  // Each click created a NEW Razorpay order, which invalidates the one already
  // on screen — so an impatient double-click left the customer looking at a
  // dead checkout window.
  const [payingOrderId, setPayingOrderId] = React.useState<string | null>(null);

  // Handle Pay Now for unpaid online orders in User Dashboard
  const handlePayNow = async (order: any) => {
    if (payingOrderId) return;
    setPayingOrderId(order.orderId);
    try {
      if (!window.hasOwnProperty('Razorpay')) {
        await new Promise<void>((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = () => resolve();
          document.body.appendChild(script);
        });
      }

      const rzpResp = await orderAPI.createRazorpayOrder({
        amount: order.totalAmount,
        orderId: order.orderId
      });

      if (rzpResp.success && rzpResp.razorpayOrderId) {
        const options = {
          key: rzpResp.keyId,
          amount: rzpResp.amountInPaise,
          currency: rzpResp.currency || 'INR',
          name: 'TypingHub.in',
          description: `TypeGear Order #${order.orderId}`,
          image: '/images/Main_LOGO.webp',
          order_id: rzpResp.razorpayOrderId,
          prefill: {
            name: order.shippingAddress?.fullName || '',
            email: order.shippingAddress?.email || '',
            contact: order.shippingAddress?.mobile || ''
          },
          theme: {
            color: '#2563eb'
          },
          handler: async function (response: any) {
            try {
              const verifyResp = await orderAPI.verifyRazorpayPayment({
                orderId: order.orderId,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
                razorpaySignature: response.razorpay_signature
              });

              if (verifyResp.success && verifyResp.order) {
                setUserOrders(prev => prev.map(o => o.orderId === order.orderId ? verifyResp.order : o));
                alert(`🎉 Payment verified for Order ${order.orderId}!`);
              }
            } catch (err: any) {
              alert('Payment verification failed.');
            } finally {
              setPayingOrderId(null);
            }
          },
          modal: {
            // Re-enable the button when the customer dismisses the popup.
            ondismiss: () => setPayingOrderId(null)
          }
        };

        const rzp1 = new (window as any).Razorpay(options);
        rzp1.on('payment.failed', () => setPayingOrderId(null));
        rzp1.open();
        return;
      }

      // The gateway order could not be created — surface it instead of leaving
      // the button spinning with no explanation.
      alert(rzpResp?.message || 'Could not start the payment. Please try again.');
      setPayingOrderId(null);
    } catch (err: any) {
      alert('Failed to launch Razorpay payment. Please try again.');
      setPayingOrderId(null);
    }
  };
  const [showViewProfileModal, setShowViewProfileModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [paymentMessage, setPaymentMessage] = useState('');
  
  // Password change states
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const handleLogout = () => { logout(); navigate('/typing-course'); };

  // The same category/search controls filter the catalog and enrolled courses.
  const matchesCourse = (course: { title?: string; category?: string; description?: string }) =>
    (selectedCategory === 'all' || course.category === selectedCategory) &&
    [course.title, course.category, course.description].some(value =>
      (value || '').toLowerCase().includes(searchTerm.trim().toLowerCase()));
  const filteredCourses = courses.filter(matchesCourse);

  // With a live All Courses Access pass every catalog course is open, so My
  // Courses lists each of them with the pass's dates (getPurchasedCourse).
  const hasAllAccess = purchasedCourses.some((c: any) => c.id === ALL_ACCESS_COURSE_ID) && !isCourseExpired(ALL_ACCESS_COURSE_ID);
  const enrolledList: any[] = hasAllAccess
    ? [
      ...purchasedCourses.filter((c: any) => c.id === ALL_ACCESS_COURSE_ID),
      ...courses
        .filter((x: any) => x.id !== ALL_ACCESS_COURSE_ID)
        .map((x: any) => ({ ...x, ...(getPurchasedCourse(x.id) || {}), title: x.title, category: x.category, description: x.description })),
    ]
    : purchasedCourses;
  const filteredEnrolled = enrolledList.map((c: any) => {
    const refCourse = courses.find((x: any) => x.id === c.id);
    const access = getCourseAccess(c.id);
    return {
      ...c,
      icon: refCourse ? refCourse.icon : faKeyboard,
      category: refCourse?.category || c.category || '',
      viaPass: access.status === 'live' && access.source === 'pass'
    };
  }).filter(matchesCourse).sort((a: any, b: any) => trendRankForCourse(a.id) - trendRankForCourse(b.id));

  // Purchase history: the buyer's own entitlements (not the courses a pass opens).
  const purchaseHistory = isStudent
    ? [...purchasedCourses]
      .filter((c: any) => c.purchaseDate || c.expiryDate || typeof c.amountPaid === 'number')
      .sort((a: any, b: any) => new Date(b.purchaseDate || 0).getTime() - new Date(a.purchaseDate || 0).getTime())
    : [];

  const pricing = usePlanPricing(courses);
  const { completePlan, allAccessPlan } = pricing;

  // A course that the (now expired) pass used to open is renewed as the pass.
  const renewalCourseFor = (course: any) => {
    const access = getCourseAccess(course.id);
    if (access.status === 'expired' && access.source === 'pass') {
      return courses.find((c: any) => c.id === ALL_ACCESS_COURSE_ID) || course;
    }
    return course;
  };

  const handleCourseAction = (course: any) => {
    if (isCoursePurchased(course.id)) {
      navigate(getOwnedCourseRoute(course.id));
      return;
    }
    if (isCourseExpired(course.id)) {
      handleEnrollNow(renewalCourseFor(course));
      return;
    }
    navigate(getCourseRoute(course.id));
  };

  // Plan cards in the shared pricing section. Single Exam scrolls to the
  // course grid above; the other two open the course or its checkout.
  const handlePlanPurchase = (planId: string) => {
    if (planId === 'individual-exam') {
      document.getElementById('dashboard-courses-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (planId === COMPLETE_COURSE_ID) {
      if (completePlan) handleCourseAction(completePlan);
      return;
    }
    if (!allAccessPlan) return;
    if (isCoursePurchased(ALL_ACCESS_COURSE_ID)) navigate(MY_COURSES_PATH);
    else handleEnrollNow(allAccessPlan);
  };

  const handleEnrollNow = (course: any) => {
    if (!purchasesLoaded) return;
    if (isCoursePurchased(course.id)) {
      navigate(getOwnedCourseRoute(course.id));
      return;
    }
    setSelectedCourse(course);
    setShowPaymentModal(true);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedCourse(null);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    try {
      // Previously pointed at a hardcoded http://localhost:5000/api/user/change-password
      // using a 'token' localStorage key that this app never writes — so the
      // request 404'd in development and failed outright in production.
      const token = getAccessToken() || localStorage.getItem('accessToken') || '';
      const csrfToken = getCsrfToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      };
      if (csrfToken) headers['X-CSRF-Token'] = csrfToken;

      const response = await fetch(`${API_CONFIG.BASE_URL}/auth/change-password`, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // The server rotates tokenVersion and issues a replacement token, so
        // adopt it or this tab is immediately signed out.
        if (data.accessToken) setAccessToken(data.accessToken);
        setPasswordSuccess('Password changed successfully!');
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => {
          setShowChangePasswordModal(false);
          setPasswordSuccess('');
        }, 2000);
      } else {
        setPasswordError(data.message || 'Failed to change password');
      }
    } catch (error) {
      setPasswordError('Network error. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <div style={{ fontSize: '18px', color: '#0f2552', fontWeight: 600 }}>Loading Dashboard...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Helmet><title>Dashboard — TypingHub</title></Helmet>
        <div className="user-dashboard-landing">
          <main className="udb-main">
            <section className="udb-section">
              <div className="udb-no-results">
                <span className="udb-empty-icon"><FontAwesomeIcon icon={faUserCircle} /></span>
                <h3 className="udb-empty-title">Sign in to open your dashboard</h3>
                <p>Your courses, their validity and your saved typing results appear here after you sign in.</p>
                <button className="udb-action-btn" onClick={() => setShowSignIn(true)}>
                  <FontAwesomeIcon icon={faUser} />
                  Sign in
                </button>
              </div>
            </section>
          </main>
        </div>
        <UserAuthModal isOpen={showSignIn} onClose={() => setShowSignIn(false)} modalType="login" redirectOnSuccess={false} />
      </>
    );
  }

  if (isAdmin) {
    return (
      <>
        <Helmet><title>Dashboard — TypingHub</title></Helmet>
        <div className="user-dashboard-landing">
          <main className="udb-main">
            <section className="udb-section" aria-labelledby="udb-admin-heading">
              <div className="udb-no-results">
                <span className="udb-empty-icon"><FontAwesomeIcon icon={faShieldAlt} /></span>
                <h3 className="udb-empty-title" id="udb-admin-heading">You are signed in as an admin</h3>
                <p>This dashboard is for student accounts. Admin preview: progress, certificates and purchases are saved only for student accounts.</p>
                <Link className="udb-action-btn" to="/admin/dashboard">
                  <FontAwesomeIcon icon={faShieldAlt} />
                  Open the admin dashboard
                </Link>
              </div>
            </section>
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet><title>Dashboard — TypingHub</title></Helmet>

      <div className="user-dashboard-landing">

        <CourseStoreHeader
          searchTerm={searchTerm}
          onSearchChange={value => { setSearchTerm(value); if (currentView === 'my-orders') setCurrentView('home'); }}
          selectedCategory={selectedCategory}
          onCategoryChange={value => { setSelectedCategory(value); if (currentView === 'my-orders') setCurrentView('home'); }}
          onSignOut={handleLogout}
          certificateReady={isCompleteCourseFinished}
          onCertificateClick={() => isCompleteCourseFinished ? setShowCourseCertModal(true) : navigate('/courses/complete-typing-course')}
          accountActions={[
            {
              label: 'View Profile',
              icon: faUser,
              onSelect: () => setShowViewProfileModal(true)
            },
            {
              label: 'All Typing Courses',
              description: 'Explore all 20+ exam courses',
              icon: faBookOpen,
              onSelect: () => navigate('/typing-course')
            },
          ]}
        />
        <nav className="udb-view-nav" aria-label="Candidate dashboard">
          <button type="button" className={`udb-nav-tab${currentView === 'home' ? ' active' : ''}`} aria-pressed={currentView === 'home'} onClick={() => setCurrentView('home')}>
            <FontAwesomeIcon icon={faHome} aria-hidden="true" /> Home
          </button>
          <button type="button" className={`udb-nav-tab${currentView === 'my-courses' ? ' active' : ''}`} aria-pressed={currentView === 'my-courses'} onClick={() => setCurrentView('my-courses')}>
            <FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /> My Courses
          </button>
          <button type="button" className={`udb-nav-tab${currentView === 'my-reports' ? ' active' : ''}`} aria-pressed={currentView === 'my-reports'} onClick={() => setCurrentView('my-reports')}>
            <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /> My Saved Reports {savedResults.length > 0 && <span className="udb-nav-pill">{savedResults.length}</span>}
          </button>
          <button type="button" className={`udb-nav-tab${currentView === 'my-orders' ? ' active' : ''}`} aria-pressed={currentView === 'my-orders'} onClick={() => setCurrentView('my-orders')}>
            <FontAwesomeIcon icon={faBox} aria-hidden="true" /> My TypeGear Orders
          </button>
        </nav>

        {/* ── Main ── */}
        <main className="udb-main">

          {/* My TypeGear Orders View */}
          {currentView === 'my-orders' && (
            <section className="udb-section">
              <SectionHead
                id="udb-orders-heading"
                icon={faBox}
                title="My TypeGear Orders"
                sub="Track shipping and view receipts for your store purchases."
                badge={ordersLoading || userOrders.length === 0 ? undefined : `${userOrders.length} Order${userOrders.length !== 1 ? 's' : ''}`}
              />

              {ordersLoading ? (
                <div className="udb-no-results is-loading">Loading your orders…</div>
              ) : userOrders.length === 0 ? (
                <div className="udb-no-results">
                  <span className="udb-empty-icon"><FontAwesomeIcon icon={faBox} /></span>
                  <h3 className="udb-empty-title">No orders yet</h3>
                  <p>Anything you buy from the TypeGear store will show up here with its live shipping status and receipt.</p>
                  <button className="udb-action-btn" onClick={() => navigate('/typegear')}>
                    <FontAwesomeIcon icon={faBox} />
                    Explore TypeGear Store
                  </button>
                </div>
              ) : (
                <div className="user-orders-list udb-orders-list">
                  {userOrders.map(order => (
                    <div key={order.orderId} className="udb-order-card">
                      <div className="udb-order-head">
                        <div>
                          <strong className="udb-order-id">{order.orderId}</strong>
                          <span className="udb-order-date">{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                        </div>
                        <span className={`status-badge status-${order.orderStatus.toLowerCase().replace(/\s+/g, '-')}`}>
                          ● {order.orderStatus}
                        </span>
                      </div>

                      <div className="udb-order-body">
                        <div>
                          <div className="udb-order-block-label">Order Items</div>
                          <div className="udb-order-items">
                            {order.items.map((it: any, idx: number) => (
                              <div key={idx} className="udb-order-item">
                                <span>• {it.product?.title || 'TypeGear Item'} (x{it.quantity})</span>
                                <strong>₹{(it.price * it.quantity).toLocaleString('en-IN')}</strong>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="udb-order-meta">
                          <div><strong>Deliver To:</strong> {order.shippingAddress?.fullName}, {order.shippingAddress?.city} ({order.shippingAddress?.pincode})</div>
                          <div>
                            <strong>Payment Status: </strong>
                            <span className={order.paymentStatus === 'Paid' ? 'udb-pay-paid' : 'udb-pay-pending'}>
                              {order.paymentMethod} ({order.paymentStatus})
                            </span>
                          </div>
                          {order.courierPartner && (
                            <div className="udb-order-courier">
                              <FontAwesomeIcon icon={faTruck} />
                              Courier: <strong>{order.courierPartner}</strong> {order.trackingNumber ? `(AWB: ${order.trackingNumber})` : ''}
                              {/* Scheme-checked: trackingUrl is entered by an
                                  administrator and rendered into an href, so a
                                  `javascript:` value would run on click. */}
                              {isSafeExternalUrl(order.trackingUrl) && (
                                <a href={safeExternalUrl(order.trackingUrl)} target="_blank" rel="noopener noreferrer" className="udb-track-link">
                                  Track Package Live <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: 10 }} />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Footer Total & Pay Now Button */}
                      <div className="udb-order-foot">
                        <span className="udb-order-total-label">Total Order Amount</span>
                        <div className="udb-order-total-wrap">
                          <strong className="udb-order-total-value">₹{order.totalAmount.toLocaleString('en-IN')}</strong>
                          {order.paymentMethod === 'ONLINE' && order.paymentStatus === 'Pending' && order.orderStatus !== 'Cancelled' && (
                            <button
                              onClick={() => handlePayNow(order)}
                              className="pay-now-rzp-btn"
                              disabled={payingOrderId !== null}
                            >
                              <FontAwesomeIcon icon={faCreditCard} />
                              <span>
                                {payingOrderId === order.orderId
                                  ? 'Opening payment…'
                                  : 'Pay Now (Razorpay)'}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* All Courses */}
          {currentView === 'home' && (
            <>
              <section className="udb-section" id="dashboard-courses-section">
                <SectionHead
                  id="udb-courses-heading"
                  icon={faGraduationCap}
                  title="Our Premium Courses"
                  sub="Exam mock courses, the touch typing course, and the All Access pass."
                  badge={searchTerm
                    ? `${filteredCourses.length} Result${filteredCourses.length !== 1 ? 's' : ''}`
                    : `${courses.length} Courses`}
                />

                <div className="udb-cards-grid">
                  {filteredCourses.map((course) => {
                    const access = getCourseAccess(course.id);
                    return (
                      <CourseCard
                        key={course.id}
                        course={course}
                        isPurchased={access.status !== 'none'}
                        expiryDate={access.expiryDate}
                        enrolledDate={access.enrolledDate || undefined}
                        viaPass={access.status === 'live' && access.source === 'pass'}
                        loading={!purchasesLoaded}
                        onAction={handleCourseAction}
                      />
                    );
                  })}
                </div>

                {filteredCourses.length === 0 && (
                  <div className="udb-no-results">
                    <span className="udb-empty-icon"><FontAwesomeIcon icon={faSearch} /></span>
                    <h3 className="udb-empty-title">No courses match “{searchTerm}”</h3>
                    <p>Try a shorter word, or clear the search to see every course again.</p>
                  </div>
                )}
              </section>

              {savedResults.length > 0 && (
                <section className="udb-section" aria-labelledby="udb-results-heading">
                  <SectionHead
                    id="udb-results-heading"
                    icon={faKeyboard}
                    title="Saved Typing Results"
                    sub="Scores you saved from a test's evaluation sheet, newest first."
                    badge={`${savedResults.length} Saved`}
                  />
                  <div className="udb-results-wrap">
                    <table className="udb-results-table">
                      <thead>
                        <tr>
                          <th scope="col">Test</th>
                          <th scope="col">Date</th>
                          <th scope="col">Net WPM</th>
                          <th scope="col">Accuracy</th>
                          <th scope="col">Result</th>
                        </tr>
                      </thead>
                      <tbody>
                        {savedResults.map((r) => (
                          <tr key={r.id}>
                            <td>
                              {/^\/[A-Za-z0-9\-_/]*$/.test(r.pagePath)
                                ? <Link to={r.pagePath}>{r.testName}</Link>
                                : r.testName}
                              {r.language === 'hindi' ? ' (Hindi)' : ''}
                            </td>
                            <td>{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                            <td>{r.netWpm}</td>
                            <td>{r.accuracy}%</td>
                            <td className={r.qualified ? 'is-pass' : 'is-fail'}>{r.qualified ? 'Qualified' : 'Not qualified'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* Same sections as the Typing Course page (components/common/
                  CoursePlanSections), so prices and claims stay identical. */}
              <div className="typing-course-landing udb-plan-sections">
                <WhyChooseSection idPrefix="udb" />
                <PricingSection idPrefix="udb" pricing={pricing} isCoursePurchased={isCoursePurchased} onPlanPurchase={handlePlanPurchase} />
                <PlanComparisonSection idPrefix="udb" pricing={pricing} />
                <CourseFaqSection idPrefix="udb" pricing={pricing} />
                <CommunitySection idPrefix="udb" />
              </div>
            </>
          )}

          {/* My Courses */}
          {currentView === 'my-courses' && (
            <section className="udb-section">
              <SectionHead
                id="udb-enrolled-heading"
                icon={faBookOpen}
                title="My Enrolled Courses"
                sub={<>Continue your learning journey. Can&apos;t find the course you need? <Link to="/request-a-course">Request a course</Link>.</>}
                badge={`${filteredEnrolled.length} Enrolled`}
              />

              {/* 🎓 Course Completion Certificate Claim Card */}
              {isCompleteCourseFinished && (
                <div className="udb-cert-claim">
                  <div className="udb-cert-claim-left">
                    <div className="udb-cert-claim-icon">
                      <FontAwesomeIcon icon={faAward} />
                    </div>
                    <div>
                      <span className="udb-cert-claim-eyebrow">Course completed</span>
                      <h3>Complete Typing Course</h3>
                      <p>Your TypingHub course completion certificate is ready. Download it as a PDF or PNG anytime.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="udb-cert-claim-btn"
                    onClick={() => setShowCourseCertModal(true)}
                  >
                    <FontAwesomeIcon icon={faGraduationCap} />
                    Claim / Download Certificate ➔
                  </button>
                </div>
              )}

              <div className="udb-cards-grid">
                {filteredEnrolled.map((course: any) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    isPurchased={true}
                    progress={course.progress}
                    enrolledDate={course.enrolledDate}
                    validityMonths={course.validityMonths}
                    expiryDate={course.expiryDate}
                    viaPass={course.viaPass}
                    onAction={(selected) => {
                      if (isCourseExpired(selected.id)) handleEnrollNow(renewalCourseFor(selected));
                      else navigate(getOwnedCourseRoute(selected.id));
                    }}
                  />
                ))}
              </div>

              {purchaseHistory.length > 0 && (
                <div className="udb-results-wrap udb-purchase-history" aria-labelledby="udb-history-heading">
                  <h3 id="udb-history-heading" className="udb-history-title">Purchase history</h3>
                  <table className="udb-results-table">
                    <thead>
                      <tr>
                        <th scope="col">Course</th>
                        <th scope="col">Purchased</th>
                        <th scope="col">Last amount paid</th>
                        <th scope="col">Valid until</th>
                      </tr>
                    </thead>
                    <tbody>
                      {purchaseHistory.map((c: any) => (
                        <tr key={c.id}>
                          <td>{c.title}</td>
                          <td>{c.purchaseDate ? formatLongDate(c.purchaseDate) : '—'}</td>
                          <td>{typeof c.amountPaid === 'number' ? `₹${c.amountPaid.toLocaleString('en-IN')}` : '—'}</td>
                          <td>{c.expiryDate ? formatLongDate(c.expiryDate) : 'No end date'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {filteredEnrolled.length === 0 && (
                <div className="udb-no-results">
                  <span className="udb-empty-icon"><FontAwesomeIcon icon={faGraduationCap} /></span>
                  <h3 className="udb-empty-title">{enrolledList.length ? 'No enrolled courses match these filters' : 'No enrolled courses yet'}</h3>
                  <p>{enrolledList.length ? 'Choose All Courses or clear your search to see your enrolled courses.' : 'Enroll in a course and it will appear here with your progress and validity.'}</p>
                  <button className="udb-action-btn" onClick={() => { setSearchTerm(''); setSelectedCategory('all'); setCurrentView('home'); }}>
                    <FontAwesomeIcon icon={faGraduationCap} />
                    Browse Courses
                  </button>
                </div>
              )}
            </section>
          )}

          {/* My Saved Reports View */}
          {currentView === 'my-reports' && (
            <section className="udb-section" aria-labelledby="udb-reports-heading">
              <SectionHead
                id="udb-reports-heading"
                icon={faKeyboard}
                title="Saved Typing Test Reports"
                sub="Scores you saved from free tests and mock exams, newest first."
                badge={savedResults.length > 0 ? `${savedResults.length} Saved` : undefined}
              />

              {savedResults.length > 0 ? (
                <div className="udb-results-wrap">
                  <table className="udb-results-table">
                    <thead>
                      <tr>
                        <th scope="col">Test / Examination</th>
                        <th scope="col">Date</th>
                        <th scope="col">Net WPM</th>
                        <th scope="col">Gross WPM</th>
                        <th scope="col">Accuracy</th>
                        <th scope="col">Mistakes</th>
                        <th scope="col">Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {savedResults.map((r) => (
                        <tr key={r.id}>
                          <td>
                            {/^\/[A-Za-z0-9\-_/]*$/.test(r.pagePath)
                              ? <Link to={r.pagePath}>{r.testName}</Link>
                              : r.testName}
                            {r.language === 'hindi' ? ' (Hindi)' : ''}
                          </td>
                          <td>{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                          <td><strong>{r.netWpm} WPM</strong></td>
                          <td>{r.grossWpm || r.netWpm} WPM</td>
                          <td>{r.accuracy}%</td>
                          <td>{r.mistakes ?? 0}</td>
                          <td className={r.qualified ? 'is-pass' : 'is-fail'}>
                            {r.qualified ? 'Qualified ✓' : 'Practice Target Feedback'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="udb-no-results">
                  <span className="udb-empty-icon"><FontAwesomeIcon icon={faKeyboard} /></span>
                  <h3 className="udb-empty-title">No saved test reports yet</h3>
                  <p>When you finish any typing test, click &ldquo;Save this score&rdquo; on the evaluation sheet to track your practice history here.</p>
                  <button className="udb-action-btn" onClick={() => navigate('/typing-test')}>
                    <FontAwesomeIcon icon={faKeyboard} />
                    Take a Free Typing Test
                  </button>
                </div>
              )}
            </section>
          )}

        </main>

        {/* ── Modals ── */}

        {/* View Profile */}
        {showViewProfileModal && (
          <DashModal id="udb-profile-modal" title="View Profile" icon={faUser} onClose={() => setShowViewProfileModal(false)}>
            <div className="udb-profile-info">
              <div className="udb-info-row"><label>Name</label><span>{user?.name || 'User'}</span></div>
              <div className="udb-info-row"><label>Email / Mobile</label><span>{user?.email || user?.mobile || 'Not provided'}</span></div>
              <div className="udb-info-row"><label>Member Since</label><span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—'}</span></div>
            </div>
          </DashModal>
        )}

        {/* Change Password */}
        {showChangePasswordModal && (
          <DashModal id="udb-password-modal" title="Change Password" icon={faKey} onClose={() => setShowChangePasswordModal(false)}>
            <form className="udb-form" onSubmit={handlePasswordChange}>
              {passwordError && (
                <div className="udb-form-alert is-error" role="alert">{passwordError}</div>
              )}
              {passwordSuccess && (
                <div className="udb-form-alert is-success" role="status">{passwordSuccess}</div>
              )}
              <div className="udb-form-field">
                <FontAwesomeIcon icon={faLock} className="udb-field-icon" />
                <input
                  type="password"
                  placeholder="Current Password"
                  aria-label="Current password"
                  autoComplete="current-password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  required
                />
              </div>
              <div className="udb-form-field">
                <FontAwesomeIcon icon={faLock} className="udb-field-icon" />
                <input
                  type="password"
                  placeholder="New Password (min. 8 characters)"
                  aria-label="New password"
                  autoComplete="new-password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  required
                />
              </div>
              <div className="udb-form-field">
                <FontAwesomeIcon icon={faLock} className="udb-field-icon" />
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  aria-label="Confirm new password"
                  autoComplete="new-password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  required
                />
              </div>
              <button type="submit" className="udb-submit-btn">Update Password</button>
            </form>
          </DashModal>
        )}

        {/* Help */}
        {showHelpModal && (
          <DashModal id="udb-help-modal" title="Help & Support" icon={faHeadset} onClose={() => setShowHelpModal(false)}>
            <div className="udb-profile-info">
              <div className="udb-info-row"><label>Email</label><a href="mailto:support@typinghub.in">support@typinghub.in</a></div>
              <div className="udb-info-row"><label>Telegram</label><a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer">@TypingHubOfficial</a></div>
            </div>
            <p className="udb-modal-note">We respond within 24 hours on working days via email or Telegram. <Link to="/contact-us">Contact page</Link></p>
          </DashModal>
        )}

        {/* Terms */}
        {showTermsModal && (
          <DashModal id="udb-terms-modal" title="Terms & Conditions" icon={faFileAlt} onClose={() => setShowTermsModal(false)}>
            <div className="udb-terms">
              <h4>1. Account Terms</h4>
              <p>By creating an account, you agree to our terms of service and privacy policy.</p>
              <h4>2. Course Access</h4>
              <p>Course access lasts for the validity shown at checkout and stored on that purchase. Later catalog price or validity changes do not shorten an existing entitlement.</p>
              <h4>3. Payment Terms</h4>
              <p>All payments are secure and processed through our payment gateway.</p>
              <h4>4. Refund Policy</h4>
              <p>Eligible course purchases can be refunded within 7 days, subject to our refund policy.</p>
              <p className="udb-modal-note">Full text: <Link to="/terms-of-service">Terms of Service</Link> · <Link to="/refund-policy">Refund Policy</Link></p>
            </div>
          </DashModal>
        )}

        {/* Payment */}
        <CourseCheckoutModal
          isOpen={showPaymentModal}
          onClose={handleClosePaymentModal}
          course={selectedCourse}
          onSuccess={() => {
            // The shared purchase message (CourseContext) confirms it.
            setShowPaymentModal(false);
            setSelectedCourse(null);
          }}
        />

        {/* 🎓 Official Course Completion Certificate Modal */}
        <CourseCertificateModal
          isOpen={showCourseCertModal}
          onClose={() => setShowCourseCertModal(false)}
          courseData={{
            courseId: 'complete-typing-course',
            courseName: 'Complete Typing Course',
            totalModules: 30,
            typingSpeed: level30Pass?.wpm,
            accuracy: level30Pass?.accuracy,
            userName: user?.name || ''
          }}
        />

      </div>
    </>
  );
};

export default Dashboard;

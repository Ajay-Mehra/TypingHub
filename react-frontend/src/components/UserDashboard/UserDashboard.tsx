import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser, faSignOutAlt, faChevronDown, faKey,
  faUserCircle, faHeadset, faFileAlt,
  faSearch, faGraduationCap, faHome,
  faTimes, faLock, faBookOpen, faShieldAlt,
  faQuestionCircle, faRocket, faCheck, faKeyboard,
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
import { CourseCertificateModal } from '../Certificate/CourseCertificateModal';
import CourseCard, { Course } from '../CourseCard/CourseCard';
import { courseService } from '../../services/courseService';
import { safeExternalUrl, isSafeExternalUrl } from '../../utils/safeUrl';
import { API_CONFIG } from '../../config/api';
import {
  ALL_ACCESS_COURSE_ID,
  COMPLETE_COURSE_ID,
  discountPercent,
  formatAccessPeriod,
  formatPeriodRangeSuffix,
  formatPeriodSuffix,
  getCatalogPrice,
  getCourseRoute,
  summarizeExamPlans,
  validityFaqCopy
} from '../../utils/coursePlans';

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

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, isLoading } = useAuth();
  const { purchasedCourses, isCoursePurchased, isCourseExpired, getPurchasedCourse } = useCourse();

  const [courses, setCourses] = useState<any[]>([]);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'my-courses' | 'my-orders'>('home');
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [showCourseCertModal, setShowCourseCertModal] = useState(false);

  React.useEffect(() => {
    if (!isLoading) {
      const token = getAccessToken() || localStorage.getItem('accessToken');
      if (!token && !user) {
        navigate('/typing-course', { replace: true });
      }
    }
  }, [user, isLoading, navigate]);

  const isCompleteCourseFinished = React.useMemo(() => {
    try {
      const savedCert = localStorage.getItem('typinghub_course_cert');
      if (savedCert) return true;
      const savedProgress = localStorage.getItem('completeTypingCourseProgress');
      if (savedProgress) {
        const parsed = JSON.parse(savedProgress);
        return parsed.overallProgress >= 100 || (parsed.completedLevels && parsed.completedLevels.length >= 30);
      }
    } catch (e) {}
    return false;
  }, []);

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
        setCourses(mapped);
      } catch (err) {
        console.error('Error fetching courses for dashboard:', err);
      }
    };
    fetchAllCourses();
  }, []);

  React.useEffect(() => {
    const fetchOrders = async () => {
      if (currentView === 'my-orders') {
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
  }, [currentView]);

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

  // All courses from shared database source
  const filteredCourses = courses.filter(c =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEnrolled = purchasedCourses.map((c: any) => {
    const refCourse = courses.find((x: any) => x.id === c.id);
    return {
      ...c,
      icon: refCourse ? refCourse.icon : faKeyboard
    };
  }).filter((c: any) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const examPlan = summarizeExamPlans(courses);
  const completePlan = courses.find((course) => course.id === COMPLETE_COURSE_ID);
  const allAccessPlan = courses.find((course) => course.id === ALL_ACCESS_COURSE_ID);
  const completePrice = completePlan ? getCatalogPrice(completePlan) : 199;
  const completeOriginal = Number(completePlan?.originalPrice || 599);
  const completeMonths = Number(completePlan?.validityMonths || 12);
  const allAccessPrice = allAccessPlan ? getCatalogPrice(allAccessPlan) : 299;
  const allAccessOriginal = Number(allAccessPlan?.originalPrice || 899);
  const allAccessMonths = Number(allAccessPlan?.validityMonths || 12);

  const handleCourseAction = (course: any) => {
    if (isCoursePurchased(course.id)) {
      navigate(getCourseRoute(course.id));
      return;
    }
    if (isCourseExpired(course.id)) {
      handleEnrollNow(course);
      return;
    }
    navigate(getCourseRoute(course.id));
  };

  const handleEnrollNow = (course: any) => {
    if (isCoursePurchased(course.id)) {
      alert("You are already enrolled in this course.");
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

  const hasToken = getAccessToken() || localStorage.getItem('accessToken');
  if (!hasToken && !user) {
    return null;
  }

  return (
    <>
      <Helmet><title>Dashboard — TypingHub</title></Helmet>

      <div className="user-dashboard-landing">

        {/* ── Header ── */}
        <header className="udb-header">
          <div className="udb-header-left">
            <button className={`udb-nav-tab${currentView === 'home' ? ' active' : ''}`} onClick={() => setCurrentView('home')}>
              <FontAwesomeIcon icon={faHome} /> Home
            </button>
            <button className={`udb-nav-tab${currentView === 'my-courses' ? ' active' : ''}`} onClick={() => setCurrentView('my-courses')}>
              <FontAwesomeIcon icon={faGraduationCap} /> My Courses
            </button>
            <button className={`udb-nav-tab${currentView === 'my-orders' ? ' active' : ''}`} onClick={() => setCurrentView('my-orders')}>
              <FontAwesomeIcon icon={faBox} /> My TypeGear Orders
            </button>
            <span className="udb-welcome-pill">
              Welcome, {user?.name || 'User'}!
            </span>
          </div>

          <div className="udb-header-right">
            {/* Search */}
            <div className="udb-header-search">
              <FontAwesomeIcon icon={faSearch} className="udb-header-search-icon" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="udb-header-search-input"
              />
              {searchTerm && (
                <span className="udb-search-count">{filteredCourses.length} found</span>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="udb-profile-wrap" onClick={() => setShowProfileDropdown(!showProfileDropdown)}>
              <div className="udb-profile-btn">
                <FontAwesomeIcon icon={faUserCircle} />
                <span>{user?.name?.split(' ')[0] || 'Profile'}</span>
                <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10 }} />
              </div>
              {showProfileDropdown && (
                <div className="udb-dropdown">
                  <button className="udb-dropdown-item" onClick={() => { setShowViewProfileModal(true); setShowProfileDropdown(false); }}>
                    <FontAwesomeIcon icon={faUser} /> View Profile
                  </button>
                  <button className="udb-dropdown-item" onClick={() => { setCurrentView('my-orders'); setShowProfileDropdown(false); }}>
                    <FontAwesomeIcon icon={faBox} /> My TypeGear Orders
                  </button>
                  <div className="udb-dropdown-divider" />
                  <button className="udb-dropdown-item" onClick={() => { setShowChangePasswordModal(true); setShowProfileDropdown(false); }}>
                    <FontAwesomeIcon icon={faKey} /> Change Password
                  </button>
                  <div className="udb-dropdown-divider" />
                  <button className="udb-dropdown-item" onClick={() => { setShowHelpModal(true); setShowProfileDropdown(false); }}>
                    <FontAwesomeIcon icon={faHeadset} /> Help &amp; Support
                  </button>
                  <button className="udb-dropdown-item" onClick={() => { setShowTermsModal(true); setShowProfileDropdown(false); }}>
                    <FontAwesomeIcon icon={faFileAlt} /> Terms &amp; Conditions
                  </button>
                  <div className="udb-dropdown-divider" />
                  <button className="udb-dropdown-item udb-logout-item" onClick={handleLogout}>
                    <FontAwesomeIcon icon={faSignOutAlt} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── Main ── */}
        <main className="udb-main">

          {/* My TypeGear Orders View */}
          {currentView === 'my-orders' && (
            <section className="udb-section">
              <div className="udb-section-header">
                <div className="udb-section-header-text">
                  <h2 className="udb-section-title">My TypeGear Orders</h2>
                  <p className="udb-section-subtitle">Track live shipping logistics and view receipts for your store purchases.</p>
                </div>
              </div>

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
              <section className="udb-section">
                <div className="udb-section-header">
                  <div className="udb-section-header-text">
                    <h2 className="udb-section-title">Our Premium Courses</h2>
                    <p className="udb-section-subtitle">Expert-crafted courses for every government exam</p>
                  </div>
                  {searchTerm && (
                    <span className="udb-result-pill">{filteredCourses.length} result{filteredCourses.length !== 1 ? 's' : ''}</span>
                  )}
                </div>

                <div className="udb-cards-grid">
                  {filteredCourses.map((course) => (
                    <CourseCard
                      key={course.id}
                      course={course}
                      isPurchased={isCoursePurchased(course.id) || isCourseExpired(course.id)}
                      expiryDate={getPurchasedCourse(course.id)?.expiryDate}
                      enrolledDate={getPurchasedCourse(course.id)?.enrolledDate}
                      onAction={handleCourseAction}
                    />
                  ))}
                </div>

                {filteredCourses.length === 0 && (
                  <div className="udb-no-results">
                    <span className="udb-empty-icon"><FontAwesomeIcon icon={faSearch} /></span>
                    <h3 className="udb-empty-title">No courses match “{searchTerm}”</h3>
                    <p>Try a shorter word, or clear the search to see every course again.</p>
                  </div>
                )}
              </section>

              {/* Why Choose Our Courses? */}
              <section className="why-typinghub-section" style={{ marginTop: '16px' }}>
                <h2 className="home-section-heading">
                  <FontAwesomeIcon icon={faShieldAlt} className="home-section-icon" style={{ color: '#2563eb' }} />
                  Why Choose Our Courses?
                </h2>
                <p className="home-section-subtext">Everything you need to crack government exam typing tests on your first attempt</p>

                <div className="why-grid-container" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
                  <div className="why-feature-pill-card">
                    <span className="why-pill-badge">EXAM SOFTWARE</span>
                    <h4>Real Exam Interface</h4>
                    <p>Practise timed typing with exam-specific settings for SSC, RRB, and state government recruitment.</p>
                  </div>

                  <div className="why-feature-pill-card">
                    <span className="why-pill-badge">LIVE ANALYTICS</span>
                    <h4>Live Progress Tracking</h4>
                    <p>Monitor WPM speed, net accuracy percentage, and key-wise error trends with real-time reports.</p>
                  </div>

                  <div className="why-feature-pill-card">
                    <span className="why-pill-badge">CERTIFICATION</span>
                    <h4>Verified Certificate</h4>
                    <p>Record your TypingHub typing results with a certificate and a verification QR code. This is not a government-issued credential.</p>
                  </div>

                  <div className="why-feature-pill-card">
                    <span className="why-pill-badge">7-DAY WINDOW</span>
                    <h4>7-Day Money Back</h4>
                    <p>Eligible course purchases can receive a full refund within 7 days. Please read the refund policy for conditions and exclusions.</p>
                  </div>
                </div>
              </section>

              {/* Pricing Section */}
              <section className="resources-section-clean" style={{ marginTop: '16px' }}>
                <h2 className="home-section-heading">
                  <FontAwesomeIcon icon={faRocket} className="home-section-icon" style={{ color: '#16a34a' }} />
                  Simple Pricing
                </h2>
                <p className="home-section-subtext">Choose the preparation plan that best fits you</p>
                <div className="udb-pricing-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', width: '100%', boxSizing: 'border-box' }}>
                   {/* Plan 1 */}
                   <div className="udb-pricing-card">
                     {examPlan.samePrice && examPlan.minOriginal > examPlan.minPrice && (
                       <span className="udb-pricing-discount-badge">Save {discountPercent(examPlan.minOriginal, examPlan.minPrice)}%</span>
                     )}
                     <div className="udb-plan-header">
                       <span className="faq-pill" style={{ marginBottom: '6px' }}>SINGLE EXAM</span>
                       <h3>Individual Exam Plan</h3>
                       <p className="udb-plan-desc">Targeted practice for one selected government exam course</p>
                     </div>
                     <div className="udb-price-display">
                       {examPlan.sameOriginal && (
                         <span className="udb-mrp">M.R.P. <span>₹{examPlan.minOriginal}</span></span>
                       )}
                       <div className="udb-price-row">
                         {!examPlan.samePrice && <span className="udb-period" style={{ marginRight: '6px' }}>from</span>}
                         <span className="udb-currency">₹</span>
                         <span className="udb-amount">{examPlan.minPrice}</span>
                         <span className="udb-period">{formatPeriodRangeSuffix(examPlan.minMonths, examPlan.maxMonths)}</span>
                       </div>
                       <span className="udb-savings">
                         {examPlan.samePrice
                           ? `You Save ₹${examPlan.minOriginal - examPlan.minPrice}!`
                           : 'Prices vary by exam'}
                       </span>
                     </div>
                     <ul className="udb-plan-features">
                       <li><FontAwesomeIcon icon={faCheck} /> 1 Specific Exam Course (SSC / RRB / Court / Police)</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Exam-specific Mock Practice Tests</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Detailed Speed &amp; Accuracy Diagnostic Reports</li>
                       <li><FontAwesomeIcon icon={faCheck} /> {examPlan.sameMonths
                         ? `${formatAccessPeriod(examPlan.minMonths)} access to chosen course`
                         : `${examPlan.minMonths}–${examPlan.maxMonths} months access, depending on exam`}</li>
                     </ul>
                     <button type="button" className="udb-btn btn-outline" onClick={() => {
                       const el = document.getElementById('dashboard-courses-section') || document.querySelector('.udb-cards-grid');
                       if (el) el.scrollIntoView({ behavior: 'smooth' });
                     }}>
                       Enroll Now
                     </button>
                   </div>

                   {/* Plan 2 */}
                   <div className="udb-pricing-card udb-popular" style={{ border: '2px solid #2563eb' }}>
                     <div className="udb-popular-badge">⭐ BEST VALUE</div>
                     {completeOriginal > completePrice && (
                       <span className="udb-pricing-discount-badge bg-orange">Save {discountPercent(completeOriginal, completePrice)}%</span>
                     )}
                     <div className="udb-plan-header">
                       <span className="faq-pill" style={{ marginBottom: '6px', backgroundColor: '#eff6ff', color: '#2563eb' }}>FULL COURSE</span>
                       <h3>Complete Typing Course</h3>
                       <p className="udb-plan-desc">Full access to the 30-level interactive typing lessons</p>
                     </div>
                     <div className="udb-price-display">
                       <span className="udb-mrp">M.R.P. <span>₹{completeOriginal}</span></span>
                       <div className="udb-price-row">
                         <span className="udb-currency">₹</span>
                         <span className="udb-amount">{completePrice}</span>
                         <span className="udb-period">{formatPeriodSuffix(completeMonths)}</span>
                       </div>
                       {completeOriginal > completePrice && (
                         <span className="udb-savings" style={{ color: '#2563eb' }}>You Save ₹{completeOriginal - completePrice}!</span>
                       )}
                     </div>
                     <ul className="udb-plan-features">
                       <li><FontAwesomeIcon icon={faCheck} /> Full Access to all 30 Interactive Practice Levels</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Interactive Hands Guide overlays</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Programmatic click sounds feedback</li>
                       <li><FontAwesomeIcon icon={faCheck} /> TypingHub certificate with QR verification</li>
                       <li><FontAwesomeIcon icon={faCheck} /> {formatAccessPeriod(completeMonths)} unlimited access to course</li>
                     </ul>
                     <button type="button" className="udb-btn btn-primary" onClick={() => completePlan && handleCourseAction(completePlan)}>
                       {isCoursePurchased(COMPLETE_COURSE_ID) ? 'Go to Course' : 'Start Learning Now'}
                     </button>
                   </div>

                   {/* Plan 3 */}
                   <div className="udb-pricing-card" style={{ border: '2px solid #8e24aa' }}>
                     {allAccessOriginal > allAccessPrice && (
                       <span className="udb-pricing-discount-badge" style={{ backgroundColor: '#8e24aa' }}>Save {discountPercent(allAccessOriginal, allAccessPrice)}%</span>
                     )}
                     <div className="udb-plan-header">
                       <span className="faq-pill" style={{ marginBottom: '6px', backgroundColor: '#faf5ff', color: '#8e24aa', border: '1px solid #e9d5ff' }}>ULTIMATE PASS</span>
                       <h3>All Courses Access Pass</h3>
                       <p className="udb-plan-desc">Ultimate premium pass to access everything on TypingHub</p>
                     </div>
                     <div className="udb-price-display">
                       <span className="udb-mrp">M.R.P. <span>₹{allAccessOriginal}</span></span>
                       <div className="udb-price-row">
                         <span className="udb-currency">₹</span>
                         <span className="udb-amount">{allAccessPrice}</span>
                         <span className="udb-period">{formatPeriodSuffix(allAccessMonths)}</span>
                       </div>
                       {allAccessOriginal > allAccessPrice && (
                         <span className="udb-savings" style={{ color: '#8e24aa' }}>You Save ₹{allAccessOriginal - allAccessPrice}!</span>
                       )}
                     </div>
                     <ul className="udb-plan-features">
                       <li><FontAwesomeIcon icon={faCheck} /> Access to ALL 20+ Govt Exam Mock Test Courses</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Complete 30-Level Touch Typing Course Pass</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Advanced Speed &amp; Error Diagnostic Engine</li>
                       <li><FontAwesomeIcon icon={faCheck} /> TypingHub Completion Certificate Included</li>
                       <li><FontAwesomeIcon icon={faCheck} /> {formatAccessPeriod(allAccessMonths)} full unlimited access &amp; support</li>
                     </ul>
                     <button type="button" className="udb-btn btn-outline" style={{ borderColor: '#8e24aa', color: '#8e24aa' }} onClick={() => {
                       if (!allAccessPlan) return;
                       if (isCoursePurchased(ALL_ACCESS_COURSE_ID)) navigate(getCourseRoute(ALL_ACCESS_COURSE_ID));
                       else handleEnrollNow(allAccessPlan);
                     }}>
                       {isCoursePurchased(ALL_ACCESS_COURSE_ID) ? 'Go to Courses' : 'Get All Access'}
                     </button>
                   </div>
                 </div>
              </section>

              {/* Plan Comparison Section — Standalone Clean Card Layout */}
              <section className="resources-section-clean" style={{ marginTop: '16px' }}>
                <h2 className="home-section-heading">
                  <FontAwesomeIcon icon={faTasks} className="home-section-icon" style={{ color: '#2563eb' }} />
                  Plan Comparison Details
                </h2>
                <p className="home-section-subtext">Detailed feature comparison across our three budget-friendly subscriptions</p>

                <div className="tcl-pricing-comparison-table-wrap" style={{ border: 'none', boxShadow: 'none', padding: 0, marginTop: 0 }}>
                  <table className="tcl-pricing-comparison-table">
                    <thead>
                      <tr>
                        <th>Feature Details</th>
                        <th>Single Exam Plan (₹{examPlan.samePrice ? examPlan.minPrice : `${examPlan.minPrice}+`})</th>
                        <th>Complete Course (₹{completePrice})</th>
                        <th>All Access Pass (₹{allAccessPrice})</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Validity Period</td>
                        <td><span className="tcl-cell-yes">{examPlan.sameMonths ? `${formatAccessPeriod(examPlan.minMonths)} access` : `${examPlan.minMonths}–${examPlan.maxMonths} months`}</span></td>
                        <td><span className="tcl-cell-yes">{formatAccessPeriod(completeMonths)} access</span></td>
                        <td><span className="tcl-cell-yes-premium">{formatAccessPeriod(allAccessMonths)} access</span></td>
                      </tr>
                      <tr>
                        <td>Targeted Exam Mock Tests</td>
                        <td><span className="tcl-cell-yes">1 Selected Exam</span></td>
                        <td><span className="tcl-cell-no">—</span></td>
                        <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> All 20+ Exams</span></td>
                      </tr>
                      <tr>
                        <td>Touch Typing Course</td>
                        <td><span className="tcl-cell-no">—</span></td>
                        <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> 30-Level Course</span></td>
                        <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> 30-Level Course</span></td>
                      </tr>
                      <tr>
                        <td>Accuracy Diagnostics</td>
                        <td><span className="tcl-cell-yes">Basic Stats Report</span></td>
                        <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> Key-wise Reports</span></td>
                        <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> Full Diagnostic Suite</span></td>
                      </tr>
                      <tr>
                        <td>Verified Certificate PDF</td>
                        <td><span className="tcl-cell-no">—</span></td>
                        <td><span className="tcl-cell-yes"><FontAwesomeIcon icon={faCheck} /> QR Certificate</span></td>
                        <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> QR Certificate</span></td>
                      </tr>
                      <tr>
                        <td>Priority Mentor Support</td>
                        <td><span className="tcl-cell-yes">Standard Support</span></td>
                        <td><span className="tcl-cell-yes">Standard Support</span></td>
                        <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> Priority support (1 working day)</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Frequently Asked Questions */}
              <section className="faq-section-clean" style={{ marginTop: '16px' }}>
                <h2 className="home-section-heading">
                  <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
                  Frequently Asked Questions
                </h2>
                <p className="home-section-subtext">Quick answers to common queries regarding course access, validity, and features.</p>

                <div className="faq-grid-clean">
                  <div className="faq-card-clean">
                    <div className="faq-card-header">
                      <span className="faq-pill">VALIDITY</span>
                      <h3>Course validity kitni hai?</h3>
                    </div>
                    <p className="faq-answer-clean">
                      {validityFaqCopy(examPlan, completePlan, allAccessPlan)}
                    </p>
                  </div>

                  <div className="faq-card-clean">
                    <div className="faq-card-header">
                      <span className="faq-pill">MOCK TESTS</span>
                      <h3>Mock tests kitne hain?</h3>
                    </div>
                    <p className="faq-answer-clean">
                      Har course mein 50+ real exam pattern mock tests hain (SSC, RRB, Court, Police) regular updates ke sath.
                    </p>
                  </div>

                  <div className="faq-card-clean">
                    <div className="faq-card-header">
                      <span className="faq-pill">MOBILE APP</span>
                      <h3>Mobile app available hai?</h3>
                    </div>
                    <p className="faq-answer-clean">
                      Haan, aap TypingHub browser portal aur mobile web app dono platforms par typing practice kar sakte hain.
                    </p>
                  </div>

                  <div className="faq-card-clean">
                    <div className="faq-card-header">
                      <span className="faq-pill">PAYMENT</span>
                      <h3>Payment options kya hain?</h3>
                    </div>
                    <p className="faq-answer-clean">
                      Aap UPI (GPay, PhonePe, Paytm), Credit Card, Debit Card ya Net Banking se secure payment kar sakte hain.
                    </p>
                  </div>

                  <div className="faq-card-clean">
                    <div className="faq-card-header">
                      <span className="faq-pill">TARGET SPEED</span>
                      <h3>Speed target kitna hai?</h3>
                    </div>
                    <p className="faq-answer-clean">
                      30–40 WPM speed target with 95%+ accuracy guarantee for all major government typing examination standards.
                    </p>
                  </div>

                  <div className="faq-card-clean">
                    <div className="faq-card-header">
                      <span className="faq-pill">CERTIFICATE</span>
                      <h3>Certificate kaise milta hai?</h3>
                    </div>
                    <p className="faq-answer-clean">
                      Course test complete hone par instant downloadable PDF certificate milta hai unique verification QR code ke sath.
                    </p>
                  </div>
                </div>
              </section>

              {/* Community Study Groups */}
              <section className="achievements-section-clean" style={{ marginTop: '16px' }}>
                <h2 className="home-section-heading">
                  <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" style={{ color: '#2563eb' }} />
                  Join Government Exam Typing Aspirants
                </h2>
                <p className="home-section-subtext">Connect with thousands of candidates preparing for SSC, RRB, and State Typing exams.</p>

                <div className="lt-groups-grid-clean" style={{ marginTop: '16px' }}>
                  <div className="lt-group-card-clean telegram">
                    <div className="lt-group-icon-clean telegram">
                      <FontAwesomeIcon icon={faRocket} />
                    </div>
                    <div className="lt-group-text-clean">
                      <h3>Telegram Official Channel</h3>
                      <p>Daily passage PDFs, exam updates, speed tips &amp; aspirant group support.</p>
                    </div>
                    <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn telegram">
                      Join Telegram
                    </a>
                  </div>

                  <div className="lt-group-card-clean whatsapp">
                    <div className="lt-group-icon-clean whatsapp">
                      <FontAwesomeIcon icon={faShieldAlt} />
                    </div>
                    <div className="lt-group-text-clean">
                      <h3>WhatsApp Official Channel</h3>
                      <p>Daily practice reminders, result notifications &amp; quick resolution support.</p>
                    </div>
                    <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn whatsapp">
                      Join WhatsApp
                    </a>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* My Courses */}
          {currentView === 'my-courses' && (
            <section className="udb-section">
              <div className="udb-section-header">
                <div className="udb-section-header-text">
                  <h2 className="udb-section-title">My Enrolled Courses</h2>
                  <p className="udb-section-subtitle">Continue your learning journey. <Link to="/request-a-course">Can&apos;t find the course you need? Request a course</Link></p>
                </div>
              </div>

              {/* 🎓 Course Completion Certificate Claim Card */}
              {isCompleteCourseFinished && (
                <div className="udb-cert-claim">
                  <div className="udb-cert-claim-left">
                    <div className="udb-cert-claim-icon">
                      <FontAwesomeIcon icon={faAward} />
                    </div>
                    <div>
                      <span className="udb-cert-claim-eyebrow">Course completed</span>
                      <h3>Complete Touch Typing Course</h3>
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
                    onAction={(selected) => {
                      if (isCourseExpired(selected.id)) handleEnrollNow(selected);
                      else navigate(getCourseRoute(selected.id));
                    }}
                  />
                ))}
              </div>

              {filteredEnrolled.length === 0 && (
                <div className="udb-no-results">
                  <span className="udb-empty-icon"><FontAwesomeIcon icon={faGraduationCap} /></span>
                  <h3 className="udb-empty-title">No enrolled courses yet</h3>
                  <p>Enrol in a course and it will appear here with your progress and validity.</p>
                  <button className="udb-action-btn" onClick={() => setCurrentView('home')}>
                    <FontAwesomeIcon icon={faGraduationCap} />
                    Browse Courses
                  </button>
                </div>
              )}
            </section>
          )}

        </main>

        {/* ── Modals ── */}

        {/* View Profile */}
        {showViewProfileModal && (
          <div className="udb-modal-overlay" onClick={() => setShowViewProfileModal(false)}>
            <div className="udb-modal" onClick={e => e.stopPropagation()}>
              <div className="udb-modal-head">
                <h3>View Profile</h3>
                <button className="udb-modal-close" onClick={() => setShowViewProfileModal(false)}>
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              <div className="udb-modal-body">
                <div className="udb-profile-info">
                  <div className="udb-info-row"><label>Name</label><span>{user?.name || 'User'}</span></div>
                  <div className="udb-info-row"><label>Email / Mobile</label><span>{user?.email || user?.mobile || 'Not provided'}</span></div>
                  <div className="udb-info-row"><label>Member Since</label><span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : 'January 2024'}</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Change Password */}
        {showChangePasswordModal && (
          <div className="udb-modal-overlay" onClick={() => setShowChangePasswordModal(false)}>
            <div className="udb-modal" onClick={e => e.stopPropagation()}>
              <div className="udb-modal-head">
                <h3>Change Password</h3>
                <button className="udb-modal-close" onClick={() => setShowChangePasswordModal(false)}>
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              <div className="udb-modal-body">
                <form className="udb-form" onSubmit={handlePasswordChange}>
                  {passwordError && (
                    <div style={{ padding: '10px', marginBottom: '10px', background: '#fee', color: '#c33', borderRadius: '4px', fontSize: '13px' }}>
                      {passwordError}
                    </div>
                  )}
                  {passwordSuccess && (
                    <div style={{ padding: '10px', marginBottom: '10px', background: '#efe', color: '#3a3', borderRadius: '4px', fontSize: '13px' }}>
                      {passwordSuccess}
                    </div>
                  )}
                  <div className="udb-form-field">
                    <FontAwesomeIcon icon={faLock} className="udb-field-icon" />
                    <input 
                      type="password" 
                      placeholder="Current Password" 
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
                      placeholder="New Password" 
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
                      autoComplete="new-password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                      required 
                    />
                  </div>
                  <button type="submit" className="udb-submit-btn">Update Password</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Help */}
        {showHelpModal && (
          <div className="udb-modal-overlay" onClick={() => setShowHelpModal(false)}>
            <div className="udb-modal" onClick={e => e.stopPropagation()}>
              <div className="udb-modal-head">
                <h3>Help & Support</h3>
                <button className="udb-modal-close" onClick={() => setShowHelpModal(false)}>
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              <div className="udb-modal-body">
                <div className="udb-info-row"><label>Email</label><span>support@typinghub.in</span></div>
                <div className="udb-info-row" style={{ marginTop: 8 }}><label>Telegram</label><span>@TypingHubOfficial</span></div>
                <p style={{ marginTop: 16, fontSize: 13, color: '#475569' }}>We respond within 24 hours on working days via email or Telegram.</p>
              </div>
            </div>
          </div>
        )}

        {/* Terms */}
        {showTermsModal && (
          <div className="udb-modal-overlay" onClick={() => setShowTermsModal(false)}>
            <div className="udb-modal" onClick={e => e.stopPropagation()}>
              <div className="udb-modal-head">
                <h3>Terms & Conditions</h3>
                <button className="udb-modal-close" onClick={() => setShowTermsModal(false)}>
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              </div>
              <div className="udb-modal-body udb-terms">
                <h4>1. Account Terms</h4>
                <p>By creating an account, you agree to our terms of service and privacy policy.</p>
                <h4>2. Course Access</h4>
                <p>Course access lasts for the validity shown at checkout and stored on that purchase. Later catalog price or validity changes do not shorten an existing entitlement.</p>
                <h4>3. Payment Terms</h4>
                <p>All payments are secure and processed through our payment gateway.</p>
                <h4>4. Refund Policy</h4>
                <p>Eligible course purchases can be refunded within 7 days, subject to our refund policy.</p>
              </div>
            </div>
          </div>
        )}

        {/* Payment */}
        <CourseCheckoutModal
          isOpen={showPaymentModal}
          onClose={handleClosePaymentModal}
          course={selectedCourse}
          onSuccess={() => {
            setShowPaymentModal(false);
            setSelectedCourse(null);
            alert('🎉 Enrollment Successful!');
          }}
        />

        {/* 🎓 Official Course Completion Certificate Modal */}
        <CourseCertificateModal
          isOpen={showCourseCertModal}
          onClose={() => setShowCourseCertModal(false)}
          courseData={{
            courseId: 'complete-typing-course',
            courseName: 'Complete Touch Typing Course',
            totalModules: 30,
            userName: user?.name || ''
          }}
        />

      </div>
    </>
  );
};

export default Dashboard;

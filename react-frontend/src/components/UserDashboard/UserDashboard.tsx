import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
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
  const { purchasedCourses, isCoursePurchased, purchaseCourse } = useCourse();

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

  const handleCourseAction = (course: any) => {
    if (isCoursePurchased(course.id)) {
      const purchasedCourse = purchasedCourses.find(c => c.id === course.id);
      if (purchasedCourse && purchasedCourse.expiryDate) {
        const expiryDate = new Date(purchasedCourse.expiryDate);
        const today = new Date();
        if (expiryDate < today) {
          handleEnrollNow(course);
          return;
        }
      }
      navigate(`/courses/${course.id}`);
    } else {
      handleEnrollNow(course);
    }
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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', fontFamily: "'Roboto Serif', serif" }}>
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
                <div className="udb-no-results">Loading your orders...</div>
              ) : userOrders.length === 0 ? (
                <div className="udb-no-results">
                  <FontAwesomeIcon icon={faBox} style={{ fontSize: 32, color: '#cbd5e1', display: 'block', margin: '0 auto 10px' }} />
                  <p>You haven't placed any TypeGear store orders yet.</p>
                  <button className="udb-action-btn" style={{ marginTop: 10 }} onClick={() => navigate('/typegear')}>Explore TypeGear Store</button>
                </div>
              ) : (
                <div className="user-orders-list" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {userOrders.map(order => (
                    <div key={order.orderId} style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: '0 2px 8px rgba(15,23,42,0.04)', fontFamily: "'Roboto Serif', serif !important" }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: 10 }}>
                        <div>
                          <strong style={{ color: '#2563eb', fontFamily: 'monospace', fontSize: 15 }}>{order.orderId}</strong>
                          <span style={{ fontSize: 12, color: '#64748b', marginLeft: 10 }}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</span>
                        </div>
                        <span className={`status-badge status-${order.orderStatus.toLowerCase().replace(/\s+/g, '-')}`} style={{ padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 800, fontFamily: "'Roboto Serif', serif !important" }}>
                          ● {order.orderStatus}
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                        <div>
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#334155', marginBottom: 6 }}>Order Items:</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {order.items.map((it: any, idx: number) => (
                              <div key={idx} style={{ fontSize: 12.5, color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
                                <span>• {it.product?.title || 'TypeGear Item'} (x{it.quantity})</span>
                                <strong style={{ color: '#0f172a' }}>₹{(it.price * it.quantity).toLocaleString('en-IN')}</strong>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div style={{ fontSize: 12.5, color: '#475569', display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div><strong>Deliver To:</strong> {order.shippingAddress?.fullName}, {order.shippingAddress?.city} ({order.shippingAddress?.pincode})</div>
                          <div>
                            <strong>Payment Status: </strong>
                            <span style={{ color: order.paymentStatus === 'Paid' ? '#15803d' : '#d97706', fontWeight: 800 }}>
                              {order.paymentMethod} ({order.paymentStatus})
                            </span>
                          </div>
                          {order.courierPartner && (
                            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: 8, borderRadius: 8, color: '#15803d', marginTop: 2 }}>
                              <FontAwesomeIcon icon={faTruck} style={{ color: '#16a34a', marginRight: 6 }} />
                              Courier: <strong>{order.courierPartner}</strong> {order.trackingNumber ? `(AWB: ${order.trackingNumber})` : ''}
                              {/* Scheme-checked: trackingUrl is entered by an
                                  administrator and rendered into an href, so a
                                  `javascript:` value would run on click. */}
                              {isSafeExternalUrl(order.trackingUrl) && (
                                <a href={safeExternalUrl(order.trackingUrl)} target="_blank" rel="noopener noreferrer" style={{ display: 'block', color: '#2563eb', fontWeight: 800, marginTop: 4 }}>
                                  Track Package Live <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: 10 }} />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Footer Total & Pay Now Button */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #cbd5e1', paddingTop: 10, marginTop: 2 }}>
                        <span style={{ fontSize: 13, color: '#64748b' }}>Total Order Amount:</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <strong style={{ fontSize: 16, color: '#0f172a', fontWeight: 800 }}>₹{order.totalAmount.toLocaleString('en-IN')}</strong>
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
                      isPurchased={isCoursePurchased(course.id)}
                      onAction={handleCourseAction}
                    />
                  ))}
                </div>

                {filteredCourses.length === 0 && (
                  <div className="udb-no-results">
                    <FontAwesomeIcon icon={faSearch} style={{ fontSize: 28, color: '#cbd5e1', display: 'block', margin: '0 auto 10px' }} />
                    <p>No courses found for "{searchTerm}"</p>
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
                  <div className="why-feature-pill-card" style={{ borderLeft: '4px solid #2563eb' }}>
                    <span className="why-pill-badge" style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>EXAM SOFTWARE</span>
                    <h4>Real Exam Interface</h4>
                    <p>Practice on the exact software layout used in SSC, RRB, and state government typing exams.</p>
                  </div>

                  <div className="why-feature-pill-card" style={{ borderLeft: '4px solid #16a34a' }}>
                    <span className="why-pill-badge" style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>LIVE ANALYTICS</span>
                    <h4>Live Progress Tracking</h4>
                    <p>Monitor WPM speed, net accuracy percentage, and key-wise error trends with real-time reports.</p>
                  </div>

                  <div className="why-feature-pill-card" style={{ borderLeft: '4px solid #ea580c' }}>
                    <span className="why-pill-badge" style={{ background: '#fff7ed', color: '#ea580c', border: '1px solid #ffedd5' }}>CERTIFICATION</span>
                    <h4>Verified Certificate</h4>
                    <p>Earn official typing certificates with unique verification QR codes to enhance your candidate resume.</p>
                  </div>

                  <div className="why-feature-pill-card" style={{ borderLeft: '4px solid #9333ea' }}>
                    <span className="why-pill-badge" style={{ background: '#faf5ff', color: '#9333ea', border: '1px solid #e9d5ff' }}>100% REFUND</span>
                    <h4>7-Day Money Back</h4>
                    <p>Not satisfied with your course? Get a 100% full refund within 7 days — no hassle, no questions asked.</p>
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
                     <span className="udb-pricing-discount-badge">Save 68%</span>
                     <div className="udb-plan-header">
                       <span className="faq-pill" style={{ marginBottom: '6px' }}>SINGLE EXAM</span>
                       <h3>Individual Exam Plan</h3>
                       <p className="udb-plan-desc">Targeted practice for one selected government exam course</p>
                     </div>
                     <div className="udb-price-display">
                       <span className="udb-mrp">M.R.P. <span>₹249</span></span>
                       <div className="udb-price-row">
                         <span className="udb-currency">₹</span>
                         <span className="udb-amount">79</span>
                         <span className="udb-period">/ 6 months</span>
                       </div>
                       <span className="udb-savings">You Save ₹170!</span>
                     </div>
                     <ul className="udb-plan-features">
                       <li><FontAwesomeIcon icon={faCheck} /> 1 Specific Exam Course (SSC / RRB / Court / Police)</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Exam-specific Mock Practice Tests</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Detailed Speed &amp; Accuracy Diagnostic Reports</li>
                       <li><FontAwesomeIcon icon={faCheck} /> 6 Months Access to Chosen Course</li>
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
                     <span className="udb-pricing-discount-badge bg-orange">Save 66%</span>
                     <div className="udb-plan-header">
                       <span className="faq-pill" style={{ marginBottom: '6px', backgroundColor: '#eff6ff', color: '#2563eb' }}>FULL COURSE</span>
                       <h3>Complete Typing Course</h3>
                       <p className="udb-plan-desc">Full access to the 30-level interactive typing lessons</p>
                     </div>
                     <div className="udb-price-display">
                       <span className="udb-mrp">M.R.P. <span>₹599</span></span>
                       <div className="udb-price-row">
                         <span className="udb-currency">₹</span>
                         <span className="udb-amount">199</span>
                         <span className="udb-period">/ 1 year</span>
                       </div>
                       <span className="udb-savings" style={{ color: '#2563eb' }}>You Save ₹400!</span>
                     </div>
                     <ul className="udb-plan-features">
                       <li><FontAwesomeIcon icon={faCheck} /> Full Access to all 30 Interactive Practice Levels</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Interactive Hands Guide overlays</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Programmatic click sounds feedback</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Official verified QR certificate included</li>
                       <li><FontAwesomeIcon icon={faCheck} /> 1 Year Unlimited Access to course</li>
                     </ul>
                     <button type="button" className="udb-btn btn-primary" onClick={() => handleCourseAction({
                       id: 'complete-typing-course',
                       title: 'Complete Typing Course',
                       description: 'Full access to the 30-level interactive typing lessons',
                       priceNumeric: 199,
                       price: '₹199',
                       originalPrice: 599,
                       validityMonths: 12,
                       category: 'Course',
                       color: '#2563eb',
                       icon: faKeyboard,
                       features: []
                     })}>
                       {isCoursePurchased('complete-typing-course') ? 'Go to Course' : 'Start Learning Now'}
                     </button>
                   </div>

                   {/* Plan 3 */}
                   <div className="udb-pricing-card" style={{ border: '2px solid #8e24aa' }}>
                     <span className="udb-pricing-discount-badge" style={{ backgroundColor: '#8e24aa' }}>Save 67%</span>
                     <div className="udb-plan-header">
                       <span className="faq-pill" style={{ marginBottom: '6px', backgroundColor: '#faf5ff', color: '#8e24aa', border: '1px solid #e9d5ff' }}>ULTIMATE PASS</span>
                       <h3>All Courses Access Pass</h3>
                       <p className="udb-plan-desc">Ultimate premium pass to access everything on TypingHub</p>
                     </div>
                     <div className="udb-price-display">
                       <span className="udb-mrp">M.R.P. <span>₹899</span></span>
                       <div className="udb-price-row">
                         <span className="udb-currency">₹</span>
                         <span className="udb-amount">299</span>
                         <span className="udb-period">/ 1 year</span>
                       </div>
                       <span className="udb-savings" style={{ color: '#8e24aa' }}>You Save ₹600!</span>
                     </div>
                     <ul className="udb-plan-features">
                       <li><FontAwesomeIcon icon={faCheck} /> Access to ALL 20+ Govt Exam Mock Test Courses</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Complete 30-Level Touch Typing Course Pass</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Advanced Speed &amp; Error Diagnostic Engine</li>
                       <li><FontAwesomeIcon icon={faCheck} /> Official Verified Certificate Included</li>
                       <li><FontAwesomeIcon icon={faCheck} /> 1 Year Full Unlimited Access &amp; Support</li>
                     </ul>
                     <button type="button" className="udb-btn btn-outline" style={{ borderColor: '#8e24aa', color: '#8e24aa' }} onClick={() => handleCourseAction({
                       id: 'all-courses-access',
                       title: 'All Courses Access Pass',
                       description: 'Ultimate premium pass to access everything on TypingHub',
                       priceNumeric: 299,
                       price: '₹299',
                       originalPrice: 899,
                       validityMonths: 12,
                       category: 'Pass',
                       color: '#8e24aa',
                       icon: faBox,
                       features: []
                     })}>
                       {isCoursePurchased('all-courses-access') ? 'Go to Course' : 'Get All Access'}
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
                        <th>Single Exam Plan (₹79)</th>
                        <th>Complete Course (₹199)</th>
                        <th>All Access Pass (₹299)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Validity Period</td>
                        <td><span className="tcl-cell-yes">6 Months Access</span></td>
                        <td><span className="tcl-cell-yes">12 Months Access</span></td>
                        <td><span className="tcl-cell-yes-premium">12 Months Access</span></td>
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
                        <td><span className="tcl-cell-yes-premium"><FontAwesomeIcon icon={faCheck} /> 24/7 Priority Support</span></td>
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
                      Single exam courses ki validity 6 months hai, Complete Typing course ki validity 1 year hai full access ke sath.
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
                  <p className="udb-section-subtitle">Continue your learning journey</p>
                </div>
              </div>

              {/* 🎓 Course Completion Certificate Claim Card */}
              {isCompleteCourseFinished && (
                <div style={{
                  background: 'linear-gradient(135deg, #0a192f 0%, #1e3a8a 100%)',
                  borderRadius: '12px',
                  padding: '20px 24px',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px',
                  marginBottom: '24px',
                  border: '1px solid #c5a059',
                  boxShadow: '0 4px 16px rgba(10, 25, 47, 0.12)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      background: 'rgba(197, 160, 89, 0.25)',
                      border: '1.5px solid #c5a059',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '22px',
                      color: '#c5a059',
                      flexShrink: 0
                    }}>
                      <FontAwesomeIcon icon={faAward} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, color: '#ffffff', fontSize: '17px', fontWeight: 800 }}>
                        Complete Touch Typing Course • 100% Completed
                      </h3>
                      <p style={{ margin: '3px 0 0 0', color: '#cbd5e1', fontSize: '13px' }}>
                        Your official verified graduation certificate is available. Download PDF or PNG anytime.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCourseCertModal(true)}
                    style={{
                      background: 'linear-gradient(135deg, #c5a059 0%, #dfba73 100%)',
                      color: '#0a192f',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '11px 20px',
                      fontSize: '14px',
                      fontWeight: 700,
                      fontFamily: "'Roboto Serif', 'Georgia', serif",
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 12px rgba(197, 160, 89, 0.35)'
                    }}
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
                    onAction={() => navigate(`/courses/${course.id}`)}
                  />
                ))}
              </div>

              {filteredEnrolled.length === 0 && (
                <div className="udb-no-results">
                  <FontAwesomeIcon icon={faGraduationCap} style={{ fontSize: 28, color: '#cbd5e1', display: 'block', margin: '0 auto 10px' }} />
                  <p>No enrolled courses yet. Go to Home to explore courses.</p>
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
                <div className="udb-info-row" style={{ marginTop: 8 }}><label>Phone</label><span>1800-123-4567</span></div>
                <p style={{ marginTop: 16, fontSize: 13, color: '#475569' }}>We respond within 24 hours on all working days.</p>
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
                <p>Courses are valid for the duration specified at the time of purchase (typically 6-12 months).</p>
                <h4>3. Payment Terms</h4>
                <p>All payments are secure and processed through our payment gateway.</p>
                <h4>4. Refund Policy</h4>
                <p>Refunds are available within 7 days of purchase.</p>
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

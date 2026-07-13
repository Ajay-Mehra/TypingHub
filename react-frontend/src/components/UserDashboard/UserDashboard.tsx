import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser, faSignOutAlt, faChevronDown, faKey,
  faUserCircle, faHeadset, faFileAlt,
  faSearch, faGraduationCap, faHome,
  faTimes, faLock, faBookOpen
} from '@fortawesome/free-solid-svg-icons';
import './UserDashboard.css';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import PaymentModal from '../PaymentModal';
import CourseCard from '../CourseCard/CourseCard';
import { allCourses, Course } from '../../data/coursesData';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { purchasedCourses, isCoursePurchased, purchaseCourse } = useCourse();

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [currentView, setCurrentView] = useState<'home' | 'my-courses'>('home');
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

  // All courses from shared data source
  const filteredCourses = allCourses.filter(c =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEnrolled = purchasedCourses.filter((c: any) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCourseAction = (course: Course) => {
    if (isCoursePurchased(course.id)) {
      // Check if course is expired
      const purchasedCourse = purchasedCourses.find(c => c.id === course.id);
      if (purchasedCourse && purchasedCourse.expiryDate) {
        const expiryDate = new Date(purchasedCourse.expiryDate);
        const today = new Date();
        
        if (expiryDate < today) {
          // Course expired - show renew option
          handleEnrollNow(course);
          return;
        }
      }
      // Course valid - navigate to course
      navigate(`/courses/${course.id}`);
    } else {
      handleEnrollNow(course);
    }
  };

  const handleEnrollNow = (course: any) => {
    setSelectedCourse(course);
    setShowPaymentModal(true);
    setPaymentStatus('idle');
    setPaymentMessage('');
  };

  const handlePaymentSuccess = async () => {
    if (!selectedCourse || !user) return;
    setPaymentStatus('processing');
    try {
      const success = await purchaseCourse(selectedCourse);
      if (success) {
        setPaymentStatus('success');
        setPaymentMessage('Course purchased successfully!');
        setTimeout(() => {
          setShowPaymentModal(false);
          setSelectedCourse(null);
          setPaymentStatus('idle');
          setPaymentMessage('');
        }, 2000);
      } else {
        setPaymentStatus('error');
        setPaymentMessage('Failed to purchase course. Please try again.');
      }
    } catch {
      setPaymentStatus('error');
      setPaymentMessage('An error occurred during purchase.');
    }
  };

  const handlePaymentFailure = (error: string) => {
    setPaymentStatus('error');
    setPaymentMessage(error);
  };

  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedCourse(null);
    setPaymentStatus('idle');
    setPaymentMessage('');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    // Validation
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
      
      const response = await fetch(`${apiUrl}/user/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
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
                  <div className="udb-dropdown-divider" />
                  <button className="udb-dropdown-item" onClick={() => { setShowChangePasswordModal(true); setShowProfileDropdown(false); }}>
                    <FontAwesomeIcon icon={faKey} /> Change Password
                  </button>
                  <div className="udb-dropdown-divider" />
                  <button className="udb-dropdown-item" onClick={() => { setShowHelpModal(true); setShowProfileDropdown(false); }}>
                    <FontAwesomeIcon icon={faHeadset} /> Help & Support
                  </button>
                  <button className="udb-dropdown-item" onClick={() => { setShowTermsModal(true); setShowProfileDropdown(false); }}>
                    <FontAwesomeIcon icon={faFileAlt} /> Terms & Conditions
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

          {/* All Courses */}
          {currentView === 'home' && (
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
        <PaymentModal
          course={selectedCourse}
          isOpen={showPaymentModal}
          onClose={handleClosePaymentModal}
          onPaymentSuccess={handlePaymentSuccess}
          onPaymentFailure={handlePaymentFailure}
        />

      </div>
    </>
  );
};

export default Dashboard;

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKeyboard, faChartLine,
  faCertificate, faRocket,
  faShieldAlt, faSearch, faCheck,
  faQuestionCircle, faAward,
  faChevronDown, faUser,
  faSignOutAlt, faChevronLeft, faChevronRight,
  faClock, faFileAlt, faTrain, faGavel, faBookOpen,
  faGraduationCap, faUniversity, faUserTie, faBriefcase, faHospital, faBox,
  faStar, faGlobe, faDesktop, faDatabase, faCode, faPercent,
  faTasks, faCalculator, faLightbulb, faLock, faBell, faHeart, faFlag
} from '@fortawesome/free-solid-svg-icons';
import { Link, useNavigate } from 'react-router-dom';
import UserAuthModal from '../components/Auth/UserAuthModal';
import CourseCard from '../components/CourseCard/CourseCard';
import { CourseCheckoutModal } from '../components/Checkout/CourseCheckoutModal';
import { courseService } from '../services/courseService';
import { useAuth } from '../contexts/AuthContext';
import { useCourse } from '../contexts/CourseContext';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import '../styles/th-system.css';
import './TypingCourseLanding.css';
import { Helmet } from 'react-helmet-async';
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
} from '../utils/coursePlans';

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

const TypingCourseLanding: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);
  const [trustIndex, setTrustIndex] = useState(0);
  const [isHoveringCourses, setIsHoveringCourses] = useState(false);
  const coursesSliderRef = useRef<HTMLDivElement>(null);
  
  const [courses, setCourses] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  
  const { user, logout } = useAuth();
  const { isCoursePurchased, isCourseExpired, getPurchasedCourse } = useCourse();
  const navigate = useNavigate();

  const handleAuthClose = useCallback(() => setIsAuthModalOpen(false), []);
  const handleSignUpClick = useCallback(() => { setAuthMode('register'); setIsAuthModalOpen(true); }, []);
  const handleLoginClick = useCallback(() => { setAuthMode('login'); setIsAuthModalOpen(true); }, []);

  // Course categories mapping matching data/coursesData.ts
  const courseCategories = [
    { id: 'all', name: 'All Courses', icon: faGlobe },
    { id: 'Complete', name: 'Complete Course', icon: faKeyboard },
    { id: 'SSC', name: 'SSC Exams', icon: faFileAlt },
    { id: 'Railway', name: 'Railway NTPC', icon: faTrain },
    { id: 'Court', name: 'High Court', icon: faAward },
    { id: 'Police', name: 'Police Exams', icon: faShieldAlt }
  ];

  const TRUST_PERKS = [
    { icon: faKeyboard, text: "TCS iON Standard Layouts" },
    { icon: faAward, text: "Instant Download Certificate" },
    { icon: faShieldAlt, text: "7-Day Refund Window — Eligibility Applies" }
  ];

  // Auto-switching trust index timer
  useEffect(() => {
    const trustTimer = setInterval(() => {
      setTrustIndex(prev => (prev + 1) % TRUST_PERKS.length);
    }, 3000);
    return () => clearInterval(trustTimer);
  }, []);

  // Map category to FontAwesome icon and format prices for backward compatibility
  const mapCourseData = (rawCourses: any[]) => {
    return rawCourses.map((c: any) => {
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
        _id: c._id,
        icon,
        title: c.title,
        description: c.description,
        price: `₹${c.discountedPrice}`,
        priceNumeric: c.discountedPrice,
        originalPrice: c.originalPrice,
        validityMonths: c.validityMonths,
        category: c.category,
        color: c.color || '#1976d2',
        featured: c.featured,
        features: c.features || []
      };
    });
  };

  // Fetch courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoadingCourses(true);
        const data = await courseService.getAllCourses();
        setCourses(mapCourseData(data));
      } catch (err) {
        console.error('Error fetching courses:', err);
      } finally {
        setLoadingCourses(false);
      }
    };
    fetchCourses();
  }, []);

  // Scroll handler for courses carousel
  const scrollSlider = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -326 : 326;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Auto scroll courses carousel logic
  useEffect(() => {
    if (isHoveringCourses) return;
    const autoScrollTimer = setInterval(() => {
      if (coursesSliderRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = coursesSliderRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          coursesSliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          coursesSliderRef.current.scrollBy({ left: 326, behavior: 'smooth' });
        }
      }
    }, 4000);
    return () => clearInterval(autoScrollTimer);
  }, [isHoveringCourses]);

  // Close account dropdown on click outside
  useEffect(() => {
    const closeDropdown = () => setIsAccountDropdownOpen(false);
    window.addEventListener('click', closeDropdown);
    return () => window.removeEventListener('click', closeDropdown);
  }, []);

  // Filter only featured courses, then apply category and search
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const [selectedCheckoutCourse, setSelectedCheckoutCourse] = useState<any>(null);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  const examPlan = summarizeExamPlans(courses);
  const completePlan = courses.find((course) => course.id === COMPLETE_COURSE_ID);
  const allAccessPlan = courses.find((course) => course.id === ALL_ACCESS_COURSE_ID);
  const completePrice = completePlan ? getCatalogPrice(completePlan) : 199;
  const completeOriginal = Number(completePlan?.originalPrice || 599);
  const completeMonths = Number(completePlan?.validityMonths || 12);
  const allAccessPrice = allAccessPlan ? getCatalogPrice(allAccessPlan) : 299;
  const allAccessOriginal = Number(allAccessPlan?.originalPrice || 899);
  const allAccessMonths = Number(allAccessPlan?.validityMonths || 12);

  const courseFaqs = [
    { topic: 'Validity', q: 'Course validity kitni hai?', a: validityFaqCopy(examPlan, completePlan, allAccessPlan) },
    { topic: 'Mock Tests', q: 'Mock tests kitne hain?', a: 'Har exam course mein us exam ke pattern par 100+ premium passages aur timed mocks milte hain. Dashboard par jo list hai wahi live set hai.' },
    { topic: 'Mobile', q: 'Kya phone par practice ho sakti hai?', a: 'Alag app nahi hai; TypingHub browser mein chalta hai, phone aur tablet par bhi. Asli exam full-size keyboard par hota hai, isliye USB ya OTG keyboard lagakar practice karein.' },
    { topic: 'Payment', q: 'Payment options kya hain?', a: 'Aap UPI (GPay, PhonePe, Paytm), Credit Card, Debit Card ya Net Banking se secure payment kar sakte hain.' },
    { topic: 'Target Speed', q: 'Speed target kitna hai?', a: 'Speed target aapke notice pe depend karta hai (jaise CHSL 35/30 WPM, CGL DEST 2,000 key depressions / 15 min). Hum guarantee nahi dete — practice aur us exam ke rules matter karte hain.' },
    { topic: 'Certificate', q: 'Certificate kaise milta hai?', a: 'Course test complete hone par downloadable PDF certificate milta hai, unique verification QR code ke saath. Ye government certificate nahi hai.' },
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "Government Exam Typing Course",
    "description": "Comprehensive typing course for SSC, RRB, Police and other government exam preparation.",
    "provider": { "@type": "Organization", "name": "TypingHub", "url": "https://typinghub.in" },
    "offers": {
      "@type": "Offer",
      "price": String(examPlan.minPrice),
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock",
      "validFrom": "2026-01-01"
    },
    "hasCourseInstance": {
      "@type": "CourseInstance",
      "courseMode": "Online",
      "courseWorkload": "PT30M"
    }
  };

  const handleCourseAction = (course: any) => {
    if (isCoursePurchased(course.id)) {
      navigate(getCourseRoute(course.id));
      return;
    }

    if (!user) {
      setAuthMode('login');
      setIsAuthModalOpen(true);
      sessionStorage.setItem('intendedCourseId', course.id);
      return;
    }
    setSelectedCheckoutCourse(course);
    setIsCheckoutModalOpen(true);
  };

  const handlePricingPlanPurchase = (planId: string) => {
    if (user?.role === 'super_admin') {
      navigate('/user/dashboard');
      return;
    }

    if (planId === 'individual-exam') {
      const element = document.getElementById('courses-list-section');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const targetId = planId === 'complete-typing' ? COMPLETE_COURSE_ID : planId;

    if (isCoursePurchased(targetId)) {
      navigate(getCourseRoute(targetId));
      return;
    }

    if (!user) {
      setAuthMode('login');
      setIsAuthModalOpen(true);
      sessionStorage.setItem('intendedCourseId', targetId);
      return;
    }

    const selected = courses.find((course) => course.id === targetId);
    if (selected) {
      setSelectedCheckoutCourse(selected);
      setIsCheckoutModalOpen(true);
    }
  };

  useEffect(() => {
    if (!user || courses.length === 0) return;
    const intended = sessionStorage.getItem('intendedCourseId');
    if (!intended) return;

    if (intended === 'individual-exam') {
      sessionStorage.removeItem('intendedCourseId');
      document.getElementById('courses-list-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const targetId = intended === 'complete-typing' ? COMPLETE_COURSE_ID : intended;
    if (isCoursePurchased(targetId)) {
      sessionStorage.removeItem('intendedCourseId');
      return;
    }

    const selected = courses.find((course) => course.id === targetId);
    if (selected) {
      sessionStorage.removeItem('intendedCourseId');
      setSelectedCheckoutCourse(selected);
      setIsCheckoutModalOpen(true);
    }
  }, [user, courses, isCoursePurchased]);

  return (
    <>
      <Helmet>
        <title>Government Exam Typing Course | SSC, RRB Typing Training</title>
        <meta name="description" content="Master typing for government exams with our comprehensive course. Expert-led training for SSC-CGL, CHSL, RRB-NTPC with real exam patterns in Hindi & English." />
        <meta name="keywords" content="typing course, government exam typing, SSC typing training, RRB typing course, Hindi typing course, English typing course, typing certification" />
        <link rel="canonical" href="https://typinghub.in/typing-course" />
        
        <meta property="og:title" content="Government Exam Typing Course | SSC, RRB Training" />
        <meta property="og:description" content="Structured typing practice for government exams. Real exam patterns, comprehensive practice, and certification." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://typinghub.in/typing-course" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Government Exam Typing Course" />
        <meta name="twitter:description" content="Expert-led typing training for government exams. SSC, RRB patterns." />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        
        <meta name="robots" content="index, follow" />
        <meta name="language" content="English" />
        <meta name="revisit-after" content="1 days" />
        <meta name="author" content="TypingHub" />

        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <UserAuthModal
        isOpen={isAuthModalOpen}
        onClose={handleAuthClose}
        modalType={authMode}
      />

      <CourseCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        course={selectedCheckoutCourse}
        onSuccess={() => {
          setIsCheckoutModalOpen(false);
          alert('🎉 Enrollment Successful! Redirecting to your Dashboard...');
          navigate('/user/dashboard');
        }}
      />

      <div id="typing-course-page" className="typing-course-landing">
        
        {/* Amazon-Style Top Bar & Categories Navigation */}
        <div className="tcl-store-header-wrap">
          {/* Top Main Navigation Bar */}
          <div className="tcl-top-bar">
            <div className="tcl-top-bar-inner">
              {/* Left: Location Widget / Exam standards badge */}
              <div className="tcl-location-box" title="Prepare for Government Exams">
                <FontAwesomeIcon icon={faAward} className="tcl-location-icon" />
                <div className="tcl-location-text">
                  <span className="tcl-subtext">Government Exam Standards</span>
                  <strong className="tcl-maintext">Exam Skills Preparation</strong>
                </div>
              </div>

              {/* Center: Integrated Merged Search Bar with Category Dropdown */}
              <div className="tcl-search-container">
                <select 
                  className="tcl-category-dropdown"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Select course category"
                >
                  {courseCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Search premium courses — SSC CGL, RRB NTPC Mock Tests, Complete Masterclass..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="tcl-search-input"
                />

                {searchTerm && (
                  <button type="button" className="tcl-clear-search" onClick={() => setSearchTerm('')}>×</button>
                )}

                <button type="button" className="tcl-search-submit-btn" title="Search Courses">
                  <FontAwesomeIcon icon={faSearch} />
                </button>
              </div>

              {/* Right: Account Widget */}
              <div className="tcl-right-actions">
                {user ? (
                  <div className="tcl-account-dropdown-wrap" onClick={e => e.stopPropagation()}>
                    <button 
                      type="button"
                      className="tcl-action-btn account-btn" 
                      onClick={() => setIsAccountDropdownOpen(!isAccountDropdownOpen)}
                      title="My Profile Options & Progress"
                    >
                      <span className="tcl-subtext">Hello, {user.name?.split(' ')[0] || 'User'}</span>
                      <strong className="tcl-maintext">
                        My Account <FontAwesomeIcon icon={faChevronDown} style={{ fontSize: 10, marginLeft: 4 }} />
                      </strong>
                    </button>

                    {isAccountDropdownOpen && (
                      <div className="tcl-account-dropdown">
                        <div className="dropdown-user-header">
                          <strong>{user.name || 'User Candidate'}</strong>
                          <span>{user.email || user.mobile}</span>
                        </div>
                        <div className="dropdown-divider" />

                        <button type="button" className="dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate('/user/dashboard'); }}>
                          <FontAwesomeIcon icon={faUser} /> Go to Dashboard
                        </button>

                        <div className="dropdown-divider" />

                        <button type="button" className="dropdown-item logout-item" onClick={() => {
                          setIsAccountDropdownOpen(false);
                          logout();
                        }}>
                          <FontAwesomeIcon icon={faSignOutAlt} /> Logout
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button 
                    type="button"
                    className="tcl-action-btn account-btn"
                    onClick={() => { setAuthMode('login'); setIsAuthModalOpen(true); }}
                    title="Click to Sign In / Register"
                  >
                    <span className="tcl-subtext">Hello, sign in</span>
                    <strong className="tcl-maintext">Account &amp; Progress</strong>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Subbar: Horizontal Categories Bar */}
          <div className="tcl-subbar-nav">
            <div className="tcl-subbar-inner">
              <div className="tcl-category-pill-list">
                {courseCategories.map(category => (
                  <button
                    key={category.id}
                    type="button"
                    className={`tcl-subbar-pill ${selectedCategory === category.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    <FontAwesomeIcon icon={category.icon} className="subbar-icon" />
                    <span>{category.name}</span>
                  </button>
                ))}
              </div>

              <div className="tcl-subbar-trust-tag">
                <FontAwesomeIcon icon={TRUST_PERKS[trustIndex].icon} className="trust-tag-icon" />
                <span className="trust-tag-text">{TRUST_PERKS[trustIndex].text}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Courses Section - Redesigned as Horizontal Sliding Carousel */}
        <section className="tcl-section tcl-courses-section" id="courses-list-section">
          <div className="tcl-gov-section-header">
            <div className="tcl-courses-header-row">
              <div className="tcl-courses-header-text">
                <h1 className="tcl-gov-section-title" style={{ textAlign: 'left', margin: 0 }}>
                  <FontAwesomeIcon icon={faKeyboard} style={{ color: '#2563eb', marginRight: '8px' }} />
                  Our Premium Courses
                </h1>
                <p className="tcl-gov-section-subtitle" style={{ textAlign: 'left' }}>
                  Paid exam-pattern courses. Core mocks on the site stay free.
                </p>
              </div>

              {/* Slider Left/Right Navigation Buttons */}
              <div className="tcl-slider-nav-buttons">
                <button type="button" className="tcl-slider-arrow-btn" onClick={() => scrollSlider(coursesSliderRef, 'left')} title="Scroll Left">
                  <FontAwesomeIcon icon={faChevronLeft} />
                </button>
                <button type="button" className="tcl-slider-arrow-btn" onClick={() => scrollSlider(coursesSliderRef, 'right')} title="Scroll Right">
                  <FontAwesomeIcon icon={faChevronRight} />
                </button>
              </div>
            </div>
          </div>

          <div 
            className="tcl-horizontal-courses-row" 
            ref={coursesSliderRef}
            onMouseEnter={() => setIsHoveringCourses(true)}
            onMouseLeave={() => setIsHoveringCourses(false)}
          >
            {filteredCourses.map((course) => (
              <div key={course.id} className="tcl-slider-card-item">
                <CourseCard
                  course={course}
                  isPurchased={isCoursePurchased(course.id) || isCourseExpired(course.id)}
                  expiryDate={getPurchasedCourse(course.id)?.expiryDate}
                  enrolledDate={getPurchasedCourse(course.id)?.enrolledDate}
                  onAction={handleCourseAction}
                />
              </div>
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="tcl-no-results">
              <FontAwesomeIcon icon={faSearch} style={{ fontSize: 24, color: '#cbd5e1', display: 'block', margin: '0 auto 10px' }} />
              <p>No courses found matching your search.</p>
            </div>
          )}
        </section>

        {/* Why Choose Us Section */}
        <section className="why-typinghub-section th-scope" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-why-heading" icon={faShieldAlt} title="Why Choose Our Courses?" sub="What each paid course adds on top of the free mocks on the site." badge="4 Reasons" />

          <div className="why-grid-container">
            <div className="th-card th-feature-card why-feature-pill-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faDesktop} aria-hidden="true" /></div>
              <span className="th-pill">Exam Software</span>
              <h3>Real Exam Interface</h3>
              <p>Practise timed typing with exam-specific settings for SSC, RRB, court, police and state government recruitment.</p>
            </div>
            <div className="th-card th-feature-card why-feature-pill-card green">
              <div className="th-icon green"><FontAwesomeIcon icon={faChartLine} aria-hidden="true" /></div>
              <span className="th-pill">Analytics</span>
              <h3>Progress Tracking</h3>
              <p>Gross and Net WPM, accuracy and key-wise error trends after every attempt, so you know what to drill next.</p>
            </div>
            <div className="th-card th-feature-card why-feature-pill-card orange">
              <div className="th-icon orange"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
              <span className="th-pill">Certificate</span>
              <h3>Verified Certificate</h3>
              <p>Record your TypingHub results on a certificate with a verification QR code. This is not a government-issued credential.</p>
            </div>
            <div className="th-card th-feature-card why-feature-pill-card purple">
              <div className="th-icon purple"><FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /></div>
              <span className="th-pill">7-Day Window</span>
              <h3>7-Day Money Back</h3>
              <p>Eligible course purchases can get a full refund within 7 days. Read the refund policy for conditions and exclusions.</p>
            </div>
          </div>
        </section>

        {/* ── Curriculum Timeline ── */}
        <section className="tcl-section tcl-curriculum-section th-scope" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-roadmap-heading" icon={faAward} title="30-Day Exam-Ready Speed Roadmap" sub="The order the Complete Typing Course follows, from first lesson to full-length mocks." badge="4 Stages" />

          <div className="tcl-roadmap-grid">
            <div className="th-card th-feature-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
              <span className="th-pill">Days 1 – 7</span>
              <h3>Foundation &amp; Muscle Memory</h3>
              <p>Learn touch typing without looking at the keys: home row first, then the top and bottom rows.</p>
              <ul className="tcl-roadmap-points">
                <li>Home row muscle memory</li>
                <li>Finger reach for top and bottom rows</li>
                <li>Typing without looking at the keys</li>
              </ul>
            </div>
            <div className="th-card th-feature-card green">
              <div className="th-icon green"><FontAwesomeIcon icon={faGlobe} aria-hidden="true" /></div>
              <span className="th-pill">Days 8 – 15</span>
              <h3>Rhythm &amp; Layout</h3>
              <p>Build rhythm with capitals, double letters and common word pairs, then settle on your English or Hindi layout.</p>
              <ul className="tcl-roadmap-points">
                <li>Capitals and Shift timing</li>
                <li>Hindi Kruti Dev / Mangal characters</li>
                <li>Common word combination drills</li>
              </ul>
            </div>
            <div className="th-card th-feature-card orange">
              <div className="th-icon orange"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
              <span className="th-pill">Days 16 – 25</span>
              <h3>Exam Simulation &amp; Errors</h3>
              <p>Practise full passages under exam-style backspace, speed and error rules on TCS iON Standard layouts.</p>
              <ul className="tcl-roadmap-points">
                <li>Backspace-off practice</li>
                <li>Key depressions (SSC CGL DEST: 2,000 in 15 minutes)</li>
                <li>Self-correction pacing</li>
              </ul>
            </div>
            <div className="th-card th-feature-card purple">
              <div className="th-icon purple"><FontAwesomeIcon icon={faAward} aria-hidden="true" /></div>
              <span className="th-pill">Days 26 – 30</span>
              <h3>Mock Drills &amp; Stability</h3>
              <p>Hold accuracy above 95% on full 10 and 15-minute mocks that follow your exam’s timing.</p>
              <ul className="tcl-roadmap-points">
                <li>Full 10 / 15-minute mocks</li>
                <li>Qualifying margin practice</li>
                <li>Cutting full and half mistakes</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Pricing Section — Redesigned with Price Anchoring & Feature Comparison */}
        <section className="resources-section-clean" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-pricing-heading" icon={faRocket} title="Simple Pricing / मूल्य" sub="Pick one exam, the touch typing course, or everything together." badge="3 Plans" />

          <div className="tcl-pricing-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', width: '100%' }}>
            {/* Plan 1: Individual Exam Mock Course */}
            <div className="tcl-pricing-card">
              {examPlan.samePrice && examPlan.minOriginal > examPlan.minPrice && (
                <span className="tcl-pricing-discount-badge">Save {discountPercent(examPlan.minOriginal, examPlan.minPrice)}%</span>
              )}
              <div className="tcl-plan-header">
                <span className="faq-pill" style={{ marginBottom: '6px' }}>SINGLE EXAM</span>
                <h3>Individual Exam Plan</h3>
                <p className="tcl-plan-desc">Targeted practice for one selected government exam course</p>
              </div>
              <div className="tcl-price-display">
                {/* Always one M.R.P. line, so the feature lists of all three cards start level. */}
                <span className="tcl-mrp">M.R.P. {examPlan.sameOriginal ? '' : 'from '}<span>₹{examPlan.minOriginal}</span></span>
                <div className="tcl-price-row">
                  {!examPlan.samePrice && <span className="tcl-period" style={{ marginRight: '6px' }}>from</span>}
                  <span className="tcl-currency">₹</span>
                  <span className="tcl-amount">{examPlan.minPrice}</span>
                  <span className="tcl-period">{formatPeriodRangeSuffix(examPlan.minMonths, examPlan.maxMonths)}</span>
                </div>
                <span className="tcl-savings">
                  {examPlan.samePrice
                    ? `You Save ₹${examPlan.minOriginal - examPlan.minPrice}!`
                    : 'Prices vary by exam'}
                </span>
              </div>
              <ul className="tcl-plan-features">
                <li><FontAwesomeIcon icon={faCheck} /> 1 Specific Exam Course (SSC / RRB / Court / Police)</li>
                <li><FontAwesomeIcon icon={faCheck} /> 100+ premium exam-pattern passages</li>
                <li><FontAwesomeIcon icon={faCheck} /> Detailed Speed &amp; Accuracy Diagnostic Reports</li>
                <li><FontAwesomeIcon icon={faCheck} /> {examPlan.sameMonths
                  ? `${formatAccessPeriod(examPlan.minMonths)} access to chosen course`
                  : `${examPlan.minMonths}–${examPlan.maxMonths} months access, depending on exam`}</li>
              </ul>
              <button type="button" className="tcl-btn btn-outline" onClick={() => handlePricingPlanPurchase('individual-exam')}>
                Enroll Now
              </button>
            </div>

            {/* Plan 2: Complete 30-Level Typing Course - Popular */}
            <div className="tcl-pricing-card tcl-popular">
              <div className="tcl-popular-badge">⭐ BEST VALUE</div>
              {completeOriginal > completePrice && (
                <span className="tcl-pricing-discount-badge bg-orange">Save {discountPercent(completeOriginal, completePrice)}%</span>
              )}
              <div className="tcl-plan-header">
                <span className="faq-pill" style={{ marginBottom: '6px' }}>TYPING COURSE</span>
                <h3>Complete Typing Course</h3>
                <p className="tcl-plan-desc">Full access to the 30-level interactive typing lessons</p>
              </div>
              <div className="tcl-price-display">
                <span className="tcl-mrp">M.R.P. <span>₹{completeOriginal}</span></span>
                <div className="tcl-price-row">
                  <span className="tcl-currency">₹</span>
                  <span className="tcl-amount">{completePrice}</span>
                  <span className="tcl-period">{formatPeriodSuffix(completeMonths)}</span>
                </div>
                {completeOriginal > completePrice && (
                  <span className="tcl-savings">You Save ₹{completeOriginal - completePrice}!</span>
                )}
              </div>
              <ul className="tcl-plan-features">
                <li><FontAwesomeIcon icon={faCheck} /> Full Access to all 30 Interactive Practice Levels</li>
                <li><FontAwesomeIcon icon={faCheck} /> Interactive Hands Guide overlays</li>
                <li><FontAwesomeIcon icon={faCheck} /> Key sound feedback while you type</li>
                <li><FontAwesomeIcon icon={faCheck} /> TypingHub certificate with QR verification</li>
                <li><FontAwesomeIcon icon={faCheck} /> {formatAccessPeriod(completeMonths)} unlimited access to course</li>
              </ul>
              <button type="button" className="tcl-btn btn-primary" onClick={() => handlePricingPlanPurchase(COMPLETE_COURSE_ID)}>
                {isCoursePurchased(COMPLETE_COURSE_ID) ? 'Go to Course' : 'Start Learning Now'}
              </button>
            </div>

            {/* Plan 3: All Courses Access Pass */}
            <div className="tcl-pricing-card" style={{ border: '2px solid #8e24aa' }}>
              {allAccessOriginal > allAccessPrice && (
                <span className="tcl-pricing-discount-badge" style={{ backgroundColor: '#8e24aa' }}>Save {discountPercent(allAccessOriginal, allAccessPrice)}%</span>
              )}
              <div className="tcl-plan-header">
                <span className="faq-pill" style={{ marginBottom: '6px', backgroundColor: '#faf5ff', color: '#8e24aa', border: '1px solid #e9d5ff' }}>ULTIMATE PASS</span>
                <h3>All Courses Access Pass</h3>
                <p className="tcl-plan-desc">Ultimate premium pass to access everything on TypingHub</p>
              </div>
              <div className="tcl-price-display">
                <span className="tcl-mrp">M.R.P. <span>₹{allAccessOriginal}</span></span>
                <div className="tcl-price-row">
                  <span className="tcl-currency">₹</span>
                  <span className="tcl-amount">{allAccessPrice}</span>
                  <span className="tcl-period">{formatPeriodSuffix(allAccessMonths)}</span>
                </div>
                {allAccessOriginal > allAccessPrice && (
                  <span className="tcl-savings" style={{ color: '#8e24aa' }}>You Save ₹{allAccessOriginal - allAccessPrice}!</span>
                )}
              </div>
              <ul className="tcl-plan-features">
                <li><FontAwesomeIcon icon={faCheck} /> Access to ALL 20+ Govt Exam Mock Test Courses</li>
                <li><FontAwesomeIcon icon={faCheck} /> Complete 30-Level Touch Typing Course Pass</li>
                <li><FontAwesomeIcon icon={faCheck} /> Advanced Speed &amp; Error Diagnostic Engine</li>
                <li><FontAwesomeIcon icon={faCheck} /> TypingHub certificate with QR verification</li>
                <li><FontAwesomeIcon icon={faCheck} /> {formatAccessPeriod(allAccessMonths)} full unlimited access &amp; support</li>
              </ul>
              <button type="button" className="tcl-btn btn-outline" style={{ borderColor: '#8e24aa', color: '#8e24aa' }} onClick={() => handlePricingPlanPurchase(ALL_ACCESS_COURSE_ID)}>
                {isCoursePurchased(ALL_ACCESS_COURSE_ID) ? 'Go to Courses' : 'Get All Access'}
              </button>
            </div>
          </div>
        </section>

        {/* Plan Comparison Section — Standalone Clean Card Layout */}
        <section className="resources-section-clean" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-compare-heading" icon={faTasks} title="Plan Comparison Details" sub="What each plan includes, side by side." badge="Compare" />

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

        {/* What the course includes */}
        <section className="tcl-section tcl-testimonials-section th-scope" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-includes-heading" icon={faAward} title="What the Course Includes" sub="What you actually get in the paid courses." badge="4 Inclusions" />

          <div className="tcl-testimonials-grid tcl-includes-grid">
            <div className="th-card th-feature-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
              <span className="th-pill">Typing Course</span>
              <h3>30-level English path</h3>
              <p>Home row through exam-speed drills with timed mocks. Core exam tests on the site stay free; this path is the structured syllabus.</p>
            </div>
            <div className="th-card th-feature-card green">
              <div className="th-icon green"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
              <span className="th-pill">Exam Courses</span>
              <h3>100+ premium passages</h3>
              <p>Every exam mock course carries 100+ premium passages in that exam’s pattern, on top of the free mocks.</p>
            </div>
            <div className="th-card th-feature-card orange">
              <div className="th-icon orange"><FontAwesomeIcon icon={faGlobe} aria-hidden="true" /></div>
              <span className="th-pill">Kruti Dev / Mangal</span>
              <h3>Hindi exam layouts</h3>
              <p>Practise Inscript and Remington (GAIL) fingering used in RRB, police and several court notices. Confirm the font printed on your advertisement.</p>
            </div>
            <div className="th-card th-feature-card purple">
              <div className="th-icon purple"><FontAwesomeIcon icon={faCalculator} aria-hidden="true" /></div>
              <span className="th-pill">Exam Engines</span>
              <h3>Error and backspace rules</h3>
              <p>Full and half-mistake breakdowns and a backspace-off mode for railway-style CBTST. SSC DEST still allows correction, so train the rule your paper uses.</p>
            </div>
          </div>
        </section>

        {/* FAQ Section — same cards as the Home FAQ */}
        <section className="faq-section-clean th-scope" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-faq-heading" icon={faQuestionCircle} title="Frequently Asked Questions" sub="Quick answers on course access, validity and features." badge={`${courseFaqs.length} Questions`} />
          <FaqList items={courseFaqs} />
          <p className="tcl-faq-request">Can&apos;t find the course you need? <Link to="/request-a-course">Request a course</Link>.</p>
        </section>

        {/* Community Study Groups */}
        <section className="achievements-section-clean" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-community-heading" icon={faBell} title="Join Government Exam Typing Aspirants" sub="Telegram and WhatsApp channels for passages and exam-pattern practice notes." badge="Community" />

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

        {/* Footer */}
        <footer className="tcl-simple-footer">
          <div className="tcl-footer-content">
            <p>© {new Date().getFullYear()} TypingHub — Made with ❤️ in India 🇮🇳</p>
            <p>Master typing for government exams with expert-led training.</p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default TypingCourseLanding;

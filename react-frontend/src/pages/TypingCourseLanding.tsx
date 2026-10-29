import React, { useState, useCallback, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKeyboard,
  faRocket,
  faShieldAlt, faSearch,
  faAward,
  faChevronDown, faUser,
  faSignOutAlt, faChevronLeft, faChevronRight,
  faClock, faFileAlt, faTrain, faGavel, faBookOpen,
  faGraduationCap, faUniversity, faUserTie, faBriefcase, faHospital, faBox,
  faStar, faGlobe, faDesktop, faDatabase, faCode, faPercent,
  faTasks, faCalculator, faLightbulb, faLock, faBell, faHeart, faFlag,
  faTag, faCopy, faCheck
} from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import UserAuthModal from '../components/Auth/UserAuthModal';
import CourseCard from '../components/CourseCard/CourseCard';
import { CourseCheckoutModal } from '../components/Checkout/CourseCheckoutModal';
import { courseService } from '../services/courseService';
import { trendRankForCourse } from '../data/examPopularity';
import { useAuth } from '../contexts/AuthContext';
import { useCourse } from '../contexts/CourseContext';
import SectionHead from '../components/common/SectionHead';
import {
  usePlanPricing, WhyChooseSection, PricingSection, PlanComparisonSection,
  CourseFaqSection, CommunitySection
} from '../components/common/CoursePlanSections';
import '../styles/th-system.css';
import './TypingCourseLanding.css';
import { Helmet } from 'react-helmet-async';
import {
  ALL_ACCESS_COURSE_ID,
  COMPLETE_COURSE_ID,
  getOwnedCourseRoute
} from '../utils/coursePlans';
import { useDashboardPath } from '../components/common/DashboardLink';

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

type PublicCoupon = {
  code: string;
  title?: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  validTo: string;
  appliesTo?: string[];
};

/** A live catalog course the offer can price (id, title, current price). */
type OfferCourse = { id: string; title: string; priceNumeric: number };

/** The checkout price with this coupon, rounded exactly as the server does. */
const offerPrice = (coupon: PublicCoupon, price: number) => {
  const off = coupon.discountType === 'percentage'
    ? Math.round((price * coupon.discountValue) / 100)
    : coupon.discountValue;
  return Math.max(0, price - Math.min(off, price));
};

const OFFER_ENDING_SOON_MS = 48 * 60 * 60 * 1000;
const FESTIVE_RE = /diwali|deepawali|dussehra|dussera|festive|navratri|holi/i;

/** Courses whose before/after price the banner shows, in this order. */
const OFFER_EXAMPLE_IDS = ['complete-typing-course', 'all-courses-access', 'ssc-cgl', 'ssc-chsl', 'rrb-ntpc'];

/**
 * The live coupon from the admin Coupon Manager as a full-width banner above
 * the course list: offer name, discount, the real end date (an "Ends in …"
 * line only in the last 48 hours), up to three real before/after prices
 * (computed as checkout does) and a copyable code. A festive coupon (Diwali,
 * Dussehra …) gets the festive skin. Nothing shows when no coupon is active,
 * and nothing in the prerendered snapshot, because an offer ends and crawler
 * HTML would keep it.
 */
const FestiveOfferBanner: React.FC<{ courses: OfferCourse[] }> = ({ courses }) => {
  const [coupons, setCoupons] = useState<PublicCoupon[]>([]);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.webdriver) return;
    let cancelled = false;
    courseService.getActiveCoupons()
      .then((list) => { if (!cancelled && Array.isArray(list)) setCoupons(list as PublicCoupon[]); })
      .catch(() => { /* no offer shown */ });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!coupons.length) return undefined;
    const t = window.setInterval(() => setNow(Date.now()), 60 * 1000);
    return () => window.clearInterval(t);
  }, [coupons.length]);

  // The biggest live discount leads when several coupons run at once.
  const coupon = coupons
    .filter((c) => new Date(c.validTo).getTime() > now)
    .sort((a, b) => (b.discountType === 'percentage' ? b.discountValue : 0) - (a.discountType === 'percentage' ? a.discountValue : 0))[0];
  if (!coupon) return null;

  const festive = FESTIVE_RE.test(`${coupon.title || ''} ${coupon.code}`);
  const off = coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`;
  const allCourses = (coupon.appliesTo || ['all']).includes('all');
  const applies = (id: string) => allCourses || (coupon.appliesTo || []).includes(id);
  const endMs = new Date(coupon.validTo).getTime();
  const left = endMs - now;
  const endingSoon = left < OFFER_ENDING_SOON_MS;
  const endDate = new Date(coupon.validTo).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const hoursLeft = Math.max(1, Math.ceil(left / 3600000));
  const endLine = endingSoon
    ? `Ends in ${hoursLeft >= 24 ? `${Math.floor(hoursLeft / 24)} day ${hoursLeft % 24} hrs` : `${hoursLeft} hrs`}`
    : `Offer ends ${endDate}`;

  const byId = new Map(courses.map((c) => [c.id, c]));
  const examples = [
    ...OFFER_EXAMPLE_IDS.map((id) => byId.get(id)),
    ...courses,
  ]
    .filter((c): c is OfferCourse => !!c && c.priceNumeric > 0 && applies(c.id))
    .filter((c, i, list) => list.findIndex((x) => x.id === c.id) === i)
    .slice(0, 3);
  const shortName = (c: OfferCourse) => (c.id === 'complete-typing-course'
    ? 'Complete Typing Course'
    : c.id === 'all-courses-access' ? 'All Courses Access' : c.title.replace(/\s*Typing Course$/i, ' Course'));

  const copyCode = () => {
    const done = () => { setCopied(true); window.setTimeout(() => setCopied(false), 2000); };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(coupon.code).then(done).catch(() => undefined);
    }
  };
  const goToCourses = () => {
    document.getElementById('tcl-course-cards')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside
      className={`tcl-festive${festive ? ' is-festive' : ''}${endingSoon ? ' is-ending' : ''}`}
      aria-label={`${coupon.title || 'Course offer'}: ${off} ${allCourses ? 'on all courses' : 'on selected courses'}, ${endLine}`}
    >
      {festive && <span className="tcl-festive-lights" aria-hidden="true" />}
      <div className="tcl-festive-copy">
        <span className="tcl-festive-eyebrow">
          {festive ? <><span aria-hidden="true">🪔</span> Dussehra to Diwali · Festive Offer</> : (coupon.title || 'Special Offer')}
        </span>
        <p className="tcl-festive-headline">
          <strong>{off}</strong> {allCourses ? 'on every typing course' : 'on selected courses'}
        </p>
        <p className="tcl-festive-sub">
          Exam courses with 200+ English and 100+ Hindi passages, timed like the real test. <b>{endLine}.</b>
        </p>
      </div>

      {examples.length > 0 && (
        <ul className="tcl-festive-prices" aria-label="Offer prices">
          {examples.map((c) => (
            <li key={c.id}>
              <span className="tcl-festive-course">{shortName(c)}</span>
              <span className="tcl-festive-price">
                <s>₹{c.priceNumeric}</s> <b>₹{offerPrice(coupon, c.priceNumeric)}</b>
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="tcl-festive-claim">
        <button
          type="button"
          className="tcl-festive-code"
          onClick={copyCode}
          aria-label={copied ? `Copied ${coupon.code}` : `Copy coupon code ${coupon.code}`}
        >
          <span className="tcl-festive-code-label">Code</span>
          <span className="tcl-festive-code-value">{coupon.code}</span>
          <FontAwesomeIcon icon={copied ? faCheck : faCopy} aria-hidden="true" />
        </button>
        <span className="tcl-festive-note">{copied ? 'Copied! Apply it at checkout.' : 'Apply the code at checkout'}</span>
        <button type="button" className="tcl-festive-cta" onClick={goToCourses}>
          <FontAwesomeIcon icon={faTag} aria-hidden="true" /> Choose your course
        </button>
      </div>
    </aside>
  );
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
  const { isCoursePurchased, getCourseAccess, purchasesLoaded } = useCourse();
  const navigate = useNavigate();
  const dashboardPath = useDashboardPath();
  const isAdminUser = user?.role === 'super_admin' || user?.role === 'sub_admin';
  // Signed in and still loading purchases: cards show neither prices nor "Enroll Now".
  const cardsLoading = !!user && !purchasesLoaded;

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
        // All Courses Access and the Complete Course lead, then the exam
        // courses in trending order (data/examPopularity.ts).
        setCourses(mapCourseData(data).sort((a, b) => trendRankForCourse(a.id) - trendRankForCourse(b.id)));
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

  const pricing = usePlanPricing(courses);
  const { examPlan } = pricing;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "Government Exam Typing Course",
    "description": "Comprehensive typing course for SSC, RRB, Police and other government exam preparation.",
    "provider": { "@type": "Organization", "name": "TypingHub", "url": "https://typinghub.in" },
    ...(pricing.examCount > 0 ? { "offers": {
      "@type": "Offer",
      "price": String(examPlan.minPrice),
      "priceCurrency": "INR",
      "availability": "https://schema.org/InStock"
    } } : {}),
    "hasCourseInstance": {
      "@type": "CourseInstance",
      "courseMode": "Online",
      "courseWorkload": "PT30M"
    }
  };

  // An expired All Courses Access pass is renewed as the pass.
  const checkoutCourseFor = (course: any) => {
    const access = getCourseAccess(course.id);
    if (access.status === 'expired' && access.source === 'pass') {
      return courses.find((c) => c.id === ALL_ACCESS_COURSE_ID) || course;
    }
    return course;
  };

  const handleCourseAction = (course: any) => {
    if (isCoursePurchased(course.id)) {
      navigate(getOwnedCourseRoute(course.id));
      return;
    }

    if (!user) {
      setAuthMode('login');
      setIsAuthModalOpen(true);
      sessionStorage.setItem('intendedCourseId', course.id);
      return;
    }
    if (!purchasesLoaded) return;
    setSelectedCheckoutCourse(checkoutCourseFor(course));
    setIsCheckoutModalOpen(true);
  };

  const handlePricingPlanPurchase = (planId: string) => {
    // Admins do not buy plans: a super admin already has every course open
    // (the Complete Course opens directly), anything else shows the list.
    if (isAdminUser && !(user?.role === 'super_admin' && planId !== 'individual-exam' && planId !== ALL_ACCESS_COURSE_ID)) {
      document.getElementById('courses-list-section')?.scrollIntoView({ behavior: 'smooth' });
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
      navigate(getOwnedCourseRoute(targetId));
      return;
    }

    if (!user) {
      setAuthMode('login');
      setIsAuthModalOpen(true);
      sessionStorage.setItem('intendedCourseId', targetId);
      return;
    }

    if (!purchasesLoaded) return;
    const selected = courses.find((course) => course.id === targetId);
    if (selected) {
      setSelectedCheckoutCourse(selected);
      setIsCheckoutModalOpen(true);
    }
  };

  useEffect(() => {
    // Wait for this user's purchases: right after sign-in the list is still
    // loading and an owner would be offered their own course again.
    if (!user || courses.length === 0 || !purchasesLoaded) return;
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
      setSelectedCheckoutCourse(checkoutCourseFor(selected));
      setIsCheckoutModalOpen(true);
    }
    // checkoutCourseFor reads the same purchase state as isCoursePurchased.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, courses, isCoursePurchased, purchasesLoaded]);

  return (
    <>
      <Helmet>
        <title>Government Exam Typing Courses 2026 — Hindi &amp; English Speed Training | TypingHub</title>
        <meta name="description" content="Master typing for government exams with our comprehensive course. Expert-led training for SSC-CGL, CHSL, RRB-NTPC with real exam patterns in Hindi & English." />
        <meta name="keywords" content="typing course, government exam typing, SSC typing training, RRB typing course, Hindi typing course, English typing course, typing certification" />
        <link rel="canonical" href="https://typinghub.in/typing-course" />
        
        <meta property="og:title" content="Government Exam Typing Course | SSC, RRB Training" />
        <meta property="og:description" content="Structured typing practice for government exams. Real exam patterns, comprehensive practice, and certification." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://typinghub.in/typing-course" />
        <meta property="og:image" content="https://typinghub.in/images/og/typing-course.jpg" />
        
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Government Exam Typing Course" />
        <meta name="twitter:description" content="Expert-led typing training for government exams. SSC, RRB patterns." />
        <meta name="twitter:image" content="https://typinghub.in/images/og/typing-course.jpg" />
        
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
          // The shared purchase message (CourseContext) links to My Courses.
          setIsCheckoutModalOpen(false);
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
                  placeholder="Search premium courses — SSC CGL, RRB NTPC Mock Tests, Complete Typing Course..."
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

                        <button type="button" className="dropdown-item" onClick={() => { setIsAccountDropdownOpen(false); navigate(dashboardPath || '/user/dashboard'); }}>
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

          <FestiveOfferBanner courses={courses} />

          <div 
            id="tcl-course-cards"
            className="tcl-horizontal-courses-row" 
            ref={coursesSliderRef}
            onMouseEnter={() => setIsHoveringCourses(true)}
            onMouseLeave={() => setIsHoveringCourses(false)}
          >
            {/* Placeholder cards while the catalog loads, so the sections below
                do not jump when the real cards arrive. */}
            {loadingCourses && filteredCourses.length === 0 && Array.from({ length: 4 }, (_, i) => (
              <div key={`skeleton-${i}`} className="tcl-slider-card-item tcl-card-skeleton" aria-hidden="true" />
            ))}
            {filteredCourses.map((course) => (
              <div key={course.id} className="tcl-slider-card-item">
                <CourseCard
                  course={course}
                  isPurchased={getCourseAccess(course.id).status !== 'none'}
                  expiryDate={getCourseAccess(course.id).expiryDate}
                  enrolledDate={getCourseAccess(course.id).enrolledDate || undefined}
                  viaPass={getCourseAccess(course.id).status === 'live' && getCourseAccess(course.id).source === 'pass'}
                  loading={cardsLoading}
                  onAction={handleCourseAction}
                />
              </div>
            ))}
          </div>

          {!loadingCourses && filteredCourses.length === 0 && (
            <div className="tcl-no-results">
              <FontAwesomeIcon icon={faSearch} style={{ fontSize: 24, color: '#cbd5e1', display: 'block', margin: '0 auto 10px' }} />
              <p>No courses found matching your search.</p>
            </div>
          )}
        </section>

        <WhyChooseSection idPrefix="tcl" />

        {/* ── Curriculum Timeline ── */}
        <section className="tcl-section tcl-curriculum-section th-scope" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-roadmap-heading" icon={faAward} title="Complete Typing Course Roadmap" sub="The order the Complete Typing Course follows, from the first key to the final exam-style level. Go at your own pace." badge="4 Stages" />

          <div className="tcl-roadmap-grid">
            <div className="th-card th-feature-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
              <span className="th-pill">English · Units 1 – 3</span>
              <h3>Letter Keys Without Looking</h3>
              <p>Home row first (F, J and space), then the top and bottom rows, one or two new keys per level, with finger cues that fade as you learn.</p>
              <ul className="tcl-roadmap-points">
                <li>Home, top and bottom rows</li>
                <li>Finger cue for every new key</li>
                <li>Check screens with hints off</li>
              </ul>
            </div>
            <div className="th-card th-feature-card green">
              <div className="th-icon green"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
              <span className="th-pill">English · Units 4 – 7</span>
              <h3>Every Key Exams Use</h3>
              <p>Shift and capitals, punctuation, the number row and exam symbols, then common words and drills built from your own weakest keys.</p>
              <ul className="tcl-roadmap-points">
                <li>Left and right Shift timing</li>
                <li>Punctuation, numbers and symbols</li>
                <li>Weak-key practice from your stats</li>
              </ul>
            </div>
            <div className="th-card th-feature-card orange">
              <div className="th-icon orange"><FontAwesomeIcon icon={faAward} aria-hidden="true" /></div>
              <span className="th-pill">English · Unit 8 + Level 30</span>
              <h3>Exam Rules &amp; Final Level</h3>
              <p>Backspace-off typing, KDPH/DEST counting, SSC full and half mistakes, RRB and CPCT rules and 10 / 15-minute passages, then the server-scored Level 30.</p>
              <ul className="tcl-roadmap-points">
                <li>Backspace-off practice</li>
                <li>Key depressions (SSC CGL DEST: 2,000 in 15 minutes)</li>
                <li>Level 30: 30 WPM at 95% for the certificate</li>
              </ul>
            </div>
            <div className="th-card th-feature-card purple">
              <div className="th-icon purple"><FontAwesomeIcon icon={faGlobe} aria-hidden="true" /></div>
              <span className="th-pill">Hindi Tracks</span>
              <h3>Remington GAIL / Kruti Dev &amp; Inscript</h3>
              <p>Two Hindi tracks in the same course: Remington GAIL in typewriter order (Kruti Dev selectable) and Inscript. What you type is Unicode, so it is Mangal-compatible.</p>
              <ul className="tcl-roadmap-points">
                <li>Typewriter order: ि before the consonant</li>
                <li>Inscript phonetic layout</li>
                <li>Unicode output, Mangal-compatible</li>
              </ul>
            </div>
          </div>
        </section>

        <PricingSection idPrefix="tcl" pricing={pricing} isCoursePurchased={isCoursePurchased} onPlanPurchase={handlePricingPlanPurchase} />

        <PlanComparisonSection idPrefix="tcl" pricing={pricing} />

        {/* What the course includes */}
        <section className="tcl-section tcl-testimonials-section th-scope" style={{ marginTop: '16px' }}>
          <SectionHead id="tcl-includes-heading" icon={faAward} title="What the Course Includes" sub="What you actually get in the paid courses." badge="4 Inclusions" />

          <div className="tcl-testimonials-grid tcl-includes-grid">
            <div className="th-card th-feature-card blue">
              <div className="th-icon blue"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
              <span className="th-pill">Typing Course</span>
              <h3>English + two Hindi learning tracks</h3>
              <p>Learn from the home row to a full exam mock, with stars for first-try accuracy and weak-key drills. English, Hindi Remington / Kruti Dev and Hindi Inscript tracks are included. Core exam tests on the site stay free.</p>
            </div>
            <div className="th-card th-feature-card green">
              <div className="th-icon green"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
              <span className="th-pill">Exam Courses</span>
              <h3>Exam-length passages, per course</h3>
              <p>Every exam mock course has its own premium passages, written to that exam’s length and in the languages its typing test uses: English, Hindi or both. Each course page shows its exact count, on top of the free mocks.</p>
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

        <CourseFaqSection idPrefix="tcl" pricing={pricing} />

        <CommunitySection idPrefix="tcl" />

        {/* Footer */}
        <footer className="tcl-simple-footer">
          <div className="tcl-footer-content">
            <p>© {new Date().getFullYear()} TypingHub — Made with ❤️ in India 🇮🇳</p>
            <p>Practise typing for government exams with structured lessons and exam-style mocks.</p>
          </div>
        </footer>

      </div>
    </>
  );
};

export default TypingCourseLanding;

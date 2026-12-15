import { matchesExamSearch } from '../utils/examSearch';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKeyboard,
  faRocket,
  faShieldAlt, faSearch,
  faAward,
  faChevronLeft, faChevronRight,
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
import './SaleTicket.css';
import { Helmet } from 'react-helmet-async';
import {
  ALL_ACCESS_COURSE_ID,
  COMPLETE_COURSE_ID,
  getOwnedCourseRoute
} from '../utils/coursePlans';
import CourseStoreHeader from '../components/common/CourseStoreHeader';
import { courseOffer, offerPrice } from '../utils/courseOffer';
import { readPublicBootstrap } from '../utils/publicPageBootstrap';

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
  validFrom?: string;
  validTo: string;
  appliesTo?: string[];
};

/** A live catalog course the offer can price (id, title, current price). */
type OfferCourse = { id: string; title: string; priceNumeric: number };

const SaleTicket: React.FC<{
  coupon: PublicCoupon;
  celebration: { night: boolean; year: string; title: string; greeting: string; dates: string };
  allCourses: boolean;
  copyCode: () => void;
  copied: boolean;
}> = ({ coupon, celebration, allCourses, copyCode, copied }) => {
  const ticket = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  type Animation = { pause: (value: boolean) => void; destroy: () => void };
  const [animation, setAnimation] = useState<Animation | null>(null);
  const { night, year, title, greeting, dates } = celebration;

  useEffect(() => {
    let disposed = false;
    let scene: Animation | undefined;
    import('../utils/saleFireworks').then(({ startFireworks }) => {
      if (disposed || !ticket.current) return;
      scene = startFireworks(ticket.current, night);
      setAnimation(scene);
    }).catch(() => { /* The offer and copy button work without canvas. */ });
    return () => { disposed = true; scene?.destroy(); };
  }, [night]);
  useEffect(() => { animation?.pause(paused); }, [paused, animation]);

  return (
    <aside ref={ticket} className={`sale-ticket${night ? ' sale-night' : ''}`} aria-label={`${title}, times in IST`}>
      <canvas aria-hidden="true" />
      <div className="sale-art" aria-hidden="true"><span data-year={year}>{year}</span><small>{greeting}</small></div>
      <div className="sale-copy">
        <strong>{title}</strong>
        <div className="sale-big"><span>{coupon.discountValue}%</span> <b>OFF</b></div>
        <p>{allCourses ? 'On every paid typing course' : 'On selected courses'}</p>
        <p className="sale-dates">{dates}</p>
      </div>
      <div className="sale-claim">
        <button type="button" className="sale-code" onClick={copyCode} aria-label={copied ? `Copied ${coupon.code}` : `Copy coupon code ${coupon.code}`}>
          <small>Use code</small><strong>{coupon.code}</strong>
          <span>{copied ? <FontAwesomeIcon icon={faCheck} /> : (
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <rect x="5" y="5" width="9" height="9" rx="2" /><path d="M10 4V2H2V10H4" />
            </svg>
          )}{copied ? 'Copied!' : 'Copy code'}</span>
        </button>
      </div>
      {animation && <button type="button" className="sale-motion" onClick={() => setPaused(value => !value)}
        aria-label={paused ? 'Play fireworks' : 'Pause fireworks'}>{paused ? '▶' : 'Ⅱ'}</button>}
    </aside>
  );
};

/**
 * The live coupon from the admin Coupon Manager as a full-width banner above
 * the course list: offer name, discount, the real end date (an "Ends in …"
 * line only in the last 48 hours), up to three real before/after prices
 * (computed as checkout does) and a copyable code. A festive coupon (Diwali,
 * Dussehra …) gets the festive skin. Nothing shows when no coupon is active,
 * and request-time public data keeps the first paint in sync with React.
 */
const FestiveOfferBanner: React.FC<{ courses: OfferCourse[] }> = ({ courses }) => {
  const [coupons, setCoupons] = useState<PublicCoupon[]>(() => readPublicBootstrap('th-course-bootstrap')?.coupons || []);
  const [copiedCode, setCopiedCode] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    let timer: number;
    let generation = 0;
    // Re-fetch at every IST midnight, including when no coupon is visible.
    // A resumed background tab can miss the timer by several hours.
    const refresh = async () => {
      const current = ++generation;
      window.clearTimeout(timer);
      const started = Date.now();
      setNow(started);
      let retry = false;
      try {
        const list = await courseService.getActiveCoupons();
        if (cancelled || current !== generation) return;
        if (Array.isArray(list)) setCoupons(list);
      } catch {
        retry = true;
      }
      if (cancelled || current !== generation) return;
      const midnight = started + 86400000 - ((started + 330 * 60000) % 86400000);
      timer = window.setTimeout(refresh, Math.max(0, Math.min(midnight - Date.now(), retry ? 60000 : Infinity)));
    };
    const resume = () => { if (!document.hidden) void refresh(); };
    void refresh();
    document.addEventListener('visibilitychange', resume);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', resume);
    };
  }, []);

  useEffect(() => {
    const expiry = Math.min(...coupons.map((coupon) => Date.parse(coupon.validTo)).filter((ms) => ms >= now));
    if (expiry === Infinity) return undefined;
    const delay = Math.min(60_000, Math.max(0, expiry - Date.now() + 1));
    const timer = window.setTimeout(() => setNow(Date.now()), delay);
    return () => window.clearTimeout(timer);
  }, [coupons, now]);

  const offer = courseOffer(coupons, courses, now);
  if (!offer) return null;
  const { coupon, christmas, festive, off, allCourses, endingSoon, endLine, examples } = offer;
  const copied = copiedCode === coupon.code;

  const copyCode = () => {
    const done = () => { setCopiedCode(coupon.code); window.setTimeout(() => setCopiedCode(''), 2000); };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(coupon.code).then(done).catch(() => undefined);
    }
  };
  const goToCourses = () => {
    document.getElementById('tcl-course-cards')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (offer.celebration) return <SaleTicket key={coupon.code} coupon={coupon} celebration={offer.celebration}
    allCourses={allCourses} copied={copied} copyCode={copyCode} />;

  return (
    <aside
      className={`tcl-festive${festive ? ' is-festive' : ''}${christmas ? ' is-christmas' : ''}${endingSoon ? ' is-ending' : ''}`}
      aria-label={`${(!christmas && coupon.title) || 'Course offer'}: ${off} ${allCourses ? 'on all courses' : 'on selected courses'}, ${endLine}`}
    >
      {festive && <span className="tcl-festive-lights" aria-hidden="true" />}
      {christmas && <span className="tcl-christmas-lights" aria-hidden="true" />}
      <div className="tcl-festive-copy">
        {!christmas && (
          <span className="tcl-festive-eyebrow">
            {festive ? <><span aria-hidden="true">🪔</span> Dussehra to Diwali · Festive Offer</> : (coupon.title || 'Special Offer')}
          </span>
        )}
        <p className="tcl-festive-headline">
          <strong>{off}</strong> {allCourses ? 'on every typing course' : 'on selected courses'}
        </p>
        <p className="tcl-festive-sub">
          {!christmas && 'Exam courses with 200+ English and 100+ Hindi passages, timed like the real test. '}
          <b>{endLine}.</b>
        </p>
      </div>

      {christmas && (
        <img
          className="tcl-christmas-sleigh"
          src="/images/offers/christmas-santa-sleigh.webp"
          alt="Santa Claus in a golden sleigh with presents and two reindeer"
          width={800}
          height={341}
          decoding="async"
          fetchPriority="high"
        />
      )}

      {examples.length > 0 && (
        <ul className="tcl-festive-prices" aria-label="Offer prices">
          {examples.map((c: OfferCourse & { shortName: string }) => (
            <li key={c.id}>
              <span className="tcl-festive-course">{c.shortName}</span>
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


const TypingCourseLanding: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isHoveringCourses, setIsHoveringCourses] = useState(false);
  const coursesSliderRef = useRef<HTMLDivElement>(null);

  const [courses, setCourses] = useState<any[]>(() => mapCourseData(readPublicBootstrap('th-course-bootstrap')?.courses || []).sort((a, b) => trendRankForCourse(a.id) - trendRankForCourse(b.id)));
  const [loadingCourses, setLoadingCourses] = useState(() => !readPublicBootstrap('th-course-bootstrap')?.courses?.length);

  const { user } = useAuth();
  const { isCoursePurchased, getCourseAccess, purchasesLoaded } = useCourse();
  const navigate = useNavigate();
  const isAdminUser = user?.role === 'super_admin' || user?.role === 'sub_admin';
  // Signed in and still loading purchases: cards show neither prices nor "Enroll Now".
  const cardsLoading = !!user && !purchasesLoaded;

  const handleAuthClose = useCallback(() => setIsAuthModalOpen(false), []);
  const handleSignUpClick = useCallback(() => { setAuthMode('register'); setIsAuthModalOpen(true); }, []);
  const handleLoginClick = useCallback(() => { setAuthMode('login'); setIsAuthModalOpen(true); }, []);

  // Fetch courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // Keep the public first-paint catalogue visible while refreshing.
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

  // Apply the shared header's category and search to the catalog.
  const filteredCourses = courses.filter(course => {
    const matchesSearch = matchesExamSearch(course.id, searchTerm, course.title, course.category);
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
        <title>Government Exam Typing Course 2026 — Hindi &amp; English Speed Training | TypingHub</title>
        <meta name="description" content="Government Exam Typing Course for SSC CGL, CHSL, RRB NTPC, court and police exams, plus the 30-level Complete Typing Course with speed and accuracy tracking." />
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
        redirectOnSuccess={false}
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

        <CourseStoreHeader
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onSignIn={handleLoginClick}
        />

        {/* Courses Section - Redesigned as Horizontal Sliding Carousel */}
        <section className="tcl-section tcl-courses-section" id="courses-list-section">
          <div className="tcl-gov-section-header">
            <div className="tcl-courses-header-row">
              <div className="tcl-courses-header-text">
                <h1 className="tcl-gov-section-title" style={{ textAlign: 'left', margin: 0 }}>
                  <FontAwesomeIcon icon={faKeyboard} style={{ color: '#2563eb', marginRight: '8px' }} />
                  Government Exam Typing Courses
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

          <div className="tcl-offer-slot" data-course-offer-slot=""><FestiveOfferBanner courses={courses} /></div><template data-course-offer-end="" />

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

import React, { useState, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKeyboard, faChartLine, faSignInAlt,
  faCertificate, faRocket,
  faShieldAlt, faSearch, faCheck,
  faQuestionCircle, faAward
} from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import UserAuthModal from '../components/Auth/UserAuthModal';
import CourseCard from '../components/CourseCard/CourseCard';
import { featuredCourses, Course } from '../data/coursesData';
import { useAuth } from '../contexts/AuthContext';
import './TypingCourseLanding.css';
import { Helmet } from 'react-helmet-async';

const TypingCourseLanding: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  // Structured data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "Government Exam Typing Course",
    "description": "Comprehensive typing course for SSC, RRB, Police and other government exam preparation.",
    "provider": { "@type": "Organization", "name": "TypingHub", "url": "https://typinghub.in" },
    "offers": { "@type": "Offer", "price": "149", "priceCurrency": "INR", "availability": "https://schema.org/InStock" },
    "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.8", "ratingCount": "850", "bestRating": "5" }
  };

  const handleAuthClose = useCallback(() => setIsAuthModalOpen(false), []);
  const handleSignUpClick = useCallback(() => { setAuthMode('register'); setIsAuthModalOpen(true); }, []);
  const handleLoginClick = useCallback(() => { setAuthMode('login'); setIsAuthModalOpen(true); }, []);

  // Filter only featured courses, then apply search
  const filteredCourses = featuredCourses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCourseAction = (course: Course) => {
    // If user is not logged in, show auth modal
    if (!user) {
      setAuthMode('login');
      setIsAuthModalOpen(true);
      // Store intended course for after login
      sessionStorage.setItem('intendedCourseId', course.id);
      return;
    }

    // Navigate to purchase page with course details
    // Purchase functionality removed
    console.log('Purchase functionality has been removed');
    // navigate(`/course/purchase/${course.id}`, { 
    //   state: { course } 
    // });
  };

  const handlePricingPlanPurchase = (planId: string) => {
    if (!user) {
      setAuthMode('login');
      setIsAuthModalOpen(true);
      sessionStorage.setItem('intendedCourseId', planId);
      return;
    }

    // Create course object for the plan
    let course;
    if (planId === 'individual-exam') {
      // For individual exam, redirect to course selection
      navigate('/typing-course#courses');
      return;
    } else if (planId === 'complete-typing') {
      course = {
        id: 'complete-typing-course',
        title: 'Complete Typing Course',
        price: '₹199',
        priceNumeric: 199,
        validityMonths: 12
      };
    }

    if (course) {
      // Purchase functionality removed
      console.log('Purchase functionality has been removed');
      // navigate(`/course/purchase/${course.id}`, { state: { course } });
    }
  };

  // FAQ data
  const faqData = [
    { question: "Course validity kitni hai?",   answer: "Single exam courses ki validity 6 months hai, Complete Typing course ki validity 1 year hai." },
    { question: "Mock tests kitne hain?",        answer: "Har course mein 50+ mock tests hote hain jo real exam pattern ke according design kiye gaye hain." },
    { question: "Mobile app available hai?",     answer: "Haan, aap mobile app bhi use kar sakte hain. Android aur iOS dono platforms available hain." },
    { question: "Payment options kya hain?",     answer: "Aap UPI, Credit Card, Debit Card ya Net Banking se payment kar sakte hain. Safe aur secure payment gateway hai." },
    { question: "Speed target kitna hai?",       answer: "30-40 WPM target with 95%+ accuracy guarantee." },
  ];

  return (
    <>
      <Helmet>
        <title>Government Exam Typing Course | SSC, RRB Typing Training</title>
        <meta name="description" content="Master typing for government exams with our comprehensive course. Expert-led training for SSC-CGL, CHSL, RRB-NTPC with real exam patterns in Hindi & English." />
        <meta name="keywords" content="typing course, government exam typing, SSC typing training, RRB typing course, Hindi typing course, English typing course, typing certification" />
        <link rel="canonical" href="https://typinghub.in/typing-course" />
        
        <meta property="og:title" content="Government Exam Typing Course | SSC, RRB Training" />
        <meta property="og:description" content="Master typing for government exams with expert-led training. Real exam patterns, comprehensive practice, and certification." />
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

      <div className="typing-course-landing">
        
        {/* Hero Section - Premium Govt Style */}
        <section className="tcl-hero-section tcl-section">
          <div className="tcl-hero-content">
            <div className="tcl-hero-badge" aria-label="Notice">
              <FontAwesomeIcon icon={faAward} style={{ color: '#2563eb', marginRight: '6px' }} />
              <span>Government Exam Typing Practice Portal</span>
            </div>

            <h1>Government Exam Typing Courses</h1>
            <p>
              Master typing for SSC-CGL, SSC-CHSL, RRB-NTPC, Banking, and other government exams.
            </p>

            {/* CTA Buttons */}
            <div className="tcl-hero-cta-group">
              <button className="tcl-primary-button" onClick={handleSignUpClick}>
                <FontAwesomeIcon icon={faRocket} />
                Start Free Trial
              </button>
              <button className="tcl-secondary-button" onClick={handleLoginClick}>
                <FontAwesomeIcon icon={faSignInAlt} />
                Login / लॉगिन
              </button>
            </div>
          </div>
        </section>

        {/* Courses Section - ExamWiseTest Style Cards */}
        <section className="tcl-section tcl-courses-section">
          <div className="tcl-gov-section-header">
            <div className="tcl-courses-header-row">
              <div className="tcl-courses-header-text">
                <h2 className="tcl-gov-section-title" style={{ textAlign: 'left', margin: 0 }}>Our Premium Courses</h2>
                <p className="tcl-gov-section-subtitle" style={{ textAlign: 'left' }}>
                  Expert-crafted courses for every government exam
                </p>
              </div>
              <div className="tcl-course-search-item">
                <FontAwesomeIcon icon={faSearch} className="tcl-course-search-icon" />
                <input
                  type="text"
                  className="tcl-course-search-input"
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <span className="tcl-search-count">{filteredCourses.length} found</span>
                )}
              </div>
            </div>
          </div>

          {/* Course Cards Grid — shared CourseCard component */}
          <div className="tcl-course-cards-grid">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onAction={handleCourseAction}
              />
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="tcl-no-results">
              <FontAwesomeIcon icon={faSearch} style={{ fontSize: 24, color: '#cbd5e1', display: 'block', margin: '0 auto 10px' }} />
              <p>No courses found matching your search.</p>
            </div>
          )}
        </section>

        {/* Why Choose Us Section — Clean Design System */}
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

        {/* Pricing Section — Clean Cards */}
        <section className="resources-section-clean" style={{ marginTop: '16px' }}>
          <h2 className="home-section-heading">
            <FontAwesomeIcon icon={faRocket} className="home-section-icon" style={{ color: '#16a34a' }} />
            Simple Pricing / मूल्य
          </h2>
          <p className="home-section-subtext">Choose the preparation plan that best fits your targeted government exam syllabus</p>

          <div className="tcl-pricing-cards">
            {/* Individual Exam Mock Course */}
            <div className="tcl-pricing-card">
              <div className="tcl-plan-header">
                <span className="faq-pill" style={{ marginBottom: '6px' }}>SINGLE EXAM</span>
                <h3>Individual Exam Plan</h3>
                <p className="tcl-plan-desc">Targeted practice for one specific government exam</p>
              </div>
              <div className="tcl-price-display">
                <span className="tcl-currency">₹</span>
                <span className="tcl-amount">79</span>
                <span className="tcl-period">/ 6 months</span>
              </div>
              <ul className="tcl-plan-features">
                <li><FontAwesomeIcon icon={faCheck} /> 1 Exam Course (SSC / RRB / Police / State)</li>
                <li><FontAwesomeIcon icon={faCheck} /> Exam-specific Mock Tests</li>
                <li><FontAwesomeIcon icon={faCheck} /> Detailed Speed &amp; Accuracy Reports</li>
                <li><FontAwesomeIcon icon={faCheck} /> 6 Months Unlimited Access</li>
              </ul>
              <button className="tcl-btn btn-outline" onClick={() => handlePricingPlanPurchase('individual-exam')}>
                Enroll Now
              </button>
            </div>

            {/* Complete Typing Course - Popular */}
            <div className="tcl-pricing-card tcl-popular">
              <div className="tcl-popular-badge">⭐ MOST POPULAR</div>
              <div className="tcl-plan-header">
                <span className="faq-pill" style={{ marginBottom: '6px' }}>ALL-ACCESS</span>
                <h3>Complete Typing Masterclass</h3>
                <p className="tcl-plan-desc">Full typing mastery from basic touch typing to 40+ WPM</p>
              </div>
              <div className="tcl-price-display">
                <span className="tcl-currency">₹</span>
                <span className="tcl-amount">199</span>
                <span className="tcl-period">/ 1 year</span>
              </div>
              <ul className="tcl-plan-features">
                <li><FontAwesomeIcon icon={faCheck} /> Access to ALL Govt Exam Mock Tests</li>
                <li><FontAwesomeIcon icon={faCheck} /> Basics to Advanced Touch Typing Lessons</li>
                <li><FontAwesomeIcon icon={faCheck} /> Advanced Speed &amp; Error Diagnostic Engine</li>
                <li><FontAwesomeIcon icon={faCheck} /> Official Verified Certificate Included</li>
                <li><FontAwesomeIcon icon={faCheck} /> 1 Year Unlimited Access &amp; Support</li>
              </ul>
              <button className="tcl-btn btn-primary" onClick={() => handlePricingPlanPurchase('complete-typing')}>
                Start Learning Now
              </button>
            </div>
          </div>
        </section>

        {/* FAQ Section — Clean Grid with Blue Pills */}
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

        {/* Footer */}
        <footer className="tcl-simple-footer">
          <div className="tcl-footer-content">
            <p>© 2025 TypingHub — Made with ❤️ in India 🇮🇳</p>
            <p>Master typing for government exams with expert-led training.</p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default TypingCourseLanding;

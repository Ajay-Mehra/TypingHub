import React, { useState, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKeyboard, faChartLine, faSignInAlt,
  faCertificate, faRocket,
  faShieldAlt, faSearch, faCheck,
  faQuestionCircle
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
        
        {/* Hero Section - Home Page Style */}
        <section className="tcl-hero-section tcl-section">
          <div className="tcl-hero-content">
            <h1>Government Exam Typing Courses</h1>
            <p>
              Master typing for SSC-CGL, SSC-CHSL, RRB-NTPC, Banking, and other government exams.
              <span className="tcl-gov-subline">सरकारी परीक्षाओं हेतु टाइपिंग अभ्यास</span>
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

        {/* Why Choose Us Section */}
        <section className="tcl-section tcl-features-section">
          <div className="tcl-gov-section-header">
            <h2 className="tcl-gov-section-title">Why Choose Our Courses?</h2>
            <p className="tcl-gov-section-subtitle">
              Everything you need to crack government exam typing tests
            </p>
          </div>

          <div className="tcl-features-grid">
            <div className="tcl-feature-card">
              <div className="tcl-feature-icon-wrap">
                <FontAwesomeIcon icon={faKeyboard} />
              </div>
              <div className="tcl-feature-body">
                <h3>Real Exam Interface</h3>
                <p>Practice on the exact SSC-NIC software used in actual exams. No surprises on exam day.</p>
              </div>
            </div>
            <div className="tcl-feature-card">
              <div className="tcl-feature-icon-wrap">
                <FontAwesomeIcon icon={faChartLine} />
              </div>
              <div className="tcl-feature-body">
                <h3>Live Progress Tracking</h3>
                <p>Monitor your WPM, accuracy, and improvement trend over time with detailed analytics.</p>
              </div>
            </div>
            <div className="tcl-feature-card">
              <div className="tcl-feature-icon-wrap">
                <FontAwesomeIcon icon={faCertificate} />
              </div>
              <div className="tcl-feature-body">
                <h3>Verified Certificate</h3>
                <p>Get recognized typing certificates with unique verification code to boost your resume.</p>
              </div>
            </div>
            <div className="tcl-feature-card">
              <div className="tcl-feature-icon-wrap">
                <FontAwesomeIcon icon={faShieldAlt} />
              </div>
              <div className="tcl-feature-body">
                <h3>7-Day Money Back</h3>
                <p>Not satisfied? Get a full refund within 7 days — no questions asked, no hassle.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="tcl-section tcl-pricing-section">
          <div className="tcl-gov-section-header">
            <h2 className="tcl-gov-section-title">Simple Pricing / मूल्य</h2>
            <p className="tcl-gov-section-subtitle">Choose the plan that works for you</p>
          </div>

          <div className="tcl-pricing-cards">
            {/* Individual Exam Mock Course */}
            <div className="tcl-pricing-card">
              <div className="tcl-plan-header">
                <h3>Individual Exam</h3>
                <p className="tcl-plan-desc">One specific exam course</p>
              </div>
              <div className="tcl-price-display">
                <span className="tcl-currency">₹</span>
                <span className="tcl-amount">79</span>
                <span className="tcl-period">/6 months</span>
              </div>
              <ul className="tcl-plan-features">
                <li><FontAwesomeIcon icon={faCheck} /> 1 Exam Course (SSC / RRB / etc.)</li>
                <li><FontAwesomeIcon icon={faCheck} /> Exam-specific Mock Tests</li>
                <li><FontAwesomeIcon icon={faCheck} /> Speed & Accuracy Reports</li>
                <li><FontAwesomeIcon icon={faCheck} /> Email Support</li>
                <li><FontAwesomeIcon icon={faCheck} /> 6 Months Validity</li>
              </ul>
              <button className="tcl-btn btn-outline" onClick={() => handlePricingPlanPurchase('individual-exam')}>
                Enroll Now
              </button>
            </div>

            {/* Complete Typing Course - Popular */}
            <div className="tcl-pricing-card tcl-popular">
              <div className="tcl-popular-badge">⭐ Most Popular</div>
              <div className="tcl-plan-header">
                <h3>Complete Typing</h3>
                <p className="tcl-plan-desc">Full typing mastery course</p>
              </div>
              <div className="tcl-price-display">
                <span className="tcl-currency">₹</span>
                <span className="tcl-amount">199</span>
                <span className="tcl-period">/year</span>
              </div>
              <ul className="tcl-plan-features">
                <li><FontAwesomeIcon icon={faCheck} /> Complete Typing Course</li>
                <li><FontAwesomeIcon icon={faCheck} /> Basics to Advanced Lessons</li>
                <li><FontAwesomeIcon icon={faCheck} /> Speed & Accuracy Training</li>
                <li><FontAwesomeIcon icon={faCheck} /> Certificate Included</li>
                <li><FontAwesomeIcon icon={faCheck} /> 1 Year Validity</li>
              </ul>
              <button className="tcl-btn btn-primary" onClick={() => handlePricingPlanPurchase('complete-typing')}>
                Start Learning
              </button>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="tcl-section tcl-faq-section">
          <div className="tcl-gov-section-header">
            <h2 className="tcl-gov-section-title">Frequently Asked Questions</h2>
            <p className="tcl-gov-section-subtitle">Everything you need to know before enrolling</p>
          </div>

          <div className="tcl-faq-grid">
            {faqData.map((faq, index) => (
              <div key={index} className="tcl-faq-item">
                <div className="tcl-faq-question-wrapper">
                  <FontAwesomeIcon icon={faQuestionCircle} className="tcl-faq-q-icon" />
                  <h3 className="tcl-faq-question">{faq.question}</h3>
                </div>
                <p className="tcl-faq-answer">{faq.answer}</p>
              </div>
            ))}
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

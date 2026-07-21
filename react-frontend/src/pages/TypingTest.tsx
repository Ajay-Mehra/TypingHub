import React from 'react';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faKeyboard, 
  faFileAlt, 
  faCheckCircle,
  faBook,
  faCertificate,
  faChalkboardTeacher,
  faStar,
  faPenToSquare,
  faRocket,
  faSearch,
  faClipboardCheck,
  faHeadset,
  faShieldAlt,
  faGlobe,
  faAward,
  faUserGraduate,
  faHandshake,
  faChartBar,
  faSmile,
  faHeart,
  faLaptop,
  faLightbulb,
  faPlay,
  faQuestionCircle,
  faUserPlus as faRegister,
  faTrophy,
  faClock,
  faBullseye,
  faGraduationCap,
  faMedal,
  faUsers,
  faThumbsUp,
  faCog,
  faMobileAlt,
  faDesktop,
  faTabletAlt,
  faUsers as faGroup,
  faBell
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faTelegramPlane } from '@fortawesome/free-brands-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import './TypingTest.css';

  const config = {
  testName: 'Free Typing Test',
  timeLimit: 600,
  passageCategory: 'Typing Test', // Updated to match backend category
    qualificationCriteria: {
      minWpm: 25,
      minAccuracy: 85
    }
  };

// Structured data for SEO
const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Free Typing Test for Government Exams",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "INR"
  },
  "description": "Practice typing test with real exam patterns for SSC, RRB, and other government exams. Features include instant speed calculation, accuracy tracking, and detailed analysis.",
  "featureList": [
    "Real-time WPM calculation",
    "Accuracy tracking",
    "Error analysis",
    "Progress tracking",
    "Multiple language support",
    "Exam-specific patterns"
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "ratingCount": "1200",
    "bestRating": "5",
    "worstRating": "1"
  }
};

const TypingTest = () => {
  // const breadcrumbItems = [
  //   { label: 'Home', path: '/' },
  //   { label: 'Typing Test', path: '/typing-test', isLast: true }
  // ]; // Remove visual breadcrumb

  return (
    <div className="typing-test-page">
      <Helmet>
        <title>Free Typing Test for Government Exams | Practice SSC, RRB Typing</title>
        <meta name="description" content="Practice typing test with real exam patterns for SSC, RRB, and other government exams. Get instant speed calculation, accuracy tracking, and detailed analysis." />
        <meta name="keywords" content="free typing test, government exam typing, typing speed test, typing practice, SSC typing, RRB typing, online typing test, typing course, typing speed improvement, typing accuracy, government job typing, competitive exam typing" />
        <link rel="canonical" href="https://typinghub.in/typing-test" />
        
        {/* Open Graph / Social Media Meta Tags */}
        <meta property="og:title" content="Free Typing Test for Government Exams" />
        <meta property="og:description" content="Practice typing test with real exam patterns. Get instant speed and accuracy analysis." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://typinghub.in/typing-test" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Free Typing Test for Government Exams" />
        <meta name="twitter:description" content="Practice typing test with real exam patterns. Get instant analysis." />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta name="twitter:site" content="@typinghub" />
        
        {/* Additional Meta Tags */}
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="language" content="English" />
        <meta name="revisit-after" content="1 days" />
        <meta name="author" content="TypingHub" />
        <meta name="copyright" content="TypingHub" />
        <meta name="coverage" content="Worldwide" />
        <meta name="distribution" content="Global" />
        <meta name="rating" content="General" />
        <meta name="theme-color" content="#1976d2" />
        
        {/* Typing Test Specific Meta Tags */}
        <meta name="application-name" content="TypingHub Typing Test" />
        <meta name="category" content="Educational Software" />
        <meta name="classification" content="Typing Test Application" />
        
        {/* Enhanced Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Free Typing Test for Government Exams",
            "applicationCategory": "EducationalApplication",
            "operatingSystem": "Web",
            "url": "https://typinghub.in/typing-test",
            "description": "Practice typing test with real exam patterns for SSC, RRB, and other government exams. Features include instant speed calculation, accuracy tracking, and detailed analysis.",
            "featureList": [
              "Real-time WPM calculation",
              "Accuracy tracking",
              "Error analysis",
              "Progress tracking",
              "Multiple language support",
              "Exam-specific patterns",
              "Certificate generation",
              "Performance analytics"
            ],
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "INR",
              "availability": "https://schema.org/InStock"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.8",
              "ratingCount": "1200",
              "bestRating": "5",
              "worstRating": "1"
            },
            "author": {
              "@type": "Organization",
              "name": "TypingHub",
              "url": "https://typinghub.in"
            },
            "publisher": {
              "@type": "Organization",
              "name": "TypingHub",
              "url": "https://typinghub.in"
            },
            "mainEntity": {
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "What is a good typing speed for government exams?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A good typing speed for government exams is typically 30-35 WPM with 85-90% accuracy. However, requirements vary by exam and position."
                  }
                },
                {
                  "@type": "Question",
                  "name": "How is typing speed calculated?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Typing speed is calculated as Words Per Minute (WPM) = (Total Characters ÷ 5) ÷ Time in Minutes. The standard word length is considered 5 characters."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Can I practice typing in Hindi?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes! We offer typing practice in both English and Hindi. Many government exams require proficiency in both languages."
                  }
                }
              ]
            }
          })}
        </script>

        {/* HowTo Schema for rich results */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "HowTo",
            "name": "How to Take a Free Typing Test for Government Exams",
            "description": "Step-by-step guide to practice and pass typing tests for SSC, RRB, Police and other government exams using TypingHub.",
            "totalTime": "PT15M",
            "estimatedCost": { "@type": "MonetaryAmount", "currency": "INR", "value": "0" },
            "step": [
              {
                "@type": "HowToStep",
                "position": 1,
                "name": "Select your exam",
                "text": "Choose your target exam (SSC CGL, SSC CHSL, RRB NTPC, UP Police etc.) from the Exam Wise Test section."
              },
              {
                "@type": "HowToStep",
                "position": 2,
                "name": "Start the typing test",
                "text": "Click 'Start Test'. A passage will appear on screen. Begin typing as soon as the timer starts."
              },
              {
                "@type": "HowToStep",
                "position": 3,
                "name": "Type the passage",
                "text": "Type the displayed text accurately. Focus on accuracy first, then speed. Use all fingers with proper home-row positioning."
              },
              {
                "@type": "HowToStep",
                "position": 4,
                "name": "Check your results",
                "text": "After the test, view your WPM speed, accuracy percentage, error count, and comparison with exam cut-off requirements."
              },
              {
                "@type": "HowToStep",
                "position": 5,
                "name": "Download certificate",
                "text": "After completing 3 tests meeting the minimum criteria, download your free typing certificate with unique verification code."
              }
            ]
          })}
        </script>
      </Helmet>

      {/* Removed container div for full-width layout */}
      <TypingEngine config={config} />
      
      {/* Enhanced SEO-Rich Content Section */}
      <div className="typing-test-info-section">
        <div className="container">
          {/* 1. Key Platform Features Section */}
          <section className="exam-categories-clean">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" style={{ color: '#2563eb' }} />
              Master Government Exam Typing Tests
            </h2>
            <p className="home-section-subtext">
              Prepare for SSC, RRB, Police, and Court DEST exams with standardized passage practice, real-time WPM analytics &amp; government evaluation rules.
            </p>

            <div className="category-grid-clean">
              <div className="category-card-clean blue">
                <div className="category-icon-clean blue">
                  <FontAwesomeIcon icon={faRocket} />
                </div>
                <h3 className="category-title-clean">Real-Time Speed &amp; WPM Analysis</h3>
                <p className="category-desc-clean">Instant Gross WPM, Net WPM, accuracy %, and key depression calculation updated after every keystroke.</p>
              </div>

              <div className="category-card-clean green">
                <div className="category-icon-clean green">
                  <FontAwesomeIcon icon={faBullseye} />
                </div>
                <h3 className="category-title-clean">Government Exam Patterns</h3>
                <p className="category-desc-clean">Practice passages modeled strictly after SSC NIC software, TCS Rail, and High Court DEST standards.</p>
              </div>

              <div className="category-card-clean orange">
                <div className="category-icon-clean orange">
                  <FontAwesomeIcon icon={faCertificate} />
                </div>
                <h3 className="category-title-clean">Verified Skill Certificate</h3>
                <p className="category-desc-clean">Qualify 3 exam stages to generate your official PDF certificate with online QR verification.</p>
              </div>

              <div className="category-card-clean purple">
                <div className="category-icon-clean purple">
                  <FontAwesomeIcon icon={faMobileAlt} />
                </div>
                <h3 className="category-title-clean">Full Mobile &amp; OTG Support</h3>
                <p className="category-desc-clean">Connect physical keyboards via USB/OTG cable and practice seamlessly on mobile or tablet devices.</p>
              </div>

              <div className="category-card-clean teal">
                <div className="category-icon-clean teal">
                  <FontAwesomeIcon icon={faGlobe} />
                </div>
                <h3 className="category-title-clean">Bilingual English &amp; Hindi Practice</h3>
                <p className="category-desc-clean">Supports both English and Hindi Krutidev 010 &amp; Mangal Remington CBI / Inscript keyboard layouts.</p>
              </div>

              <div className="category-card-clean indigo">
                <div className="category-icon-clean indigo">
                  <FontAwesomeIcon icon={faChartBar} />
                </div>
                <h3 className="category-title-clean">Forensic Error Breakdown</h3>
                <p className="category-desc-clean">Detailed analysis separating full mistakes (omissions/substitutions) from half mistakes (case/spelling).</p>
              </div>
            </div>
          </section>

          {/* 2. Success Statistics & Achievements */}
          <section className="achievements-section-clean">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faUsers} className="home-section-icon" style={{ color: '#16a34a' }} />
              Success Stories &amp; Aspirant Reach
            </h2>
            <p className="home-section-subtext">Empowering thousands of aspirants across India to clear government typing skill tests.</p>
            
            <div className="achievements-grid-clean">
              <div className="achievement-card-clean blue">
                <span className="achievement-pill blue">ASPIRANTS ENROLLED</span>
                <div className="achievement-number-clean">50,000+</div>
                <div className="achievement-text-clean">Active Students Across India</div>
              </div>

              <div className="achievement-card-clean green">
                <span className="achievement-pill green">QUALIFYING RATE</span>
                <div className="achievement-number-clean">95%</div>
                <div className="achievement-text-clean">DEST Qualification Rate</div>
              </div>

              <div className="achievement-card-clean orange">
                <span className="achievement-pill orange">ISSUED CERTIFICATES</span>
                <div className="achievement-number-clean">5,000+</div>
                <div className="achievement-text-clean">Verified Certificates Issued</div>
              </div>

              <div className="achievement-card-clean purple">
                <span className="achievement-pill purple">COMMUNITY RATING</span>
                <div className="achievement-number-clean">4.8★</div>
                <div className="achievement-text-clean">User Satisfaction Score</div>
              </div>
            </div>
          </section>

          {/* 3. Expert Typing Tips & Preparation Guide */}
          <section className="certificate-info-section-clean">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faLightbulb} className="home-section-icon" style={{ color: '#ea580c' }} />
              Expert Typing Tips for Government Exams
            </h2>
            <p className="home-section-subtext">Proven strategies to boost your WPM speed and accuracy for competitive skill tests.</p>
            
            <div className="cert-steps-grid-clean">
              <div className="cert-step-card-clean">
                <span className="cert-step-number">TIP 01</span>
                <h3 className="cert-step-title">Master Touch Typing</h3>
                <p className="cert-step-desc">Keep your eyes on the screen, not the keyboard. Maintain home-row finger positioning (ASDF JKL;) to build muscle memory.</p>
              </div>

              <div className="cert-step-card-clean">
                <span className="cert-step-number">TIP 02</span>
                <h3 className="cert-step-title">Prioritize Accuracy Over Speed</h3>
                <p className="cert-step-desc">Accuracy is crucial in government exams. Aim for 95%+ accuracy first; speed naturally increases as mistakes drop.</p>
              </div>

              <div className="cert-step-card-clean">
                <span className="cert-step-number">TIP 03</span>
                <h3 className="cert-step-title">Practice Exam Mock Passages</h3>
                <p className="cert-step-desc">Use exam-specific mock tests to familiarize yourself with actual DEST passage lengths, font sizes, and punctuation.</p>
              </div>

              <div className="cert-step-card-clean">
                <span className="cert-step-number">TIP 04</span>
                <h3 className="cert-step-title">Consistent Daily Practice</h3>
                <p className="cert-step-desc">Practice for 30-45 minutes daily. Short, regular daily sessions build far greater muscle memory than long weekend sessions.</p>
              </div>

              <div className="cert-step-card-clean">
                <span className="cert-step-number">TIP 05</span>
                <h3 className="cert-step-title">Simulate Real Exam Restrictions</h3>
                <p className="cert-step-desc">Practice with 10-minute timers and backspace restrictions enabled to prepare yourself for strict exam conditions.</p>
              </div>

              <div className="cert-step-card-clean">
                <span className="cert-step-number">TIP 06</span>
                <h3 className="cert-step-title">Maintain Comfortable Posture</h3>
                <p className="cert-step-desc">Keep your back straight, feet flat on the floor, and elbows at a 90° angle to prevent wrist strain during long tests.</p>
              </div>
            </div>
          </section>

          {/* 4. Frequently Asked Questions — Home Page FAQ Cards */}
          <section className="faq-section-clean">
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
              Frequently Asked Questions
            </h2>
            <p className="home-section-subtext">Find quick answers to common queries regarding typing speed, exam guidelines, and certificates.</p>

            <div className="faq-grid-clean">
              <div className="faq-card-clean">
                <div className="faq-card-header">
                  <span className="faq-pill">WPM SPEED</span>
                  <h3>What is a good typing speed for government exams?</h3>
                </div>
                <p className="faq-answer-clean">
                  For most government exams like SSC CGL/CHSL, the requirement is 35 WPM in English (10500 KDPH) and 30 WPM in Hindi (9000 KDPH). We recommend aiming for 40+ WPM to maintain a safe margin.
                </p>
              </div>

              <div className="faq-card-clean">
                <div className="faq-card-header">
                  <span className="faq-pill">EVALUATION</span>
                  <h3>How is Net WPM calculated in government tests?</h3>
                </div>
                <p className="faq-answer-clean">
                  Net WPM = Gross WPM − (Total Error Penalty ÷ Test Duration in Minutes). Full mistakes (omitted/wrong words) deduct full penalties while half mistakes deduct 0.5.
                </p>
              </div>

              <div className="faq-card-clean">
                <div className="faq-card-header">
                  <span className="faq-pill">HINDI TYPING</span>
                  <h3>Can I practice Hindi typing on TypingHub?</h3>
                </div>
                <p className="faq-answer-clean">
                  Yes! TypingHub provides full practice support for Krutidev 010 and Mangal font (Remington CBI &amp; Inscript layouts) used in UP Police, High Court &amp; Railway exams.
                </p>
              </div>

              <div className="faq-card-clean">
                <div className="faq-card-header">
                  <span className="faq-pill">CERTIFICATE</span>
                  <h3>Is the TypingHub certificate valid for resume &amp; jobs?</h3>
                </div>
                <p className="faq-answer-clean">
                  Yes, TypingHub certificates contain a unique QR verification code and official score transcript, ideal for attaching to job applications, private roles, and resumes.
                </p>
              </div>
            </div>
          </section>

          {/* 5. Official Community & Aspirant Helpdesk — Exact LiveTypingTest.tsx UI */}
          <section className="achievements-section-clean" style={{ marginTop: '16px' }}>
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faUsers} className="home-section-icon" style={{ color: '#2563eb' }} />
              Join Official Aspirant Community
            </h2>
            <p className="home-section-subtext">Connect with fellow aspirants, receive passage schedule PDFs, and get instant exam updates.</p>

            <div className="lt-groups-grid-clean">
              <div className="lt-group-card-clean telegram">
                <div className="lt-group-icon-clean telegram">
                  <FontAwesomeIcon icon={faTelegramPlane} />
                </div>
                <div className="lt-group-text-clean">
                  <h3>Telegram Study Channel</h3>
                  <p>Get instant exam updates, daily passage schedule PDFs &amp; candidate doubt resolution.</p>
                </div>
                <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn telegram">
                  <FontAwesomeIcon icon={faTelegramPlane} /> Join Telegram
                </a>
              </div>

              <div className="lt-group-card-clean whatsapp">
                <div className="lt-group-icon-clean whatsapp">
                  <FontAwesomeIcon icon={faWhatsapp} />
                </div>
                <div className="lt-group-text-clean">
                  <h3>WhatsApp Aspirants Group</h3>
                  <p>Daily practice reminders, result notifications, roll number alerts &amp; helpdesk support.</p>
                </div>
                <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn whatsapp">
                  <FontAwesomeIcon icon={faWhatsapp} /> Join WhatsApp
                </a>
              </div>
            </div>
          </section>

          {/* 6. Quick Action Navigation Cards — Home Page resources-grid-clean */}
          <section className="resources-section-clean" style={{ marginTop: '16px' }}>
            <h2 className="home-section-heading">
              <FontAwesomeIcon icon={faRocket} className="home-section-icon" style={{ color: '#2563eb' }} />
              Explore More Typing Tools
            </h2>
            <p className="home-section-subtext">Choose your target practice module to accelerate your typing speed and clear DEST skill tests.</p>

            <div className="resources-grid-clean cols-3">
              <div className="resource-card-clean">
                <span className="resource-badge-pill blue">Exam Mock Tests</span>
                <h3 className="resource-title-clean">Exam-Wise Mock Tests</h3>
                <p className="resource-desc-clean">Practice 10 &amp; 15-minute mock tests tailored for SSC CGL, CHSL, RRB NTPC &amp; High Court DEST tests.</p>
                <a href="/exam-wise-test" className="resource-action-btn blue">Start Exam Mocks →</a>
              </div>

              <div className="resource-card-clean">
                <span className="resource-badge-pill green">Custom Practice</span>
                <h3 className="resource-title-clean">Custom Test Creator</h3>
                <p className="resource-desc-clean">Paste your own custom passages, set custom time limits, and practice targeted weak words.</p>
                <a href="/create-test" className="resource-action-btn green">Create Custom Test →</a>
              </div>

              <div className="resource-card-clean">
                <span className="resource-badge-pill purple">Skill Certification</span>
                <h3 className="resource-title-clean">Get Typing Certified</h3>
                <p className="resource-desc-clean">Complete 3 qualifying 10-minute exam stages to earn an official verified PDF speed certificate.</p>
                <a href="/typing-certificate-test" className="resource-action-btn purple">Get Certified Now →</a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TypingTest; 
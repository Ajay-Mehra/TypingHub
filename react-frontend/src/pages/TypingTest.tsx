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
          {/* Hero Information Section */}
          <div className="hero-info-section">
            <h2 className="section-title">
              <FontAwesomeIcon icon={faKeyboard} />
              Master Government Exam Typing Tests
            </h2>
            <p className="hero-description">
              Prepare for SSC, RRB, Police, and other government exams with our comprehensive typing test platform. 
              Practice with real exam patterns and get instant feedback on your speed and accuracy.
            </p>
          </div>

          {/* Key Features Grid */}
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FontAwesomeIcon icon={faRocket} />
              </div>
              <h3>Real-time Analysis</h3>
              <p>Get instant WPM calculation and accuracy tracking as you type</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <FontAwesomeIcon icon={faBullseye} />
              </div>
              <h3>Exam Pattern Based</h3>
              <p>Practice with content that matches actual government exam patterns</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <FontAwesomeIcon icon={faCertificate} />
              </div>
              <h3>Free Certificate</h3>
              <p>Earn typing certificates for qualified scores to boost your resume</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <FontAwesomeIcon icon={faMobileAlt} />
              </div>
              <h3>Mobile Friendly</h3>
              <p>Practice typing on any device - desktop, tablet, or mobile</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">
                <FontAwesomeIcon icon={faGlobe} />
              </div>
              <h3>Multi-language Support</h3>
              <p>Practice in both English and Hindi typing as per exam requirements</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <FontAwesomeIcon icon={faChartBar} />
              </div>
              <h3>Detailed Analytics</h3>
              <p>Track your progress with comprehensive performance reports</p>
            </div>
          </div>

          {/* Success Statistics */}
          <div className="success-stats-section">
            <h2 className="section-title">
              <FontAwesomeIcon icon={faUsers} />
              Success Stories & Statistics
            </h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <FontAwesomeIcon icon={faUserGraduate} />
                </div>
                <div className="stat-number">50,000+</div>
                <div className="stat-label">Students Enrolled</div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">
                  <FontAwesomeIcon icon={faAward} />
                </div>
                <div className="stat-number">95%</div>
                <div className="stat-label">Success Rate</div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">
                  <FontAwesomeIcon icon={faMedal} />
                </div>
                <div className="stat-number">5,000+</div>
                <div className="stat-label">Certificates Issued</div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">
                  <FontAwesomeIcon icon={faThumbsUp} />
                </div>
                <div className="stat-number">4.8★</div>
                <div className="stat-label">User Rating</div>
              </div>
            </div>
          </div>

          {/* Expert Tips Section */}
          <div className="tips-section">
            <h2 className="section-title">
              <FontAwesomeIcon icon={faLightbulb} />
              Expert Typing Tips for Government Exams
            </h2>
            <div className="tips-grid">
              <div className="tip-card">
                <div className="tip-number">01</div>
                <h3>Master Touch Typing</h3>
                <p>Learn to type without looking at the keyboard. Use all fingers and practice proper finger positioning for maximum speed and accuracy.</p>
              </div>
              
              <div className="tip-card">
                <div className="tip-number">02</div>
                <h3>Focus on Accuracy First</h3>
                <p>Start slow and prioritize accuracy over speed. Speed will naturally improve as you develop muscle memory and confidence.</p>
              </div>
              
              <div className="tip-card">
                <div className="tip-number">03</div>
                <h3>Practice Exam Patterns</h3>
                <p>Use our exam-specific tests to familiarize yourself with the type of content you'll encounter in actual government exams.</p>
              </div>
              
              <div className="tip-card">
                <div className="tip-number">04</div>
                <h3>Regular Practice Schedule</h3>
                <p>Practice for 30-45 minutes daily. Consistency is key to improving both speed and accuracy over time.</p>
              </div>
              
              <div className="tip-card">
                <div className="tip-number">05</div>
                <h3>Simulate Exam Conditions</h3>
                <p>Practice with time limits and disable backspace to simulate real exam conditions and build confidence.</p>
              </div>
              
              <div className="tip-card">
                <div className="tip-number">06</div>
                <h3>Learn Keyboard Shortcuts</h3>
                <p>Master common keyboard shortcuts to improve efficiency and reduce time spent on corrections during exams.</p>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="faq-section">
            <h2 className="section-title">
              <FontAwesomeIcon icon={faQuestionCircle} />
              Frequently Asked Questions
            </h2>
            <div className="faq-grid">
              <div className="faq-item">
                <h3>What is a good typing speed for government exams?</h3>
                <p>A good typing speed for government exams is typically 30-35 WPM with 85-90% accuracy. However, requirements vary by exam and position. We recommend aiming for 40+ WPM to ensure you pass comfortably.</p>
              </div>
              
              <div className="faq-item">
                <h3>How is typing speed calculated?</h3>
                <p>Typing speed is calculated as Words Per Minute (WPM) = (Total Characters ÷ 5) ÷ Time in Minutes. The standard word length is considered 5 characters, which is the industry standard.</p>
              </div>
              
              <div className="faq-item">
                <h3>Can I practice typing in Hindi?</h3>
                <p>Yes! We offer comprehensive Hindi typing practice with proper fonts (Krutidev, Mangal) that are commonly used in government exams. Our platform supports both Hindi and English typing practice.</p>
              </div>
              
              <div className="faq-item">
                <h3>How often should I practice typing?</h3>
                <p>For best results, practice typing for at least 30 minutes daily. Consistency is key to improving both speed and accuracy. Start with 15-minute sessions and gradually increase.</p>
              </div>
              
              <div className="faq-item">
                <h3>Is the typing certificate from TypingHub valid for government jobs?</h3>
                <p>Our certificates demonstrate your typing proficiency and can be included in your resume. However, government exams have their own typing tests that you must pass to qualify for the position.</p>
              </div>
              
              <div className="faq-item">
                <h3>Which typing software is used in government exams?</h3>
                <p>SSC uses NIC software, while RRB uses TCS platform. Our typing tests simulate these real exam environments, so you'll be familiar with the interface when you take the actual exam.</p>
              </div>
            </div>
          </div>

          {/* Enhanced Call to Action Section */}
          <div className="cta-section">
            <div className="cta-content">
              <h2 className="cta-title">
                Ready to Master Government Exam Typing? / सरकारी परीक्षा टाइपिंग में महारत के लिए तैयार?
              </h2>
              <p className="cta-description">
                Join thousands of successful students who have cleared government typing tests using our platform. 
                Start practicing today and improve your typing skills for better career opportunities.
                Consistent daily practice and exam-pattern mock tests help you build speed with confidence.
              </p>
              
              {/* Social Groups Section */}
              <div className="social-groups-section">
                <h3 className="social-groups-title">
                  <FontAwesomeIcon icon={faGroup} />
                  Join Our Study Groups / हमारे अध्ययन समूह से जुड़ें
                </h3>
                <p className="social-groups-description">
                  Connect with fellow aspirants, get exam updates, and share study tips in our active community groups.
                </p>
                <ul className="groups-top-points">
                  <li>Daily updates</li>
                  <li>Peer support</li>
                  <li>Practice resources</li>
                </ul>
                
                <div className="social-groups-grid">
                  <div className="social-group-card whatsapp-group">
                    <div className="group-icon">
                      <FontAwesomeIcon icon={faWhatsapp} />
                    </div>
                    <div className="group-content">
                      <h4>WhatsApp Study Group</h4>
                      <p>Instant updates, daily practice reminders, and quick doubt solving with fellow aspirants.</p>
                      <ul className="group-features">
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Daily exam updates</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Expert guidance</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Study material</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Exam notifications</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Practice tests</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Career guidance</li>
                      </ul>
                      <a 
                        href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="join-btn whatsapp-btn"
                      >
                        <FontAwesomeIcon icon={faWhatsapp} />
                        Join WhatsApp Group
                      </a>
                    </div>
                  </div>
                  
                  <div className="social-group-card telegram-group">
                    <div className="group-icon">
                      <FontAwesomeIcon icon={faTelegramPlane} />
                    </div>
                    <div className="group-content">
                      <h4>Telegram Study Channel</h4>
                      <p>Comprehensive study materials, exam notifications, and detailed guides on our Telegram channel.</p>
                      <ul className="group-features">
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Daily exam updates</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Expert guidance</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Study material</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Exam notifications</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Practice tests</li>
                        <li><FontAwesomeIcon icon={faCheckCircle} /> Career guidance</li>
                      </ul>
                      <a 
                        href="https://t.me/TypingHubOfficial"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="join-btn telegram-btn"
                      >
                        <FontAwesomeIcon icon={faTelegramPlane} />
                        Join Telegram Channel
                      </a>
                    </div>
                  </div>
                </div>

                <div className="groups-info">
                  <div className="info-card">
                    <div className="info-icon">
                      <FontAwesomeIcon icon={faUsers} />
                    </div>
                    <h4>5000+ Active Members</h4>
                    <p>Join thousands of aspirants preparing for government exams</p>
                  </div>
                  <div className="info-card">
                    <div className="info-icon">
                      <FontAwesomeIcon icon={faClock} />
                    </div>
                    <h4>24/7 Support</h4>
                    <p>Get help anytime from our community and experts</p>
                  </div>
                  <div className="info-card">
                    <div className="info-icon">
                      <FontAwesomeIcon icon={faBell} />
                    </div>
                    <h4>Instant Updates</h4>
                    <p>Never miss important exam notifications and deadlines</p>
                  </div>
                </div>
              </div>
              
              {/* Enhanced Features Highlights */}
              <div className="cta-highlights">
                <h3 className="cta-highlights-title">
                  <FontAwesomeIcon icon={faStar} />
                  Why Choose TypingHub? / TypingHub क्यों चुनें?
                </h3>
                <div className="cta-highlights-grid">
                  <div className="cta-highlight">
                    <div className="cta-highlight-icon">
                      <FontAwesomeIcon icon={faSearch} />
                    </div>
                    <span>Free Practice Tests / निःशुल्क अभ्यास टेस्ट</span>
                  </div>
                  <div className="cta-highlight">
                    <div className="cta-highlight-icon">
                      <FontAwesomeIcon icon={faChartBar} />
                    </div>
                    <span>Real-time Analysis / रियल-टाइम विश्लेषण</span>
                  </div>
                  <div className="cta-highlight">
                    <div className="cta-highlight-icon">
                      <FontAwesomeIcon icon={faCertificate} />
                    </div>
                    <span>Certificate Generation / प्रमाणपत्र सुविधा</span>
                  </div>
                  <div className="cta-highlight">
                    <div className="cta-highlight-icon">
                      <FontAwesomeIcon icon={faHeadset} />
                    </div>
                    <span>24/7 Support / चौबीसों घंटे सहायता</span>
                  </div>
                </div>
              </div>
              
              {/* Enhanced Action Buttons */}
              <div className="cta-buttons">
                <h3 className="cta-buttons-title">
                  <FontAwesomeIcon icon={faRocket} />
                  Get Started Today / आज ही शुरुआत करें
                </h3>
                <div className="cta-buttons-grid">
                  <a href="/exam-wise-test" className="cta-btn primary">
                    <div className="cta-btn-icon">
                      <FontAwesomeIcon icon={faSearch} />
                    </div>
                    <span className="cta-btn-text">Start Exam Practice Tests</span>
                  </a>
                  <a href="/create-test" className="cta-btn secondary">
                    <div className="cta-btn-icon">
                      <FontAwesomeIcon icon={faPenToSquare} />
                    </div>
                    <span className="cta-btn-text">Build Your Own Test</span>
                  </a>
                  <a href="/typing-course" className="cta-btn secondary">
                    <div className="cta-btn-icon">
                      <FontAwesomeIcon icon={faChalkboardTeacher} />
                    </div>
                    <span className="cta-btn-text">Master Typing Skills</span>
                  </a>
                  <a href="/contact-us" className="cta-btn contact">
                    <div className="cta-btn-icon">
                      <FontAwesomeIcon icon={faHeadset} />
                    </div>
                    <span className="cta-btn-text">Get Expert Help</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingTest; 
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch, faCheckCircle, faGraduationCap, faTrain, faUserTie, faBriefcase,
  faBalanceScale, faHospital, faShieldAlt, faGavel, faFileAlt, faClock,
  faChartLine, faBullseye, faCertificate, faMobileAlt, faBook, faKeyboard,
  faLaptopCode, faExclamationTriangle, faLightbulb
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faTelegramPlane } from '@fortawesome/free-brands-svg-icons';

import './ExamWiseTest.css';

const ExamWiseTest: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const navigate = useNavigate();

  const examCards = [
    {
      id: 'ssc-cgl',
      icon: faGraduationCap,
      title: 'SSC CGL',
      description: '2000 key depressions in 15 minutes. English & Hindi both.',
      link: '/ssc-cgl-test',
      category: 'SSC',
    },
    {
      id: 'ssc-chsl',
      icon: faGraduationCap,
      title: 'SSC CHSL',
      description: 'LDC/DEO posts. 35 WPM English, 30 WPM Hindi.',
      link: '/ssc-chsl-test',
      category: 'SSC',
    },
    {
      id: 'rrb-ntpc',
      icon: faTrain,
      title: 'RRB NTPC',
      description: '30 WPM, 10 minutes. Hindi and English passages.',
      link: '/rrb-ntpc-test',
      category: 'Railway',
    },
    {
      id: 'junior-assistant',
      icon: faBriefcase,
      title: 'Junior Assistant',
      description: 'State govt Junior Assistant typing with accurate practice.',
      link: '/junior-assistant-test',
      category: 'Government',
    },
    {
      id: 'superintendent',
      icon: faUserTie,
      title: 'Superintendent',
      description: 'Superintendent level typing with exam-like conditions.',
      link: '/superintendent-test',
      category: 'Government',
    },
    {
      id: 'junior-court-assistant',
      icon: faGavel,
      title: 'Jr. Court Assistant',
      description: 'Junior Court Assistant typing with legal terminology.',
      link: '/junior-court-assistant-test',
      category: 'Court',
    },
    {
      id: 'up-police',
      icon: faShieldAlt,
      title: 'UP Police',
      description: 'UP Police typing test with real exam patterns.',
      link: '/up-police-test',
      category: 'Police',
    },
    {
      id: 'bihar-police',
      icon: faShieldAlt,
      title: 'Bihar Police',
      description: 'Bihar Police typing test with exam-like passages.',
      link: '/bihar-police-test',
      category: 'Police',
    },
    {
      id: 'aiims-crc',
      icon: faHospital,
      title: 'AIIMS CRC',
      description: 'AIIMS Clinical Research Coordinator typing test.',
      link: '/aiims-crc-test',
      category: 'Medical',
    },
    {
      id: 'allahabad-high-court',
      icon: faBalanceScale,
      title: 'Allahabad High Court',
      description: 'High Court typing test with legal passages.',
      link: '/allahabad-high-court-test',
      category: 'Court',
    },
  ];

  // All unique categories
  const categories = ['All', ...Array.from(new Set(examCards.map(e => e.category)))];

  // Structured data for SEO
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Government Exam Typing Tests - SSC, RRB, NTPC",
    "description": "Free typing practice tests for SSC-CGL, SSC-CHSL, RRB-NTPC and other government exams.",
    "provider": { "@type": "Organization", "name": "TypingHub", "url": "https://typinghub.in" },
    "offers": examCards.map(exam => ({
      "@type": "Offer",
      "name": exam.title,
      "description": exam.description,
      "category": exam.category,
      "url": `https://typinghub.in${exam.link}`,
      "price": "0",
      "priceCurrency": "INR"
    }))
  };

  const handleExamClick = (examId: string) => {
    const exam = examCards.find(card => card.id === examId);
    if (exam) {
      localStorage.setItem('lastExamType', exam.title);
      navigate(exam.link);
    }
  };

  const filteredExams = examCards.filter(exam => {
    const matchesSearch =
      exam.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'All' || exam.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Key Features Section Component
  const KeyFeaturesSection = () => (
    <section className="key-features-section">
      <div className="features-container">
        <h2>Key Features for Government Exam Preparation</h2>
        <p className="features-subtitle">Everything you need to master typing for SSC, RRB, and other government exams</p>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#1976d2' }}>
              <FontAwesomeIcon icon={faFileAlt} />
            </div>
            <h3>Exam-Specific Passages</h3>
            <p>Content matching real exam patterns with government-style vocabulary and formatting.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#2e7d32' }}>
              <FontAwesomeIcon icon={faClock} />
            </div>
            <h3>Timed Practice Mode</h3>
            <p>Simulate actual exam conditions with precise timers for SSC, RRB, and other exams.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#e65100' }}>
              <FontAwesomeIcon icon={faChartLine} />
            </div>
            <h3>Detailed Analytics</h3>
            <p>Track speed, accuracy, weak areas, and progress over time with comprehensive reports.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#8e24aa' }}>
              <FontAwesomeIcon icon={faBullseye} />
            </div>
            <h3>Qualifying Criteria</h3>
            <p>Know exact passing standards for each exam — speed requirements, error limits, and more.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#1976d2' }}>
              <FontAwesomeIcon icon={faCertificate} />
            </div>
            <h3>Earn Certificates</h3>
            <p>Get recognized typing proficiency certificates to showcase your skills to employers.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon" style={{ background: '#2e7d32' }}>
              <FontAwesomeIcon icon={faMobileAlt} />
            </div>
            <h3>Mobile Responsive</h3>
            <p>Practice anytime, anywhere on desktop, tablet, or mobile with our responsive platform.</p>
          </div>
        </div>
      </div>
    </section>
  );

  // Why Exam-Specific Practice Matters Section Component
  const WhyExamSpecificSection = () => (
    <section className="why-exam-specific-section">
      <div className="why-container">
        <div className="why-header">
          <div className="why-icon">
            <FontAwesomeIcon icon={faLightbulb} />
          </div>
          <div className="why-header-text">
            <h2>Why Exam-Specific Practice Matters</h2>
            <p>Each government exam has unique requirements — generic typing practice won't prepare you for exam day</p>
          </div>
        </div>
        
        <div className="why-grid">
          <div className="why-card">
            <div className="why-card-icon" style={{ background: '#1976d2' }}>
              <FontAwesomeIcon icon={faBook} />
            </div>
            <h3>Different Speed Requirements</h3>
            <p>SSC CGL needs 25 WPM, CHSL requires 35 WPM (English) / 30 WPM (Hindi), and RRB NTPC expects 30 WPM. Each exam has specific keystroke targets and time limits.</p>
            <ul className="why-list">
              <li><span className="why-bullet">•</span> SSC CGL: 2000 key depressions in 15 minutes</li>
              <li><span className="why-bullet">•</span> SSC CHSL: 1750 keystrokes (LDC) in 10 minutes</li>
              <li><span className="why-bullet">•</span> RRB NTPC: 300 words (English) in 10 minutes</li>
            </ul>
          </div>

          <div className="why-card">
            <div className="why-card-icon" style={{ background: '#2e7d32' }}>
              <FontAwesomeIcon icon={faLaptopCode} />
            </div>
            <h3>Passage Display Formats</h3>
            <p>SSC CGL DEST uses printed passages you type from, while CHSL and RRB display passages on-screen. This changes how you read and maintain rhythm.</p>
            <ul className="why-list">
              <li><span className="why-bullet">•</span> SSC CGL: Read from printed paper, type on screen</li>
              <li><span className="why-bullet">•</span> SSC CHSL: On-screen passage with scrolling</li>
              <li><span className="why-bullet">•</span> RRB NTPC: On-screen with error tracking</li>
            </ul>
          </div>

          <div className="why-card">
            <div className="why-card-icon" style={{ background: '#e65100' }}>
              <FontAwesomeIcon icon={faKeyboard} />
            </div>
            <h3>Backspace & Error Handling</h3>
            <p>RRB NTPC completely disables the Backspace key — errors can't be corrected. SSC exams allow backspace. This requires completely different practice strategies.</p>
            <ul className="why-list">
              <li><span className="why-bullet">•</span> SSC CGL/CHSL: Backspace enabled, correction allowed</li>
              <li><span className="why-bullet">•</span> RRB NTPC: Backspace disabled, forward-only typing</li>
              <li><span className="why-bullet">•</span> Error classification: Full vs Half mistakes (RRB)</li>
            </ul>
          </div>

          <div className="why-card">
            <div className="why-card-icon" style={{ background: '#8e24aa' }}>
              <FontAwesomeIcon icon={faExclamationTriangle} />
            </div>
            <h3>Exam-Like Confidence Building</h3>
            <p>Practicing with exact exam formats reduces anxiety and improves performance. You'll know exactly what to expect on test day — no surprises.</p>
            <ul className="why-list">
              <li><span className="why-bullet">•</span> Familiarity with software interface</li>
              <li><span className="why-bullet">•</span> Understanding error tolerance limits</li>
              <li><span className="why-bullet">•</span> Mental preparation for exam pressure</li>
            </ul>
          </div>
        </div>

        <div className="why-cta">
          <div className="why-cta-content">
            <h3>Start practicing with exam-specific tests today</h3>
            <p>Choose your target exam above and practice with passages designed to match real test conditions</p>
          </div>
        </div>
      </div>
    </section>
  );

  // Preparation Tips Section Component
  const PreparationTipsSection = () => (
    <section className="preparation-tips-section">
      <div className="tips-container">
        <h2>Expert Preparation Tips</h2>
        <div className="tips-grid">
          <div className="tip-card">
            <div className="tip-number">01</div>
            <h3>Start with Accuracy</h3>
            <p>Focus on typing accurately first. Speed will naturally improve as you develop muscle memory and confidence.</p>
          </div>
          <div className="tip-card">
            <div className="tip-number">02</div>
            <h3>Practice Daily</h3>
            <p>Consistent daily practice of 30-45 minutes is more effective than long, infrequent sessions.</p>
          </div>
          <div className="tip-card">
            <div className="tip-number">03</div>
            <h3>Use Proper Posture</h3>
            <p>Maintain correct sitting position with feet flat, back straight, and wrists elevated for better performance.</p>
          </div>
          <div className="tip-card">
            <div className="tip-number">04</div>
            <h3>Learn Keyboard Layout</h3>
            <p>Practice without looking at the keyboard. Learn the position of all keys for faster typing.</p>
          </div>
          <div className="tip-card">
            <div className="tip-number">05</div>
            <h3>Take Mock Tests</h3>
            <p>Regularly take full-length mock tests to simulate real exam conditions and build stamina.</p>
          </div>
          <div className="tip-card">
            <div className="tip-number">06</div>
            <h3>Review Your Mistakes</h3>
            <p>Analyze your errors and focus on improving weak areas. Track your progress over time.</p>
          </div>
        </div>
      </div>
    </section>
  );

  // FAQ Section Component
  const FAQSection = () => (
    <section className="faq-section">
      <div className="faq-container">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-grid">
          <div className="faq-item">
            <h3>How many typing tests should I practice daily?</h3>
            <p>We recommend 2-3 typing tests daily, each lasting 10-15 minutes. Focus on quality practice rather than quantity.</p>
          </div>
          <div className="faq-item">
            <h3>Which language should I practice more - Hindi or English?</h3>
            <p>Practice both languages equally. Most government exams require proficiency in both. Focus on your weaker language initially.</p>
          </div>
          <div className="faq-item">
            <h3>How long does it take to improve typing speed?</h3>
            <p>With consistent practice, you can see improvement in 2-3 weeks. Significant improvement (10+ WPM) typically takes 2-3 months.</p>
          </div>
          <div className="faq-item">
            <h3>Are these mock tests similar to real exams?</h3>
            <p>Yes, our tests are designed to match real exam patterns, difficulty levels, and time constraints used in government typing tests.</p>
          </div>
          <div className="faq-item">
            <h3>What if I make mistakes during practice?</h3>
            <p>Mistakes are part of learning. Focus on accuracy first, then speed. Use our detailed reports to identify and improve weak areas.</p>
          </div>
          <div className="faq-item">
            <h3>Can I practice on mobile devices?</h3>
            <p>While possible, we recommend using a computer or laptop for practice as government exams are conducted on computers.</p>
          </div>
        </div>
      </div>
    </section>
  );

  // Study Groups Section Component
  const StudyGroupsSection = () => (
    <section className="study-groups-section">
      <div className="groups-container">
        <h2>Join Our Study Groups</h2>
        <p>Connect with fellow aspirants, get exam updates, and share study tips in our active community groups.</p>
        <ul className="groups-top-points">
          <li>Daily updates</li>
          <li>Peer support</li>
          <li>Practice resources</li>
        </ul>
        <div className="groups-grid">
          <div className="group-card whatsapp-group">
            <div className="group-icon">
              <FontAwesomeIcon icon={faWhatsapp} />
            </div>
            <div className="group-content">
              <h3>WhatsApp Study Group</h3>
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

          <div className="group-card telegram-group">
            <div className="group-icon">
              <FontAwesomeIcon icon={faTelegramPlane} />
            </div>
            <div className="group-content">
              <h3>Telegram Study Channel</h3>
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
              <i className="fas fa-users"></i>
            </div>
            <h4>5000+ Active Members</h4>
            <p>Join thousands of aspirants preparing for government exams</p>
          </div>
          <div className="info-card">
            <div className="info-icon">
              <i className="fas fa-clock"></i>
            </div>
            <h4>24/7 Support</h4>
            <p>Get help anytime from our community and experts</p>
          </div>
          <div className="info-card">
            <div className="info-icon">
              <i className="fas fa-bell"></i>
            </div>
            <h4>Instant Updates</h4>
            <p>Never miss important exam notifications and deadlines</p>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div id="exam-wise-test-page" className="exam-wise-test-page">
      <Helmet>
        <title>Government Exam Typing Tests - SSC, RRB, NTPC | TypingHub</title>
        <meta name="description" content="Practice typing tests for SSC-CGL, SSC-CHSL, RRB-NTPC and other government exams. Free mock tests with real exam patterns in Hindi and English." />
        <meta name="keywords" content="SSC typing test, RRB typing test, NTPC typing test, government exam typing, Hindi typing practice, English typing practice, SSC-CGL typing, SSC-CHSL typing" />
        <link rel="canonical" href="https://typinghub.in/exam-wise-test" />
        <meta property="og:title" content="Government Exam Typing Tests - SSC, RRB, NTPC" />
        <meta property="og:description" content="Free typing practice tests for SSC-CGL, SSC-CHSL, RRB-NTPC and other government exams." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://typinghub.in/exam-wise-test" />
        <meta property="og:image" content="https://typinghub.in/images/exam-wise-test-og.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Government Exam Typing Tests - SSC, RRB, NTPC" />
        <meta name="twitter:description" content="Free typing practice tests for SSC-CGL, SSC-CHSL, RRB-NTPC and other government exams." />
        <meta name="twitter:image" content="https://typinghub.in/images/exam-wise-test-og.webp" />
        <meta name="robots" content="index, follow" />
        <meta name="author" content="TypingHub" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <div className="main-content">
        <div className="container">
          <div className="panel">

            {/* Page heading + logos */}
            <div className="page-heading">
              <div className="page-heading-text">
                <h2>Government Exam Typing Tests</h2>
                <p>Select a category and pick your exam to start practicing</p>
              </div>
              <div className="page-heading-logos">
                <div className="org-logo-item">
                  <img src="/images/SSC.webp" alt="SSC" width={44} height={44}
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/SSC.png'; }} />
                  <span>SSC</span>
                </div>
                <div className="org-logo-item">
                  <img src="/images/RAILWAY.webp" alt="Railway" width={44} height={44}
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/RAILWAY.png'; }} />
                  <span>Railway</span>
                </div>
                <div className="org-logo-item">
                  <img src="/images/court.webp" alt="Court" width={44} height={44}
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/court.png'; }} />
                  <span>Court</span>
                </div>
                <div className="org-logo-item">
                  <img src="/images/Cbse.webp" alt="CBSE" width={44} height={44}
                    onError={(e) => { (e.target as HTMLImageElement).src = '/images/Cbse.png'; }} />
                  <span>CBSE</span>
                </div>
                {/* Placeholder slots for future logos */}
                <div className="org-logo-item org-logo-placeholder">
                  <div className="logo-placeholder-box" />
                  <span>Soon</span>
                </div>
                <div className="org-logo-item org-logo-placeholder">
                  <div className="logo-placeholder-box" />
                  <span>Soon</span>
                </div>
              </div>
            </div>

            {/* Toolbar: category tabs (left) + search (right) */}
            <div className="exam-toolbar">
              <div className="category-tabs">
                {categories.map(cat => (
                  <button
                    key={cat}
                    className={`cat-tab${activeCategory === cat ? ' active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                    <span className="cat-count">
                      {cat === 'All' ? examCards.length : examCards.filter(e => e.category === cat).length}
                    </span>
                  </button>
                ))}
              </div>

              <div className="search-input-wrap">
                <FontAwesomeIcon icon={faSearch} className="search-icon" aria-hidden="true" />
                <input
                  type="text"
                  id="examSearchInput"
                  placeholder="Search exams..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <span className="search-count">{filteredExams.length} found</span>
                )}
              </div>
            </div>

            {/* Exams Grid */}
            <div className="exams-section">
              <section className="panel-container">
                {filteredExams.length > 0 ? (
                  filteredExams.map(exam => (
                    <div
                      key={exam.id}
                      className="exam-card"
                      data-exam={exam.id}
                      onClick={() => handleExamClick(exam.id)}
                    >
                      <div className="exam-icon">
                        <FontAwesomeIcon icon={exam.icon} />
                      </div>
                      <div className="exam-content">
                        <h5>{exam.title}</h5>
                        <p>{exam.description}</p>
                        <span className="exam-category">{exam.category}</span>
                      </div>
                      <div className="exam-footer">
                        <span className="exam-price">FREE</span>
                        <button
                          className="btn btn-primary"
                          onClick={(e) => { e.stopPropagation(); handleExamClick(exam.id); }}
                        >
                          Start Test
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-results">
                    <FontAwesomeIcon icon={faSearch} />
                    <h3>No exams found</h3>
                    <p>Try adjusting your search or category filter</p>
                  </div>
                )}
              </section>
            </div>

          </div>
        </div>
      </div>

      <KeyFeaturesSection />
      <WhyExamSpecificSection />
      <PreparationTipsSection />
      <FAQSection />
      <StudyGroupsSection />
    </div>
  );
};

export default ExamWiseTest;

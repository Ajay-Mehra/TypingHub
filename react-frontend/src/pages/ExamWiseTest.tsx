import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch, faCheckCircle, faGraduationCap, faTrain, faUserTie, faBriefcase,
  faBalanceScale, faHospital, faShieldAlt, faGavel, faFileAlt, faClock,
  faChartLine, faBullseye, faCertificate, faMobileAlt, faBook, faKeyboard,
  faLaptopCode, faExclamationTriangle, faLightbulb, faQuestionCircle, faUsers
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
      description: 'Official DEST module typing test with real exam passages.',
      link: '/ssc-cgl-test',
      category: 'SSC',
    },
    {
      id: 'ssc-chsl',
      icon: faGraduationCap,
      title: 'SSC CHSL',
      description: 'Skill test for LDC, JSA and Data Entry Operator posts.',
      link: '/ssc-chsl-test',
      category: 'SSC',
    },
    {
      id: 'rrb-ntpc',
      icon: faTrain,
      title: 'RRB NTPC',
      description: 'Official Railway skill test for Sr. Clerk & Jr. Accounts Assistant.',
      link: '/rrb-ntpc-test',
      category: 'Railway',
    },
    {
      id: 'junior-assistant',
      icon: faBriefcase,
      title: 'Junior Assistant',
      description: 'Standard typing practice for state & central Junior Assistant exams.',
      link: '/junior-assistant-test',
      category: 'Government',
    },
    {
      id: 'superintendent',
      icon: faUserTie,
      title: 'Superintendent',
      description: 'High-precision clerical typing test for Superintendent exams.',
      link: '/superintendent-test',
      category: 'Government',
    },
    {
      id: 'junior-court-assistant',
      icon: faGavel,
      title: 'Jr. Court Assistant',
      description: 'Court typing practice with legal terminology & judicial text.',
      link: '/junior-court-assistant-test',
      category: 'Court',
    },
    {
      id: 'up-police',
      icon: faShieldAlt,
      title: 'UP Police',
      description: 'Official UP Police typing test for Computer Operator posts.',
      link: '/up-police-test',
      category: 'Police',
    },
    {
      id: 'bihar-police',
      icon: faShieldAlt,
      title: 'Bihar Police',
      description: 'Typing skill test for Bihar Police Steno & Data Entry Operator.',
      link: '/bihar-police-test',
      category: 'Police',
    },
    {
      id: 'aiims-crc',
      icon: faHospital,
      title: 'AIIMS CRC',
      description: 'Medical & administrative typing test for AIIMS staff recruitment.',
      link: '/aiims-crc-test',
      category: 'Medical',
    },
    {
      id: 'allahabad-high-court',
      icon: faBalanceScale,
      title: 'Allahabad High Court',
      description: 'Official AHC legal typing simulation with real court judgment text.',
      link: '/allahabad-high-court-test',
      category: 'Court',
    },
    {
      id: 'kvs-nvs',
      icon: faGraduationCap,
      title: 'KVS / NVS',
      description: 'Typing test practice for Kendriya & Navodaya Vidyalaya JSA posts.',
      link: '/kvs-nvs-test',
      category: 'Central',
    },
    {
      id: 'delhi-police-hcm',
      icon: faShieldAlt,
      title: 'Delhi Police HCM',
      description: 'Official Delhi Police HCM 25-mark typing skill test.',
      link: '/delhi-police-hcm-test',
      category: 'Police',
    },
    {
      id: 'epfo-ssa',
      icon: faBriefcase,
      title: 'EPFO SSA',
      description: 'Official NTA skill test practice for EPFO Social Security Assistant.',
      link: '/epfo-ssa-test',
      category: 'Central',
    },
    {
      id: 'rsmssb-ldc',
      icon: faFileAlt,
      title: 'RSMSSB LDC',
      description: 'Phase-II typing test for Rajasthan RSSB LDC & Junior Assistant.',
      link: '/rsmssb-ldc-test',
      category: 'State',
    },
    {
      id: 'upsssc-ja',
      icon: faFileAlt,
      title: 'UPSSSC Junior Assistant',
      description: 'Official UPSSSC typing test in Krutidev & Mangal font options.',
      link: '/upsssc-junior-assistant-test',
      category: 'State',
    },
    {
      id: 'mp-cpct',
      icon: faLaptopCode,
      title: 'MP CPCT',
      description: 'Mandatory MP government typing scorecard certification test.',
      link: '/mp-cpct-test',
      category: 'State',
    },
    {
      id: 'psssb-clerk',
      icon: faFileAlt,
      title: 'PSSSB Clerk',
      description: 'Punjab SSSC clerk typing test in Raavi font & English.',
      link: '/psssb-clerk-test',
      category: 'State',
    },
    {
      id: 'district-court',
      icon: faGavel,
      title: 'District Court',
      description: 'Legal typing practice with court judgments for Reader & Typist posts.',
      link: '/district-court-test',
      category: 'Court',
    },
    {
      id: 'supreme-court-jca',
      icon: faGavel,
      title: 'Supreme Court JCA',
      description: 'Official Supreme Court of India legal typing test with court judgments.',
      link: '/supreme-court-jca-test',
      category: 'Court',
    },
    {
      id: 'delhi-high-court',
      icon: faBalanceScale,
      title: 'Delhi High Court',
      description: 'Delhi High Court Junior Judicial Assistant legal typing test.',
      link: '/delhi-high-court-test',
      category: 'Court',
    },
    {
      id: 'patna-high-court',
      icon: faGavel,
      title: 'Patna High Court',
      description: 'Patna High Court skill test for Assistant & Typist recruitment.',
      link: '/patna-high-court-test',
      category: 'Court',
    },
    {
      id: 'rajasthan-high-court',
      icon: faBalanceScale,
      title: 'Rajasthan High Court',
      description: 'Speed and efficiency typing test for Rajasthan High Court LDC.',
      link: '/rajasthan-high-court-test',
      category: 'Court',
    },
    {
      id: 'punjab-haryana-high-court',
      icon: faGavel,
      title: 'Punjab & Haryana HC',
      description: 'Official PHHC Subordinate Court Clerk legal typing practice test.',
      link: '/punjab-haryana-high-court-test',
      category: 'Court',
    },
    {
      id: 'mp-high-court',
      icon: faBalanceScale,
      title: 'MP High Court',
      description: 'MP High Court AG-3 typing test with Remington Gail font layout.',
      link: '/mp-high-court-test',
      category: 'Court',
    },
    {
      id: 'bombay-high-court',
      icon: faGavel,
      title: 'Bombay High Court',
      description: 'Legal typing test for Bombay High Court & District Court clerks.',
      link: '/bombay-high-court-test',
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
    <section className="exam-categories-clean">
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" style={{ color: '#2563eb' }} />
        Key Features for Government Exam Preparation
      </h2>
      <p className="home-section-subtext">Everything you need to master typing for SSC, RRB, Police, and Court DEST exams</p>
      
      <div className="category-grid-clean">
        <div className="category-card-clean blue">
          <div className="category-icon-clean blue">
            <FontAwesomeIcon icon={faFileAlt} />
          </div>
          <h3 className="category-title-clean">Exam-Specific Passages</h3>
          <p className="category-desc-clean">Content matching real exam patterns with government-style vocabulary, numbers, and formatting.</p>
        </div>

        <div className="category-card-clean green">
          <div className="category-icon-clean green">
            <FontAwesomeIcon icon={faClock} />
          </div>
          <h3 className="category-title-clean">Timed Practice Mode</h3>
          <p className="category-desc-clean">Simulate actual exam conditions with precise 10 &amp; 15-minute timers for SSC, RRB, and Court DEST tests.</p>
        </div>

        <div className="category-card-clean orange">
          <div className="category-icon-clean orange">
            <FontAwesomeIcon icon={faChartLine} />
          </div>
          <h3 className="category-title-clean">Detailed Performance Analytics</h3>
          <p className="category-desc-clean">Track speed (Gross/Net WPM), accuracy %, key depressions, and error breakdowns after every attempt.</p>
        </div>

        <div className="category-card-clean purple">
          <div className="category-icon-clean purple">
            <FontAwesomeIcon icon={faBullseye} />
          </div>
          <h3 className="category-title-clean">Official Qualifying Criteria</h3>
          <p className="category-desc-clean">Know exact passing standards for each exam — speed requirements (30/35 WPM), error cutoff limits, and penalties.</p>
        </div>

        <div className="category-card-clean teal">
          <div className="category-icon-clean teal">
            <FontAwesomeIcon icon={faCertificate} />
          </div>
          <h3 className="category-title-clean">Verified Skill Certificate</h3>
          <p className="category-desc-clean">Qualify 3 exam stages to earn an official verified PDF typing certificate with online QR verification.</p>
        </div>

        <div className="category-card-clean indigo">
          <div className="category-icon-clean indigo">
            <FontAwesomeIcon icon={faMobileAlt} />
          </div>
          <h3 className="category-title-clean">Full Mobile &amp; OTG Compatibility</h3>
          <p className="category-desc-clean">Connect physical keyboards via USB/OTG cable and practice seamlessly on mobile, tablet, or desktop.</p>
        </div>
      </div>
    </section>
  );

  // Why Exam-Specific Practice Matters Section Component
  const WhyExamSpecificSection = () => (
    <section className="certificate-info-section-clean">
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faLightbulb} className="home-section-icon" style={{ color: '#ea580c' }} />
        Why Exam-Specific Practice Matters
      </h2>
      <p className="home-section-subtext">Each government exam has unique requirements — generic typing practice won't prepare you for real exam day conditions.</p>

      <div className="cert-steps-grid-clean">
        <div className="cert-step-card-clean">
          <span className="cert-step-number">REQUIREMENT 01</span>
          <h3 className="cert-step-title">Speed &amp; Key Depressions</h3>
          <p className="cert-step-desc">
            SSC CGL needs 2000 KDPH in 15 mins, CHSL requires 35 WPM (English) / 30 WPM (Hindi), and RRB NTPC expects 30 WPM in 10 mins.
          </p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">REQUIREMENT 02</span>
          <h3 className="cert-step-title">Passage Display Formats</h3>
          <p className="cert-step-desc">
            SSC CGL DEST uses printed paper passages to type from, while CHSL and RRB display passages on-screen with automatic auto-scroll.
          </p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">REQUIREMENT 03</span>
          <h3 className="cert-step-title">Backspace &amp; Error Handling</h3>
          <p className="cert-step-desc">
            RRB NTPC completely disables the Backspace key for forward-only typing, whereas SSC exams allow backspace for corrections.
          </p>
        </div>
      </div>
    </section>
  );

  // Preparation Tips Section Component
  const PreparationTipsSection = () => (
    <section className="certificate-info-section-clean">
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faGraduationCap} className="home-section-icon" style={{ color: '#16a34a' }} />
        Expert Preparation Tips for Skill Tests
      </h2>
      <p className="home-section-subtext">Proven guidelines to improve WPM speed, maintain steady accuracy, and build confidence under pressure.</p>

      <div className="cert-steps-grid-clean">
        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 01</span>
          <h3 className="cert-step-title">Prioritize Accuracy First</h3>
          <p className="cert-step-desc">Focus on typing accurately without looking at the keyboard. Speed naturally improves as muscle memory forms.</p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 02</span>
          <h3 className="cert-step-title">Daily 30-45 Min Practice</h3>
          <p className="cert-step-desc">Consistent daily practice of 30-45 minutes is far more effective than occasional long weekend practice sessions.</p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 03</span>
          <h3 className="cert-step-title">Proper Posture &amp; Wrist Position</h3>
          <p className="cert-step-desc">Sit with your back straight, feet flat on the floor, and wrists slightly elevated above the desk to prevent strain.</p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 04</span>
          <h3 className="cert-step-title">Master Touch Typing Layout</h3>
          <p className="cert-step-desc">Keep your fingers anchored on the home row keys (ASDF JKL;) and practice without looking down at the physical keys.</p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 05</span>
          <h3 className="cert-step-title">Take Full-Length Mock Tests</h3>
          <p className="cert-step-desc">Regularly take 10-minute and 15-minute mock tests under timed exam conditions to build focus and stamina.</p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 06</span>
          <h3 className="cert-step-title">Analyze Diagnostic Reports</h3>
          <p className="cert-step-desc">Review your error breakdown after every test and practice weak keys/words to eliminate recurring mistakes.</p>
        </div>
      </div>
    </section>
  );

  // FAQ Section Component
  const FAQSection = () => (
    <section className="faq-section-clean">
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
        Frequently Asked Questions
      </h2>
      <p className="home-section-subtext">Find quick answers to common queries regarding exam mock tests, language options, and software rules.</p>

      <div className="faq-grid-clean">
        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">PRACTICE COUNT</span>
            <h3>How many typing tests should I practice daily?</h3>
          </div>
          <p className="faq-answer-clean">
            We recommend 2-3 full 10 to 15-minute mock tests daily. Quality practice with careful error review is far more effective than high volume practice without focus.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">BILINGUAL</span>
            <h3>Which language should I practice more — Hindi or English?</h3>
          </div>
          <p className="faq-answer-clean">
            Practice as per your targeted exam notification. If your exam requires both (e.g. UP Police or Court exams), dedicate equal time to both languages.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">SPEED IMPROVEMENT</span>
            <h3>How long does it take to increase speed by 10 WPM?</h3>
          </div>
          <p className="faq-answer-clean">
            With focused daily practice of 30-45 minutes, candidates typically observe a 5 to 10 WPM speed increase within 3 to 4 weeks.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">SIMULATION</span>
            <h3>Are these mock tests identical to real government exams?</h3>
          </div>
          <p className="faq-answer-clean">
            Yes, our mock tests simulate actual NIC (SSC) and TCS (RRB) software interfaces, word counts, font options, and time constraints.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">ERRORS</span>
            <h3>What if I make mistakes during practice tests?</h3>
          </div>
          <p className="faq-answer-clean">
            Mistakes help pinpoint weak finger movements. Use our post-test diagnostic summary to see whether errors were full mistakes or half mistakes.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">HARDWARE</span>
            <h3>Can I practice on mobile or tablet devices?</h3>
          </div>
          <p className="faq-answer-clean">
            Yes! Connect an external physical keyboard via USB/OTG cable to your mobile device for authentic physical keyboard practice.
          </p>
        </div>
      </div>
    </section>
  );

  // Study Groups Section Component
  const StudyGroupsSection = () => (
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

      <section className="panel">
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
      </section>

      <KeyFeaturesSection />
      <WhyExamSpecificSection />
      <PreparationTipsSection />
      <FAQSection />
      <StudyGroupsSection />
    </div>
  );
};

export default ExamWiseTest;

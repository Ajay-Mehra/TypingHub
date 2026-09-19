import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch, faCheckCircle, faGraduationCap, faTrain, faUserTie, faBriefcase,
  faBalanceScale, faHospital, faShieldAlt, faGavel, faFileAlt, faClock,
  faChartLine, faBullseye, faCertificate, faMobileAlt, faBook, faKeyboard,
  faLaptopCode, faExclamationTriangle, faLightbulb, faQuestionCircle, faUsers,
  faClipboardCheck
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faTelegramPlane } from '@fortawesome/free-brands-svg-icons';
import { relatedGuidesForRoute } from '../data/examRelatedGuides';

import '../styles/th-system.css';
import './ExamWiseTest.css';

// FAQ content — one source for the visible cards and the FAQPage schema.
const examFaqs = [
  {
    topic: 'Choosing',
    q: 'Which exam module should I practise?',
    a: 'Practise the module named in your own notification. Speed, duration and error rules differ between exams, so a score on one does not predict a pass on another.'
  },
  {
    topic: 'Bilingual',
    q: 'Should I practise Hindi or English?',
    a: 'Follow your notification. If it allows either, pick one and stay with it. If your exam tests both, such as several police and court posts, split practice time evenly.'
  },
  {
    topic: 'Speed gain',
    q: 'How long does 10 WPM take to gain?',
    a: 'With focused daily practice of 30 to 45 minutes, most candidates see a 5 to 10 WPM gain in three to four weeks. Accuracy usually improves first, speed follows.'
  },
  {
    topic: 'Realism',
    q: 'Are these mocks the same as the real exam?',
    a: 'They mirror the NIC and TCS interfaces on word count, font options, duration and backspace behaviour. The official test is still conducted by the exam authority.'
  },
  {
    topic: 'Errors',
    q: 'What should I do about mistakes in practice?',
    a: 'Read the post-test breakdown. It separates full mistakes from half mistakes, so you can see whether you are losing marks on whole words or only on spacing and capitals.'
  },
  {
    topic: 'Hardware',
    q: 'Can I practise on a phone or tablet?',
    a: 'Yes, with a physical keyboard connected over USB or OTG. The real test is always on a full-size keyboard, so practise on one whenever you can.'
  }
];

const ExamWiseTest: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const navigate = useNavigate();

  const examCards = [
    {
      id: 'ssc-cgl',
      icon: faGraduationCap,
      title: 'SSC CGL DEST Typing Test',
      description: '2,000 key depressions in 15 minutes computer Data Entry Speed Test for Tax Assistant & Executive posts.',
      link: '/ssc-cgl-test',
      category: 'SSC',
    },
    {
      id: 'ssc-chsl',
      icon: faGraduationCap,
      title: 'SSC CHSL Typing Test',
      description: '1,750 key depressions in 10 minutes (35 WPM English / 30 WPM Hindi) on official TCS / NIC software pattern.',
      link: '/ssc-chsl-test',
      category: 'SSC',
    },
    {
      id: 'rrb-ntpc',
      icon: faTrain,
      title: 'RRB NTPC Typing Skill Test',
      description: 'Railway Senior Clerk & Typist test — 30 WPM English / 25 WPM Hindi (Krutidev / Mangal) with 5% error margin.',
      link: '/rrb-ntpc-test',
      category: 'Railway',
    },
    {
      id: 'junior-assistant',
      icon: faBriefcase,
      title: 'Junior Assistant Typing Test',
      description: 'Clerical grade typing skill test for State & Central Government Junior Assistant recruitment.',
      link: '/junior-assistant-test',
      category: 'Government',
    },
    {
      id: 'superintendent',
      icon: faUserTie,
      title: 'Superintendent Typing Test',
      description: 'High-precision departmental clerical examination matching administrative Superintendent standards.',
      link: '/superintendent-test',
      category: 'Government',
    },
    {
      id: 'junior-court-assistant',
      icon: faGavel,
      title: 'Junior Court Assistant DEST',
      description: 'Legal passage typing practice with judicial terminology matching High Court & Subordinate Court standards.',
      link: '/junior-court-assistant-test',
      category: 'Court',
    },
    {
      id: 'up-police',
      icon: faShieldAlt,
      title: 'UP Police Computer Operator / Clerk Test',
      description: 'UP Police Computer Operator & ASI Clerk exam — 25 WPM Hindi (Unicode / Krutidev) & 30 WPM English.',
      link: '/up-police-test',
      category: 'Police',
    },
    {
      id: 'bihar-police',
      icon: faShieldAlt,
      title: 'Bihar Police Typist & Clerk Test',
      description: 'Steno typist and clerk grade typing practice following Bihar Police exam specifications (Mangal layout).',
      link: '/bihar-police-test',
      category: 'Police',
    },
    {
      id: 'aiims-crc',
      icon: faHospital,
      title: 'AIIMS CRC & DEO Typing Test',
      description: 'Computer Reservation Clerk, DEO & Cashier typing skill test with medical record terminology.',
      link: '/aiims-crc-test',
      category: 'Medical',
    },
    {
      id: 'allahabad-high-court',
      icon: faBalanceScale,
      title: 'Allahabad High Court Typing Test',
      description: 'AHC RO, ARO & Group C / D clerk typing test — 25 WPM Hindi (Mangal / Inscript) & 30 WPM English.',
      link: '/allahabad-high-court-test',
      category: 'Court',
    },
    {
      id: 'kvs-nvs',
      icon: faGraduationCap,
      title: 'KVS / NVS JSA Typing Test',
      description: 'Kendriya & Navodaya Vidyalaya Junior Secretariat Assistant test — 35 WPM English or 30 WPM Hindi.',
      link: '/kvs-nvs-test',
      category: 'Central',
    },
    {
      id: 'delhi-police-hcm',
      icon: faShieldAlt,
      title: 'Delhi Police HCM Typing Test',
      description: 'Head Constable Ministerial 25-mark speed test — 30 WPM English or 25 WPM Hindi in 10 minutes.',
      link: '/delhi-police-hcm-test',
      category: 'Police',
    },
    {
      id: 'epfo-ssa',
      icon: faBriefcase,
      title: 'EPFO SSA Skill Test',
      description: 'Social Security Assistant phase-II typing test — 35 WPM English or 30 WPM Hindi (10,500 KDPH) in 10 minutes.',
      link: '/epfo-ssa-test',
      category: 'Central',
    },
    {
      id: 'rsmssb-ldc',
      icon: faFileAlt,
      title: 'RSMSSB / RSSB LDC Typing Test',
      description: 'Rajasthan Lower Division Clerk & Junior Assistant typing test — Hindi & English speed and efficiency tests.',
      link: '/rsmssb-ldc-test',
      category: 'State',
    },
    {
      id: 'upsssc-ja',
      icon: faFileAlt,
      title: 'UPSSSC Junior Assistant Typing Test',
      description: 'UPSSSC Clerk & JA qualifying skill test — 25 WPM Hindi (Mangal / Krutidev 010) & 30 WPM English.',
      link: '/upsssc-junior-assistant-test',
      category: 'State',
    },
    {
      id: 'mp-cpct',
      icon: faLaptopCode,
      title: 'MP CPCT Typing Test',
      description: 'Madhya Pradesh Computer Proficiency Certification Test — Hindi Remington Gail & English speed examination.',
      link: '/mp-cpct-test',
      category: 'State',
    },
    {
      id: 'psssb-clerk',
      icon: faFileAlt,
      title: 'PSSSB Clerk Typing Test',
      description: 'Punjab Subordinate Services clerk typing test — 30 WPM Punjabi (Raavi font) & English skill test standards.',
      link: '/psssb-clerk-test',
      category: 'State',
    },
    {
      id: 'district-court',
      icon: faGavel,
      title: 'District & Sessions Court Typing Test',
      description: 'Subordinate judiciary clerk and copyist recruitment typing practice with legal passage vocabulary.',
      link: '/district-court-test',
      category: 'Court',
    },
    {
      id: 'supreme-court-jca',
      icon: faGavel,
      title: 'Supreme Court JCA Typing Test',
      description: 'Supreme Court Junior Court Assistant test — 35 WPM on computer with legal and judicial passage simulation.',
      link: '/supreme-court-jca-test',
      category: 'Court',
    },
    {
      id: 'delhi-high-court',
      icon: faBalanceScale,
      title: 'Delhi High Court SPA & JJA Typing Test',
      description: 'Judicial assistant & personal assistant legal typing test — 35 to 40 WPM on Delhi High Court examination pattern.',
      link: '/delhi-high-court-test',
      category: 'Court',
    },
    {
      id: 'patna-high-court',
      icon: faGavel,
      title: 'Patna High Court Assistant Typing Test',
      description: 'Legal passage and judgment typing practice for Patna High Court Assistant & Computer Operator posts.',
      link: '/patna-high-court-test',
      category: 'Court',
    },
    {
      id: 'rajasthan-high-court',
      icon: faBalanceScale,
      title: 'Rajasthan High Court Clerk & JJA Test',
      description: 'RHC Lower Division Clerk & Junior Judicial Assistant test — Hindi & English speed and formatting efficiency.',
      link: '/rajasthan-high-court-test',
      category: 'Court',
    },
    {
      id: 'punjab-haryana-high-court',
      icon: faGavel,
      title: 'Punjab & Haryana High Court Clerk Test',
      description: 'SSSBSC High Court Clerk typing test — 30 WPM on computer with legal terminology and judgment text.',
      link: '/punjab-haryana-high-court-test',
      category: 'Court',
    },
    {
      id: 'mp-high-court',
      icon: faBalanceScale,
      title: 'MP High Court AG-III & Steno Typist Test',
      description: 'Assistant Grade-3 & Court Typist legal typing test — 30 WPM Hindi Remington Gail & English patterns.',
      link: '/mp-high-court-test',
      category: 'Court',
    },
    {
      id: 'bombay-high-court',
      icon: faGavel,
      title: 'Bombay High Court Clerk Typing Test',
      description: 'High-accuracy legal passage typing test for Bombay High Court Clerk and Stenographer recruitment.',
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
    "name": "Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police",
    "description": "Free online typing tests for SSC CGL, SSC CHSL, RRB NTPC, Supreme Court JCA, High Court and Police exams with real exam interfaces.",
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
    <section className="ewt-section" aria-labelledby="ewt-features-heading">
      <h2 className="home-section-heading" id="ewt-features-heading">
        <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" aria-hidden="true" />
        What Every Mock Includes
      </h2>
      <p className="home-section-subtext">
        Each exam module is built to that exam&rsquo;s own pattern, not a generic typing drill.
      </p>

      <div className="th-grid ewt-features-grid">
        <div className="th-card blue">
          <div className="th-icon blue"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
          <h3>Exam-Specific Passages</h3>
          <p>Content matching real exam patterns, with government vocabulary, numerals and formatting.</p>
        </div>
        <div className="th-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
          <h3>Timed Practice Mode</h3>
          <p>Exact 10 and 15-minute clocks matching SSC, RRB and Court DEST test durations.</p>
        </div>
        <div className="th-card orange">
          <div className="th-icon orange"><FontAwesomeIcon icon={faChartLine} aria-hidden="true" /></div>
          <h3>Performance Analytics</h3>
          <p>Gross and Net WPM, accuracy %, key depressions and a full error breakdown after every attempt.</p>
        </div>
        <div className="th-card purple">
          <div className="th-icon purple"><FontAwesomeIcon icon={faClipboardCheck} aria-hidden="true" /></div>
          <h3>Official Qualifying Criteria</h3>
          <p>The exact passing standard for each exam &mdash; speed, error cutoff and penalty rules.</p>
        </div>
        <div className="th-card blue">
          <div className="th-icon blue"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
          <h3>Verified Certificate</h3>
          <p>Clear three qualifying stages to earn a verified PDF certificate with QR verification.</p>
        </div>
        <div className="th-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faMobileAlt} aria-hidden="true" /></div>
          <h3>Mobile &amp; OTG Support</h3>
          <p>Connect a physical keyboard over USB or OTG and practise on mobile, tablet or desktop.</p>
        </div>
      </div>
    </section>
  );

  const WhyExamSpecificSection = () => (
    <section className="ewt-section" aria-labelledby="ewt-why-heading">
      <h2 className="home-section-heading" id="ewt-why-heading">
        <FontAwesomeIcon icon={faLightbulb} className="home-section-icon" aria-hidden="true" />
        Why Exam-Specific Practice Matters
      </h2>
      <p className="home-section-subtext">
        Generic typing practice does not prepare you for the rules your own exam applies.
      </p>

      <div className="th-grid ewt-why-grid">
        <div className="th-card th-card--accent">
          <span className="th-pill">Requirement 01</span>
          <h3>Speed &amp; key depressions</h3>
          <p>
            SSC states 2,000 key depressions in 15 minutes; RRB states 30&ndash;35 WPM over 10.
            The same typing speed passes one and fails the other.
          </p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Requirement 02</span>
          <h3>Passage display format</h3>
          <p>
            Font, line spacing and how the passage scrolls differ between the NIC and TCS
            interfaces. Reading rhythm is built on the layout you practise in.
          </p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Requirement 03</span>
          <h3>Backspace &amp; error handling</h3>
          <p>
            Some exams lock correction mid-passage and weight full and half mistakes differently.
            Practising under the wrong rule builds the wrong habit.
          </p>
        </div>
      </div>
    </section>
  );

  const PreparationTipsSection = () => (
    <section className="ewt-section" aria-labelledby="ewt-tips-heading">
      <h2 className="home-section-heading" id="ewt-tips-heading">
        <FontAwesomeIcon icon={faGraduationCap} className="home-section-icon" aria-hidden="true" />
        Preparation Guidelines
      </h2>
      <p className="home-section-subtext">
        Four habits that move Net WPM faster than raw speed drills.
      </p>

      <div className="th-grid ewt-tips-grid">
        <div className="th-card th-card--accent">
          <span className="th-pill">Step 01</span>
          <h3>Accuracy before speed</h3>
          <p>Type without looking at the keyboard. Speed follows once finger positioning is automatic.</p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Step 02</span>
          <h3>Practise daily, not in bursts</h3>
          <p>30&ndash;45 minutes every day beats a long weekend session for building muscle memory.</p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Step 03</span>
          <h3>Sit the full duration</h3>
          <p>Practise the complete 10 or 15 minutes. Stamina, not peak speed, is what fades on exam day.</p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Step 04</span>
          <h3>Re-drill your own errors</h3>
          <p>Read the error breakdown after each attempt and repeat the specific keys and words in it.</p>
        </div>
      </div>
    </section>
  );

  const FAQSection = () => (
    <section className="ewt-section" aria-labelledby="ewt-faq-heading">
      <h2 className="home-section-heading" id="ewt-faq-heading">
        <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" aria-hidden="true" />
        Exam Practice Questions
      </h2>
      <p className="home-section-subtext">
        What aspirants ask most when choosing which module to practise.
      </p>

      <div className="th-grid ewt-faq-grid">
        {examFaqs.map((faq) => (
          <div className="faq-item" key={faq.q}>
            <div className="faq-item-body">
              <span className="faq-item-topic">{faq.topic}</span>
              <h3>{faq.q}</h3>
              <p className="faq-item-answer">{faq.a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const StudyGroupsSection = () => (
    <section className="ewt-section ewt-support-strip" aria-labelledby="ewt-community-heading">
      <div className="ewt-support-icon" aria-hidden="true">
        <FontAwesomeIcon icon={faUsers} />
      </div>
      <div className="ewt-support-copy">
        <span className="ewt-support-eyebrow">Community</span>
        <h2 id="ewt-community-heading">Exam alerts and daily passages</h2>
        <p>Notification updates, passage schedule PDFs and result announcements on the channel you already use.</p>
      </div>
      <div className="ewt-support-actions">
        <a
          href="https://t.me/TypingHubOfficial"
          target="_blank"
          rel="noopener noreferrer"
          className="th-btn th-btn--sm th-btn--secondary"
        >
          <FontAwesomeIcon icon={faTelegramPlane} aria-hidden="true" /> Telegram
        </a>
        <a
          href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en"
          target="_blank"
          rel="noopener noreferrer"
          className="th-btn th-btn--sm th-btn--secondary"
        >
          <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /> WhatsApp
        </a>
      </div>
    </section>
  );

  return (
    <div id="exam-wise-test-page" className="exam-wise-test-page th-scope">
      <Helmet>
        <title>Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police | TypingHub</title>
        <meta name="description" content="Free online typing tests for SSC CGL DEST, SSC CHSL, RRB NTPC, Supreme Court JCA, High Court, and Police exams. Real TCS & NIC pattern mock tests with Hindi & English fonts." />
        <meta name="keywords" content="SSC CGL typing test, SSC CHSL typing test, RRB NTPC typing skill test, Supreme Court JCA typing test, Allahabad High Court typing test, UP Police typing test, government exam typing practice, Hindi Mangal Krutidev typing test, English typing speed test" />
        <link rel="canonical" href="https://typinghub.in/exam-wise-test" />
        <meta property="og:title" content="Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police" />
        <meta property="og:description" content="Practice official typing tests for SSC CGL, SSC CHSL, RRB NTPC, Supreme Court JCA, High Courts and Police exams with real exam interfaces." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://typinghub.in/exam-wise-test" />
        <meta property="og:image" content="https://typinghub.in/images/exam-wise-test-og.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Government Exam Typing Tests — SSC, RRB NTPC, High Court & Police" />
        <meta name="twitter:description" content="Practice official typing tests for SSC CGL, SSC CHSL, RRB NTPC, Supreme Court JCA, High Courts and Police exams with real exam interfaces." />
        <meta name="twitter:image" content="https://typinghub.in/images/exam-wise-test-og.webp" />
        <meta name="robots" content="index, follow" />
        <meta name="author" content="TypingHub" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: examFaqs.map(f => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a }
            }))
          })}
        </script>
      </Helmet>

      <section className="panel">
        {/* Page heading + logos */}
        <div className="page-heading">
          <div className="page-heading-text">
            <h1>Government Exam Typing Tests</h1>
            <p>Pick your exam and practise on a mock built to that exam&rsquo;s own pattern, timing and error rules.</p>
          </div>
          <div className="page-heading-logos" aria-label="Exam boards covered">
            <div className="org-logo-item">
              <img src="/images/SSC.webp" alt="" aria-hidden="true" width={44} height={44}
                onError={(e) => { (e.target as HTMLImageElement).src = '/images/SSC.png'; }} />
              <span>SSC</span>
            </div>
            <div className="org-logo-item">
              <img src="/images/RAILWAY.webp" alt="" aria-hidden="true" width={44} height={44}
                onError={(e) => { (e.target as HTMLImageElement).src = '/images/RAILWAY.png'; }} />
              <span>Railway</span>
            </div>
            <div className="org-logo-item">
              <img src="/images/court.webp" alt="" aria-hidden="true" width={44} height={44}
                onError={(e) => { (e.target as HTMLImageElement).src = '/images/court.png'; }} />
              <span>Court</span>
            </div>
            <div className="org-logo-item">
              <img src="/images/Cbse.webp" alt="" aria-hidden="true" width={44} height={44}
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
                <Link
                  key={exam.id}
                  to={exam.link}
                  className="th-card exam-card"
                  data-exam={exam.id}
                >
                  <div className="exam-icon">
                    <FontAwesomeIcon icon={exam.icon} className="exam-icon-glyph" />
                  </div>
                  <h3 className="exam-title">{exam.title}</h3>
                  <p className="exam-desc">{exam.description}</p>
                  <span className="exam-start">Start Mock Test</span>
                </Link>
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

      {/* Internal links out to the rest of the site — the exam grid above only
          links to the 25 exam pages. */}
      <section className="ewt-section ewt-links" aria-labelledby="ewt-links-heading">
        <h2 className="home-section-heading" id="ewt-links-heading">
          <FontAwesomeIcon icon={faBook} className="home-section-icon" aria-hidden="true" />
          Where to Go Next
        </h2>
        <p className="home-section-subtext">
          Build speed first, then come back and sit the mock for your exam.
        </p>

        <div className="th-grid ewt-links-grid">
          <Link to="/typing-test" className="ewt-link-card">
            <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" />
            <span className="ewt-link-title">Free Typing Test</span>
            <span className="ewt-link-note">Unlimited practice on the same engine</span>
          </Link>
          <Link to="/create-test" className="ewt-link-card">
            <FontAwesomeIcon icon={faFileAlt} aria-hidden="true" />
            <span className="ewt-link-title">Custom Test Creator</span>
            <span className="ewt-link-note">Your own passage, timer and rules</span>
          </Link>
          <Link to="/typing-certificate-test" className="ewt-link-card">
            <FontAwesomeIcon icon={faCertificate} aria-hidden="true" />
            <span className="ewt-link-title">Typing Certificate</span>
            <span className="ewt-link-note">Clear 3 stages for a verified PDF</span>
          </Link>
          <Link to="/live-typing-test" className="ewt-link-card">
            <FontAwesomeIcon icon={faClock} aria-hidden="true" />
            <span className="ewt-link-title">Live Typing Test</span>
            <span className="ewt-link-note">Scheduled, same passage for all</span>
          </Link>
          <Link to="/typing-course" className="ewt-link-card">
            <FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" />
            <span className="ewt-link-title">Typing Course</span>
            <span className="ewt-link-note">Structured lessons to exam speed</span>
          </Link>
          <Link to="/blog" className="ewt-link-card">
            <FontAwesomeIcon icon={faBook} aria-hidden="true" />
            <span className="ewt-link-title">Typing Guides</span>
            <span className="ewt-link-note">Exam patterns explained in detail</span>
          </Link>
          {relatedGuidesForRoute('exam-wise-test').map((guide) => (
            <Link key={guide.path} to={guide.path} className="ewt-link-card">
              <FontAwesomeIcon icon={faFileAlt} aria-hidden="true" />
              <span className="ewt-link-title">{guide.title}</span>
              <span className="ewt-link-note">{guide.sub}</span>
            </Link>
          ))}
          <Link to="/faq" className="ewt-link-card">
            <FontAwesomeIcon icon={faQuestionCircle} aria-hidden="true" />
            <span className="ewt-link-title">All FAQs</span>
            <span className="ewt-link-note">Speed, accuracy and certificates</span>
          </Link>
          <Link to="/certificate" className="ewt-link-card">
            <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
            <span className="ewt-link-title">Verify a Certificate</span>
            <span className="ewt-link-note">Check any TypingHub QR code</span>
          </Link>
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

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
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
import { relatedGuidesForRoute } from '../data/examRelatedGuides';
import '../styles/th-system.css';
import './TypingTest.css';
import { isPhoneViewport } from '../utils/phoneLayout';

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
  ]
};

// FAQ content — single source for the visible cards AND the FAQPage schema,
// so the two can never drift apart.
const faqs = [
  {
    topic: 'WPM Speed',
    q: 'What typing speed do government exams actually require?',
    a: 'Most central government posts ask for 35 WPM in English or 30 WPM in Hindi, usually written as 10,500 or 9,000 key depressions per hour. Practising to 40 WPM leaves you a margin for exam-day nerves.'
  },
  {
    topic: 'Evaluation',
    q: 'How is Net WPM calculated on this test?',
    a: 'Gross WPM is your total characters divided by five, divided by minutes elapsed. Net WPM subtracts the penalty for uncorrected mistakes from that figure. Net WPM is the number your result depends on, so it is the one shown most prominently in the report.'
  },
  {
    topic: 'Backspace',
    q: 'Should I practise with backspace disabled?',
    a: 'Yes, at least a few sessions a week. Several government tests restrict correction mid-passage, so the habit of stopping to fix an error costs you time you cannot recover. Use the Backspace control in the test panel to switch it off.'
  },
  {
    topic: 'Hindi Typing',
    q: 'Can I practise Hindi typing here?',
    a: 'Yes. Switch Mode to Hindi to practise in Krutidev 010 or Mangal (Remington CBI and Inscript) layouts, the same mappings used in RRB and most state recruitment tests.'
  },
  {
    topic: 'Certificate',
    q: 'Is the certificate from this test valid for job applications?',
    a: 'It records the speed and accuracy you actually achieved here and carries a QR code anyone can verify online, which makes it useful for resumes and skill verification. It is not a government-issued credential and does not replace the official skill test conducted by the exam authority.'
  },
  {
    topic: 'Devices',
    q: 'Does this work on a phone or tablet?',
    a: 'The test runs in mobile browsers and supports physical keyboards connected over USB or OTG. Since the real exam is always taken on a full-size keyboard, practise on one wherever you can.'
  }
];

const TypingTest = () => {
  // FAQ answers start collapsed on phones only; desktop and crawlers see them open.
  const [faqOpen] = React.useState(() => !isPhoneViewport());
  // const breadcrumbItems = [
  //   { label: 'Home', path: '/' },
  //   { label: 'Typing Test', path: '/typing-test', isLast: true }
  // ]; // Remove visual breadcrumb

  return (
    <div id="typing-test-page" className="typing-test-page th-scope">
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
              "mainEntity": faqs.map(f => ({
                "@type": "Question",
                "name": f.q,
                "acceptedAnswer": { "@type": "Answer", "text": f.a }
              }))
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

      {/* ── Typing engine ────────────────────────────────────────────────────
          Rendered by components/common/TypingEngine.tsx. Its markup, classes
          and behaviour are owned by that component and the useTypingTest hook —
          nothing below restyles it. */}
      <TypingEngine config={config} />

      <div className="typing-test-info-section">
        <div className="tt-inner">

          {/* 1. How to drive the test above — carries the page's only h1 */}
          <section className="tt-section" aria-labelledby="tt-howto-heading">
            <h1 className="home-section-heading" id="tt-howto-heading">
              <FontAwesomeIcon icon={faCog} className="home-section-icon" aria-hidden="true" />
              Free Typing Test for Government Exams
            </h1>
            <p className="home-section-subtext">
              A full-length practice test on real exam rules. Every control in the panel above maps
              to something the actual skill test does.
            </p>

            <div className="th-grid cert-steps-grid-clean">
              <div className="th-card th-card--accent">
                <span className="th-pill">Passage</span>
                <h3>Pick your passage</h3>
                <p>Each passage matches real DEST length and punctuation density. Rotate through them rather than repeating one.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Mode</span>
                <h3>Choose English or Hindi</h3>
                <p>Hindi mode follows Krutidev 010 and Mangal Remington CBI / Inscript mappings used in state and railway tests.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Backspace</span>
                <h3>Lock the backspace</h3>
                <p>Several exams disable correction mid-passage. Turn backspace off to train yourself to keep going past a mistake.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Duration</span>
                <h3>Match the exam clock</h3>
                <p>Set 10 or 15 minutes to match your notification. Practising the full duration is what builds stamina.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Report</span>
                <h3>Read the error breakdown</h3>
                <p>After you submit, the report separates full mistakes from half mistakes so you know which ones actually cost marks.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Certificate</span>
                <h3>Qualify three sessions</h3>
                <p>Clear three qualifying sessions to unlock a verified PDF certificate carrying a QR verification code.</p>
              </div>
            </div>
          </section>

          {/* 2. What the engine measures */}
          <section className="tt-section" aria-labelledby="tt-features-heading">
            <h2 className="home-section-heading" id="tt-features-heading">
              <FontAwesomeIcon icon={faChartBar} className="home-section-icon" aria-hidden="true" />
              What This Test Measures
            </h2>
            <p className="home-section-subtext">
              Every figure the report shows is calculated the way exam evaluators calculate it.
            </p>

            <div className="th-grid category-grid-clean">
              <div className="th-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faChartBar} aria-hidden="true" /></div>
                <h3>Gross &amp; Net WPM</h3>
                <p>Gross counts everything typed. Net subtracts uncorrected mistakes — the figure your result depends on.</p>
              </div>
              <div className="th-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
                <h3>Accuracy percentage</h3>
                <p>Correct characters against total typed, updated live so you can feel accuracy slipping before the timer ends.</p>
              </div>
              <div className="th-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                <h3>Key depressions</h3>
                <p>The raw count notifications actually quote, alongside its WPM equivalent at five depressions per word.</p>
              </div>
              <div className="th-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faClipboardCheck} aria-hidden="true" /></div>
                <h3>Full vs half mistakes</h3>
                <p>Omissions and substitutions are weighted separately from spacing and capitalisation slips, as in real marking.</p>
              </div>
              <div className="th-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
                <h3>Time on task</h3>
                <p>A live countdown with the same pressure curve as the exam clock, including the final-30-second warning state.</p>
              </div>
              <div className="th-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faMobileAlt} aria-hidden="true" /></div>
                <h3>Physical keyboard support</h3>
                <p>Works with a USB or OTG keyboard on phones and tablets, so you can practise on the hardware you own.</p>
              </div>
            </div>
          </section>

          {/* 3. Error diagnosis — what to do with a bad score */}
          <section className="tt-section" aria-labelledby="tt-mistakes-heading">
            <h2 className="home-section-heading" id="tt-mistakes-heading">
              <FontAwesomeIcon icon={faBullseye} className="home-section-icon" aria-hidden="true" />
              Mistakes That Cost the Most Marks
            </h2>
            <p className="home-section-subtext">
              The report separates these for you. Fixing the first two moves your Net WPM fastest.
            </p>

            <div className="th-grid tt-mistakes-grid">
              <div className="th-card th-card--accent">
                <span className="th-pill">Highest cost</span>
                <h3>Skipping a line</h3>
                <p>Losing your place drops an entire line of words at full-mistake weight. Read one line ahead so your eyes never have to search for the position.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">High cost</span>
                <h3>Stopping to correct</h3>
                <p>Every pause to fix a typo costs seconds you cannot recover, and in a backspace-locked exam the correction is not even possible. Type through it.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Medium cost</span>
                <h3>Wrong word endings</h3>
                <p>Plural and tense slips count as full mistakes because the word no longer matches. These come from reading too far ahead, not from finger error.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Low cost</span>
                <h3>Spacing and capitals</h3>
                <p>Double spaces and missed capitals are half mistakes. Worth cleaning up, but never at the expense of the three above.</p>
              </div>
            </div>
          </section>

          {/* 4. FAQ — schema below is generated from this same array */}
          <section className="tt-section" aria-labelledby="tt-faq-heading">
            <h2 className="home-section-heading" id="tt-faq-heading">
              <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" aria-hidden="true" />
              Typing Test Questions
            </h2>
            <p className="home-section-subtext">
              What aspirants ask most about this test and how it is scored.
            </p>

            <div className="th-grid faq-grid-clean">
              {faqs.map((faq) => (
                <details className="faq-item" key={faq.q} open={faqOpen}>
                  <summary className="faq-item-body">
                    <span className="faq-item-topic">{faq.topic}</span>
                    <h3>{faq.q}</h3>
                  </summary>
                  <p className="faq-item-answer">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* 5. Onward links */}
          <section className="tt-section" aria-labelledby="tt-more-heading">
            <h2 className="home-section-heading" id="tt-more-heading">
              <FontAwesomeIcon icon={faRocket} className="home-section-icon" aria-hidden="true" />
              Explore More Typing Tools
            </h2>
            <p className="home-section-subtext">
              Move on to exam-specific mocks, your own passages, or the certificate track.
            </p>

            <div className="th-grid tt-tools-grid">
              <div className="th-card blue">
                <span className="th-pill">Exam Mocks</span>
                <h3><a href="/exam-wise-test">Exam-Wise Mock Tests</a></h3>
                <p>10 and 15-minute mocks tailored to SSC CGL, CHSL, RRB NTPC and High Court DEST patterns.</p>
                <a href="/exam-wise-test" className="th-btn th-btn--sm th-btn--soft th-btn--block blue">Start Exam Mocks</a>
              </div>
              <div className="th-card green">
                <span className="th-pill">Custom Practice</span>
                <h3><a href="/create-test">Custom Test Creator</a></h3>
                <p>Paste your own passage, set your own timer and backspace rule, and drill the words you keep missing.</p>
                <a href="/create-test" className="th-btn th-btn--sm th-btn--soft th-btn--block green">Create Custom Test</a>
              </div>
              <div className="th-card purple">
                <span className="th-pill">Certification</span>
                <h3><a href="/typing-certificate-test">Get Typing Certified</a></h3>
                <p>Clear three qualifying 10-minute stages to earn a verified PDF speed certificate with QR verification.</p>
                <a href="/typing-certificate-test" className="th-btn th-btn--sm th-btn--soft th-btn--block purple">Get Certified</a>
              </div>
              <div className="th-card orange">
                <span className="th-pill">Live Exams</span>
                <h3><a href="/live-typing-test">Live Typing Test</a></h3>
                <p>Scheduled sessions where every candidate types the same passage under the same clock.</p>
                <a href="/live-typing-test" className="th-btn th-btn--sm th-btn--soft th-btn--block orange">See Schedule</a>
              </div>
            </div>
          </section>

          <section className="tt-section" aria-labelledby="tt-guides-heading">
            <h2 className="home-section-heading" id="tt-guides-heading">
              <FontAwesomeIcon icon={faBook} className="home-section-icon" aria-hidden="true" />
              Read the exam rules before the next attempt
            </h2>
            <p className="home-section-subtext">
              The engine above measures speed. These guides explain how SSC, CHSL and daily practice actually count.
            </p>
            <div className="th-grid cert-steps-grid-clean">
              {relatedGuidesForRoute('typing-test').map((guide) => (
                <Link key={guide.path} to={guide.path} className="th-card th-card--accent">
                  <span className="th-pill">Guide</span>
                  <h3>{guide.title}</h3>
                  <p>{guide.sub}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* 6. Community strip */}
          <section className="tt-section tt-support-strip" aria-labelledby="tt-community-heading">
            <div className="tt-support-icon" aria-hidden="true">
              <FontAwesomeIcon icon={faUsers} />
            </div>
            <div className="tt-support-copy">
              <span className="tt-support-eyebrow">Community</span>
              <h2 id="tt-community-heading">Daily passages and exam alerts</h2>
              <p>Practice reminders, passage schedule PDFs and result notifications, sent to the channel you already use.</p>
            </div>
            <div className="tt-support-actions">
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

        </div>
      </div>
    </div>
  );
};

export default TypingTest;

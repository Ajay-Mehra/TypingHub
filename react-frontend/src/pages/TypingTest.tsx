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

// Exam requirements shown in the table. Only values confirmed against the
// cited notices (fact-checked Oct 2026); each row links to its practice page.
const examRequirements = [
  { exam: 'SSC CHSL (LDC / JSA)', speed: '35 WPM English or 30 WPM Hindi', time: '10 minutes', source: 'SSC CHSL 2025 notice', path: '/ssc-chsl-test' },
  { exam: 'SSC CHSL (DEO)', speed: '8,000 key depressions per hour (15,000 for some posts)', time: '15 minutes', source: 'SSC CHSL 2025 notice', path: '/ssc-chsl-test' },
  { exam: 'SSC CGL (DEST)', speed: 'About 2,000 key depressions', time: '15 minutes', source: 'SSC CGL 2026 notice', path: '/ssc-cgl-test' },
  { exam: 'RRB NTPC (CBTST)', speed: '30 WPM English or 25 WPM Hindi', time: '10 minutes', source: 'CEN 06/2024, per published coverage', path: '/rrb-ntpc-test' },
  { exam: 'Delhi Police Head Constable (Ministerial)', speed: '30 WPM English or 25 WPM Hindi', time: '10 minutes', source: 'SSC HCM 2025 notice', path: '/delhi-police-hcm-test' },
  { exam: 'Supreme Court JCA', speed: '35 WPM English, mistakes up to 3%', time: '10 minutes', source: 'SCI notification, Feb 2025', path: '/supreme-court-jca-test' },
  { exam: 'KVS JSA', speed: '35 WPM English or 30 WPM Hindi', time: 'See notice', source: 'KVS/NVS Corrigendum-2, Dec 2025', path: '/kvs-nvs-test' },
  { exam: 'MP CPCT', speed: '30 net WPM English, 20 net WPM Hindi', time: '15 minutes each', source: 'CPCT Rule Book', path: '/mp-cpct-test' }
];

// FAQ content — single source for the visible cards AND the FAQPage schema,
// so the two can never drift apart.
const faqs = [
  {
    topic: 'WPM Speed',
    q: 'What typing speed do government exams require?',
    a: 'It depends on the exam and post. SSC CHSL LDC/JSA asks for 35 WPM in English or 30 WPM in Hindi in 10 minutes, the SSC CGL DEST is about 2,000 key depressions in 15 minutes, and the RRB NTPC CBTST is 30 WPM in English or 25 WPM in Hindi in 10 minutes. The table on this page lists more; always confirm the figure in your own notice.'
  },
  {
    topic: 'WPM',
    q: 'How is WPM calculated?',
    a: 'One word is counted as five keystrokes, including spaces. Gross WPM is the number of characters you typed divided by five, divided by the minutes taken.'
  },
  {
    topic: 'Evaluation',
    q: 'How is Net WPM calculated on this test?',
    a: 'Net WPM subtracts the penalty for uncorrected mistakes from Gross WPM, so it is the number to compare with an exam requirement. Your exam may count mistakes differently, so read its evaluation rules as well.'
  },
  {
    topic: 'Accuracy',
    q: 'How is accuracy calculated?',
    a: 'Character accuracy is the share of typed characters that match the passage. Word accuracy is the share of words that match exactly. The result shows both.'
  },
  {
    topic: 'Backspace',
    q: 'Should I practise with backspace disabled?',
    a: 'Yes, at least a few sessions a week. Some tests, such as the RRB NTPC CBTST as described in its CEN 06/2024 instructions, do not allow editing keys. Stopping to fix an error also costs time you cannot recover. Use the Backspace control in the test panel to switch it off.'
  },
  {
    topic: 'Hindi Typing',
    q: 'Should I practise Hindi in Kruti Dev or Mangal?',
    a: 'Practise the font and layout your exam names. Kruti Dev 010 is an older non-Unicode font typed on a Remington-style keyboard. Mangal is a Unicode font, typed with either the Inscript layout or a Remington layout. This test offers Kruti Dev 010 and Mangal with Remington or Inscript.'
  },
  {
    topic: 'Free',
    q: 'Is the typing test free, and do I need an account?',
    a: 'Yes, it is free, and you can take the test without creating an account.'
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

const PAGE_URL = 'https://typinghub.in/typing-test';
const PAGE_TITLE = 'Typing Test Online – Free Hindi & English Speed Test | TypingHub';
const PAGE_DESCRIPTION = 'Free online typing test in English and Hindi (Kruti Dev, Mangal). Pick 1 to 15 minutes and get gross and net WPM, accuracy and a detailed error report.';

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'TypingHub Typing Test',
    url: PAGE_URL,
    description: PAGE_DESCRIPTION,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    inLanguage: ['en', 'hi'],
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    featureList: [
      '1, 2, 5, 10 and 15 minute tests',
      'English and Hindi (Kruti Dev 010, Mangal with Remington or Inscript)',
      'Gross WPM, net WPM, character and word accuracy',
      'Backspace on or off',
      'Mistake-by-mistake report'
    ],
    publisher: { '@id': 'https://typinghub.in/#organization' }
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://typinghub.in/' },
      { '@type': 'ListItem', position: 2, name: 'Typing Test', item: PAGE_URL }
    ]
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
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <meta name="keywords" content="typing test, online typing test, typing speed test, hindi typing test, kruti dev typing test, mangal typing test, ssc typing test, rrb ntpc typing test" />
        <link rel="canonical" href="https://typinghub.in/typing-test" />
        
        {/* Open Graph / Social Media Meta Tags */}
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://typinghub.in/typing-test" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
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
        
        {structuredData.map((item) => (
          <script key={item['@type']} type="application/ld+json">{JSON.stringify(item)}</script>
        ))}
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
              Free Online Typing Test – English &amp; Hindi
            </h1>
            <p className="home-section-subtext">
              Check your typing speed in 1 or 2 minutes, or practise a full 10 or 15 minute run for
              SSC, RRB, court and police skill tests. Set the test up in the panel above.
            </p>

            <div className="th-grid cert-steps-grid-clean">
              <div className="th-card th-card--accent">
                <span className="th-pill">Passage</span>
                <h3>Pick your passage</h3>
                <p>Passages are exam-style English and Hindi text with normal punctuation. Rotate through them rather than repeating one.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Mode</span>
                <h3>Choose English or Hindi</h3>
                <p>Hindi mode offers Kruti Dev 010 and Mangal with Remington or Inscript. Use the one your exam names.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Backspace</span>
                <h3>Lock the backspace</h3>
                <p>Several exams disable correction mid-passage. Turn backspace off to train yourself to keep going past a mistake.</p>
              </div>
              <div className="th-card th-card--accent">
                <span className="th-pill">Duration</span>
                <h3>Match the exam clock</h3>
                <p>Use 1 or 2 minutes for a quick speed check, and 10 or 15 minutes to match your notification and build stamina.</p>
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

          {/* 1b. Exam requirements — confirmed values, each row links to its practice page */}
          <section className="tt-section" aria-labelledby="tt-req-heading">
            <h2 className="home-section-heading" id="tt-req-heading">
              <FontAwesomeIcon icon={faClipboardCheck} className="home-section-icon" aria-hidden="true" />
              Typing Speed Required in Government Exams
            </h2>
            <p className="home-section-subtext">
              Requirements change between notices. Confirm the figure in the notification for your exam and year.
            </p>
            <div className="tt-req-wrap">
              <table className="tt-req-table">
                <thead>
                  <tr>
                    <th scope="col">Exam</th>
                    <th scope="col">Typing requirement</th>
                    <th scope="col">Duration</th>
                    <th scope="col">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {examRequirements.map((row) => (
                    <tr key={row.exam}>
                      <th scope="row"><Link to={row.path}>{row.exam}</Link></th>
                      <td>{row.speed}</td>
                      <td>{row.time}</td>
                      <td>{row.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* 1c. Hindi fonts and layouts */}
          <section className="tt-section" aria-labelledby="tt-hindi-heading">
            <h2 className="home-section-heading" id="tt-hindi-heading">
              <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" aria-hidden="true" />
              Hindi Typing Test: Kruti Dev 010, Mangal, Remington and Inscript
            </h2>
            <div className="tt-prose">
              <p>
                Hindi typing tests use one of two font systems. <strong>Kruti Dev 010</strong> is an older,
                non-Unicode font typed on a Remington-style keyboard. <strong>Mangal</strong> is a Unicode
                font, typed either with the <strong>Inscript</strong> layout (the Indian standard) or with a
                Remington layout such as Remington (GAIL).
              </p>
              <p>
                Which one you get depends on the exam. The MP CPCT Rule Book allows Remington (GAIL) or
                Inscript on Unicode; published coverage of the RRB NTPC CBTST names the Kruti Dev and Mangal
                fonts. Check your notice and practise only on that layout, because switching layouts resets
                your muscle memory. On this page, set Mode to Hindi and choose the font and layout.
              </p>
            </div>
          </section>

          {/* 1d. What is a good speed */}
          <section className="tt-section" aria-labelledby="tt-good-heading">
            <h2 className="home-section-heading" id="tt-good-heading">
              <FontAwesomeIcon icon={faBullseye} className="home-section-icon" aria-hidden="true" />
              What Is a Good Typing Speed?
            </h2>
            <div className="tt-prose">
              <p>
                For a government skill test, a good speed is the one your exam asks for, held on a passage you
                have not seen before. Most of the requirements in the table sit between 25 and 35 WPM net over
                10 or 15 minutes. Reach that consistently first, then build a margin of a few WPM for exam-day
                nerves.
              </p>
              <p>
                A 1 or 2 minute test shows your current level. A 10 or 15 minute run shows whether you can keep
                that speed and accuracy for the whole test, which is what the exam measures. When you are ready,
                try the <Link to="/exam-wise-test">exam-wise mocks</Link> or a{' '}
                <Link to="/typing-certificate-test">certificate test</Link>.
              </p>
            </div>
          </section>

          {/* 2. What the engine measures */}
          <section className="tt-section" aria-labelledby="tt-features-heading">
            <h2 className="home-section-heading" id="tt-features-heading">
              <FontAwesomeIcon icon={faChartBar} className="home-section-icon" aria-hidden="true" />
              What This Test Measures
            </h2>
            <p className="home-section-subtext">
              What each number in your result means. Your exam's own evaluation rules decide your official score.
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
                <p>The practice report weights omissions and substitutions separately from spacing and capitalisation slips.</p>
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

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
import { faWhatsapp, faTelegramPlane, faYoutube } from '@fortawesome/free-brands-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import { relatedGuidesForRoute } from '../data/examRelatedGuides';
import '../styles/th-system.css';
import AdSlot from '../components/common/AdSlot';
import './TypingTest.css';

  const config = {
  testName: 'Free Typing Test',
  timeLimit: 600,
  passageCategory: 'General Daily Practice',
  dailyPractice: true,
  hindiMinWpm: 25,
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
    topic: 'Getting started',
    q: 'How long should I type to check my speed?',
    a: 'Start with one minute for a quick check. Try five minutes on a fresh passage to see whether you can sustain that speed. Compare attempts with the same duration, language and Backspace setting.'
  },
  {
    topic: 'WPM',
    q: 'How is WPM calculated?',
    a: 'One word is counted as five keystrokes, including spaces. Gross WPM is the number of characters you typed divided by five, divided by the minutes taken. For example, 750 characters in five minutes gives 30 gross WPM.'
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
    a: 'Practise the font and layout your exam names. Kruti Dev 010 is an older non-Unicode font typed on a Remington-style keyboard. Mangal is a Unicode font, typed with either the Inscript layout or a Remington layout, and SSC accepts only Mangal from its 2026 notices. This test types Hindi in Unicode with Remington GAIL (the Kruti Dev keys) or Inscript.'
  },
  {
    topic: 'Free',
    q: 'Is the typing test free, and do I need an account?',
    a: 'Yes, it is free, and you can take the test without creating an account.'
  },
  {
    topic: 'Certificate',
    q: 'Does this free speed test issue a certificate?',
    a: 'This test gives you a speed and accuracy report. To earn a verifiable TypingHub certificate, take the separate certificate test and pass all three 10-minute stages.'
  },
  {
    topic: 'Devices',
    q: 'Does this work on a phone or tablet?',
    a: 'The test runs in mobile browsers and supports physical keyboards connected over USB or OTG. Since the real exam is always taken on a full-size keyboard, practise on one wherever you can.'
  }
];

const VISUALLY_HIDDEN: React.CSSProperties = {
  position: 'absolute', width: 1, height: 1, padding: 0, margin: -1,
  overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: 0
};

const PAGE_URL = 'https://typinghub.in/typing-test';
const PAGE_TITLE = 'Free Online Typing Test – English & Hindi WPM Practice | TypingHub';
const PAGE_DESCRIPTION = 'Test your typing speed in English or Hindi for 1, 2, 5, 10 or 15 minutes. Get net WPM, accuracy and a mistake report for free. No sign-up needed.';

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
      'English and Hindi (Remington GAIL / Kruti Dev keys or Inscript, in Unicode)',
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
  // const breadcrumbItems = [
  //   { label: 'Home', path: '/' },
  //   { label: 'Typing Test', path: '/typing-test', isLast: true }
  // ]; // Remove visual breadcrumb

  return (
    <div id="typing-test-page" className="typing-test-page th-scope">
      <Helmet>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
        <link rel="canonical" href="https://typinghub.in/typing-test" />
        
        {/* Open Graph / Social Media Meta Tags */}
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://typinghub.in/typing-test" />
        <meta property="og:image" content="https://typinghub.in/images/og/typing-test.jpg" />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content="https://typinghub.in/images/og/typing-test.jpg" />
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
            <SectionHead as="h1" id="tt-howto-heading" icon={faCog} title={"Free Online Typing Test – English & Hindi"} sub={"Choose a language and duration above. Type the passage to see your words per minute (WPM), accuracy and mistakes. No account needed."} badge={'Getting Started'} />

            {/* Screen-reader heading so the outline goes h1 > h2 > h3 (the
                cards below are h3); takes no space on screen. */}
            <h2 style={VISUALLY_HIDDEN}>How to set up the test</h2>
            <div className="th-grid cert-steps-grid-clean">
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faFileAlt} aria-hidden="true" /></div>
                <span className="th-pill">Passage</span>
                <h3>Pick your passage</h3>
                <p>Choose a daily passage or browse the full library. Use a fresh passage each time so you measure typing speed without relying on memory.</p>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faGlobe} aria-hidden="true" /></div>
                <span className="th-pill">Mode</span>
                <h3>Choose English or Hindi</h3>
                <p>Start with the <Link data-google-vignette="false" to="/english-typing-test">English typing test</Link> or switch to Hindi above. Choose the keyboard layout you normally use.</p>
              </div>
              <div className="th-card th-feature-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                <span className="th-pill">Backspace</span>
                <h3>Choose how to correct mistakes</h3>
                <p>Keep Backspace on to practise correcting errors. Turn it off for a round to see which mistakes you make on the first try.</p>
              </div>
              <div className="th-card th-feature-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
                <span className="th-pill">Duration</span>
                <h3>Choose a test length</h3>
                <p>Try a <Link data-google-vignette="false" to="/1-minute-typing-test">1-minute</Link> or <Link data-google-vignette="false" to="/2-minute-typing-test">2-minute test</Link> for a quick check. Build stamina with <Link data-google-vignette="false" to="/5-minute-typing-test">5</Link>, <Link data-google-vignette="false" to="/10-minute-typing-test">10</Link> or <Link data-google-vignette="false" to="/15-minute-typing-test">15 minutes</Link>.</p>
              </div>
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faChartBar} aria-hidden="true" /></div>
                <span className="th-pill">Report</span>
                <h3>Read the error breakdown</h3>
                <p>After you submit, the report separates full mistakes from half mistakes so you know which ones actually cost marks.</p>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
                <span className="th-pill">Certificate</span>
                <h3>Take the certificate test</h3>
                <p>For a verified PDF, pass three 10-minute stages in the separate <Link data-google-vignette="false" to="/typing-certificate-test">certificate test</Link>.</p>
              </div>
            </div>
          </section>

          {/* What is a good speed */}
          <section className="tt-section" aria-labelledby="tt-good-heading">
            <SectionHead as="h2" id="tt-good-heading" icon={faBullseye} title={"What Is a Good Typing Speed?"} />
            <div className="th-grid">
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
                <span className="th-pill">Target</span>
                <h3>Find your starting speed</h3>
                <p>Take three tests of the same length on different passages. Use the middle net WPM as your starting speed. For 26, 32 and 28 WPM, that is 28.</p>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
                <span className="th-pill">Duration</span>
                <h3>Check your pace over time</h3>
                <p>Compare a one-minute result with a five-minute result. If accuracy drops on the longer test, slow down at punctuation and word endings.</p>
              </div>
              <div className="th-card th-feature-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /></div>
                <span className="th-pill">Margin</span>
                <h3>Compare like with like</h3>
                <p>Keep the language, keyboard and duration the same. Use the <Link data-google-vignette="false" to="/wpm-calculator">WPM calculator</Link> to check how mistakes affect net speed.</p>
              </div>
            </div>
          </section>
          {/* Hindi fonts and layouts */}
          <AdSlot kind="display" />

          <section className="tt-section" aria-labelledby="tt-hindi-heading">
            <SectionHead as="h2" id="tt-hindi-heading" icon={faKeyboard} title={"Hindi Typing Test: Kruti Dev 010, Mangal, Remington and Inscript"} badge={'Kruti Dev · Mangal'} />
            <div className="th-grid tt-layout-grid">
              <div className="th-card th-feature-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                <span className="th-pill">Non-Unicode</span>
                <h3>Kruti Dev 010</h3>
                <p>An older, non-Unicode font typed on a Remington-style keyboard.</p>
              </div>
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faGlobe} aria-hidden="true" /></div>
                <span className="th-pill">Unicode</span>
                <h3>Mangal with Inscript</h3>
                <p>Mangal is a Unicode font. Inscript is the Indian standard keyboard layout for it.</p>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" /></div>
                <span className="th-pill">Unicode</span>
                <h3>Mangal with Remington (GAIL)</h3>
                <p>The same Unicode font, typed with a Remington-style layout such as Remington (GAIL).</p>
              </div>
            </div>
            <div className="tt-info-note">
              <FontAwesomeIcon icon={faLightbulb} className="tt-info-note-icon" aria-hidden="true" />
              <p>
                <strong>Which one you get depends on the exam.</strong> The MP CPCT Rule Book allows Remington (GAIL)
                or Inscript on Unicode; published coverage of the RRB NTPC CBTST names the Kruti Dev and Mangal fonts.
                Check your notice and practise only on that layout, because switching layouts resets your muscle memory.
                On this page, choose Hindi in the Language menu and pick the layout, or open the <Link data-google-vignette="false" to="/hindi-typing-test">Hindi typing test</Link>,
                the <Link data-google-vignette="false" to="/kruti-dev-typing-test">Kruti Dev</Link>, <Link data-google-vignette="false" to="/mangal-typing-test">Mangal</Link> or <Link data-google-vignette="false" to="/remington-gail-typing-test">Remington GAIL</Link> test.
              </p>
            </div>
          </section>

          {/* Exam requirements — confirmed values, each row links to its practice page */}
          <section className="tt-section" aria-labelledby="tt-req-heading">
            <SectionHead as="h2" id="tt-req-heading" icon={faClipboardCheck} title={"Typing Speed Required in Government Exams"} sub={"Requirements change between notices. Confirm the figure in the notification for your exam and year."} badge={`${examRequirements.length} Exams`} />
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
                      <th scope="row"><Link data-google-vignette="false" to={row.path}>{row.exam}</Link></th>
                      <td>{row.speed}</td>
                      <td>{row.time}</td>
                      <td>{row.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <AdSlot kind="in-article" />

          {/* 2. What the engine measures */}
          <section className="tt-section" aria-labelledby="tt-features-heading">
            <SectionHead as="h2" id="tt-features-heading" icon={faChartBar} title={"What This Test Measures"} sub={"What each number in your result means. Your exam's own evaluation rules decide your official score."} badge={'6 Measures'} />

            <div className="th-grid category-grid-clean google-anno-skip">
              <div className="th-card th-feature-card blue google-anno-skip">
                <div className="th-icon blue"><FontAwesomeIcon icon={faChartBar} aria-hidden="true" /></div>
                <span className="th-pill">Speed</span>
                <h3>Gross &amp; Net WPM</h3>
                <p>Gross counts everything typed. Net subtracts uncorrected mistakes — the figure your result depends on.</p>
              </div>
              <div className="th-card th-feature-card green google-anno-skip">
                <div className="th-icon green"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
                <span className="th-pill">Accuracy</span>
                <h3>Accuracy percentage</h3>
                <p>Correct characters against total typed, updated live so you can feel accuracy slipping before the timer ends.</p>
              </div>
              <div className="th-card th-feature-card orange google-anno-skip">
                <div className="th-icon orange"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                <span className="th-pill">KDPH</span>
                <h3>Key depressions</h3>
                <p>The raw count notifications actually quote, alongside its WPM equivalent at five depressions per word.</p>
              </div>
              <div className="th-card th-feature-card purple google-anno-skip">
                <div className="th-icon purple"><FontAwesomeIcon icon={faClipboardCheck} aria-hidden="true" /></div>
                <span className="th-pill">Mistakes</span>
                <h3>Full vs half mistakes</h3>
                <p>The practice report weights omissions and substitutions separately from spacing and capitalisation slips.</p>
              </div>
              <div className="th-card th-feature-card blue google-anno-skip">
                <div className="th-icon blue"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
                <span className="th-pill">Timer</span>
                <h3>Time on task</h3>
                <p>A live countdown with the same pressure curve as the exam clock, including the final-30-second warning state.</p>
              </div>
              <div className="th-card th-feature-card green google-anno-skip">
                <div className="th-icon green"><FontAwesomeIcon icon={faMobileAlt} aria-hidden="true" /></div>
                <span className="th-pill">Devices</span>
                <h3>Physical keyboard support</h3>
                <p>Works with a USB or OTG keyboard on phones and tablets, so you can practise on the hardware you own.</p>
              </div>
            </div>
          </section>

          {/* 3. Error diagnosis — what to do with a bad score */}
          <section className="tt-section" aria-labelledby="tt-mistakes-heading">
            <SectionHead as="h2" id="tt-mistakes-heading" icon={faBullseye} title={"How to Reduce Typing Mistakes"} sub={"The report separates these for you. Fixing the first two moves your Net WPM fastest."} badge={'4 Mistake Types'} />

            <div className="th-grid tt-mistakes-grid google-anno-skip">
              <div className="th-card th-feature-card orange google-anno-skip">
                <div className="th-icon orange"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
                <span className="th-pill">Highest cost</span>
                <h3>Skipping a line</h3>
                <p>Losing your place drops an entire line of words at full-mistake weight. Read one line ahead so your eyes never have to search for the position.</p>
              </div>
              <div className="th-card th-feature-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faClock} aria-hidden="true" /></div>
                <span className="th-pill">High cost</span>
                <h3>Stopping to correct</h3>
                <p>Every pause to fix a typo costs seconds you cannot recover, and in a backspace-locked exam the correction is not even possible. Type through it.</p>
              </div>
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" /></div>
                <span className="th-pill">Medium cost</span>
                <h3>Wrong word endings</h3>
                <p>Plural and tense slips count as full mistakes because the word no longer matches. These come from reading too far ahead, not from finger error.</p>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /></div>
                <span className="th-pill">Low cost</span>
                <h3>Spacing and capitals</h3>
                <p>Double spaces and missed capitals are half mistakes. Worth cleaning up, but never at the expense of the three above.</p>
              </div>
            </div>
          </section>

          {/* 4. FAQ — schema below is generated from this same array */}
          <AdSlot kind="display" />

          <section className="tt-section" aria-labelledby="tt-faq-heading">
            <SectionHead as="h2" id="tt-faq-heading" icon={faQuestionCircle} title={"Typing Test Questions"} sub={"How to practise, read your score and choose a keyboard."} badge={`${faqs.length} Questions`} />

            <FaqList items={faqs} />
          </section>

          {/* 5. Onward links */}
          <section className="tt-section" aria-labelledby="tt-more-heading">
            <SectionHead as="h2" id="tt-more-heading" icon={faRocket} title={"Explore More Typing Tools"} sub={"Move on to exam-specific mocks, your own passages, or the certificate track."} badge={'Practice Tools'} />

            <div className="th-grid tt-tools-grid">
              <div className="th-card th-feature-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faClipboardCheck} aria-hidden="true" /></div>
                <span className="th-pill">Exam Mocks</span>
                <h3><a data-google-vignette="false" href="/exam-wise-test">Exam-Wise Mock Tests</a></h3>
                <p>10 and 15-minute mocks tailored to SSC CGL, CHSL, RRB NTPC and High Court typing-test patterns.</p>
                <a data-google-vignette="false" href="/exam-wise-test" className="th-btn th-btn--sm th-btn--soft th-btn--block blue">Start Exam Mocks</a>
              </div>
              <div className="th-card th-feature-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" /></div>
                <span className="th-pill">Custom Practice</span>
                <h3><a data-google-vignette="false" href="/create-test">Custom Test Creator</a></h3>
                <p>Paste your own passage, set your own timer and backspace rule, and drill the words you keep missing.</p>
                <a data-google-vignette="false" href="/create-test" className="th-btn th-btn--sm th-btn--soft th-btn--block green">Create Custom Test</a>
              </div>
              <div className="th-card th-feature-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faCertificate} aria-hidden="true" /></div>
                <span className="th-pill">Certification</span>
                <h3><a data-google-vignette="false" href="/typing-certificate-test">Get Typing Certified</a></h3>
                <p>Clear three qualifying 10-minute stages to earn a verified PDF speed certificate with QR verification.</p>
                <a data-google-vignette="false" href="/typing-certificate-test" className="th-btn th-btn--sm th-btn--soft th-btn--block purple">Get Certified</a>
              </div>
              <div className="th-card th-feature-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faTrophy} aria-hidden="true" /></div>
                <span className="th-pill">Live Exams</span>
                <h3><a data-google-vignette="false" href="/live-typing-test">Live Typing Test</a></h3>
                <p>Scheduled sessions where every candidate types the same passage under the same clock.</p>
                <a data-google-vignette="false" href="/live-typing-test" className="th-btn th-btn--sm th-btn--soft th-btn--block orange">See Schedule</a>
              </div>
            </div>
          </section>

          <section className="tt-section" aria-labelledby="tt-guides-heading">
            <SectionHead as="h2" id="tt-guides-heading" icon={faBook} title="Typing Practice Guides" sub="Learn the home row, practise Hindi, reduce corrections or check how your typing speed is calculated." />
            <div className="th-grid cert-steps-grid-clean">
              {relatedGuidesForRoute('typing-test').map((guide) => (
                <Link key={guide.path} to={guide.path} className="th-card th-feature-card blue">
                  <div className="th-icon blue"><FontAwesomeIcon icon={faBook} aria-hidden="true" /></div>
                  <span className="th-pill">Guide</span>
                  <h3>{guide.title}</h3>
                  <p>{guide.sub}</p>
                </Link>
              ))}
            </div>
          </section>
          <AdSlot kind="multiplex" />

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
              <a
                href="https://www.youtube.com/@TypingHub-TypingPracticeforSSC/videos"
                target="_blank"
                rel="noopener noreferrer"
                className="th-btn th-btn--sm th-btn--secondary"
              >
                <FontAwesomeIcon icon={faYoutube} aria-hidden="true" /> YouTube
              </a>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default TypingTest;

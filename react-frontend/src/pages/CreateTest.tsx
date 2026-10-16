import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faInfoCircle, faClipboardList, faBookOpen, faGraduationCap,
  faExclamationTriangle, faQuestionCircle, faBullhorn, faKeyboard,
  faRobot, faPenToSquare, faClock, faUsers, faCheckCircle, faLanguage,
  faArrowRight, faCopy, faSave, faTrash, faCheck, faLightbulb,
  faMagic, faScaleUnbalanced, faSyncAlt, faClipboardCheck,
  faTimesCircle, faSlidersH, faCalculator, faShieldAlt, faChartBar, faChevronDown
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faTelegram } from '@fortawesome/free-brands-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import '../styles/th-system.css';
import './CreateTest.css';
import { isPhoneViewport } from '../utils/phoneLayout';
import AdSlot from '../components/common/AdSlot';

const getBackendUrl = () => {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'http://localhost:9501';
  return `https://${hostname}`;
};
const API_BASE_URL = getBackendUrl();

const MIN_WORDS = 10;
const TARGET_WORDS = 150;

// Curated quick topics to inspire candidates
const quickTopics = [
  'SSC CGL DEST 2026',
  'Indian Railways NTPC',
  'Digital India Initiatives',
  'Judicial Reforms & Law',
  'Union Budget Highlights',
  'Cyber Security in India'
];

// Custom Test FAQs for candidate guidance and FAQPage Schema
const customTestFaqs = [
  {
    topic: 'AI Passage Generator',
    q: 'How does the AI passage generator create realistic exam text?',
    a: 'Our AI engine is trained on official SSC, RRB, High Court, and State Commission DEST passages. When you specify a topic (e.g. "Indian Space Program" or "Judicial Reforms"), it synthesizes text with authentic vocabulary, punctuation density, and sentence complexity matching real government typing exam papers.',
    tip: 'Try topic variations like "Judicial System Reforms" or "Indian Railways Freight Corridors" to practice domain-specific vocabularies.'
  },
  {
    topic: 'Passage Length & Clock',
    q: 'What is the recommended passage length for 10-minute and 15-minute tests?',
    a: 'For 10-minute exams (like SSC CHSL or RRB NTPC requiring 30–35 WPM), choose 300–400 words. For 15-minute exams (like SSC CGL DEST requiring 2000 KDPH / 27 WPM), select 400–450 words. Practicing slightly longer passages ensures you never run out of words before time expires.',
    tip: 'If your goal is SSC CGL DEST, aim for at least 400 words in 15 minutes to match the 2,000 key depressions requirement.'
  },
  {
    topic: 'Custom Text & Hindi',
    q: 'Can I paste my own Hindi passages or legal court judgments?',
    a: 'Yes! Select "Paste Custom Text" and paste any English or Hindi (Mangal Inscript, Remington CBI, Krutidev) text. You can paste newspaper editorials, legal court judgments, official circulars, or specific technical terms you want to master.',
    tip: 'Our typing engine supports native Unicode Hindi (Mangal) as well as legacy font Krutidev 010.'
  },
  {
    topic: 'DEST Evaluation Formula',
    q: 'How are Gross WPM, Net WPM, and errors evaluated on custom tests?',
    a: 'This practice tool calculates Gross WPM as (typed characters ÷ 5) ÷ elapsed minutes. Net WPM subtracts weighted mistakes per minute. For example, 1,500 characters in 10 minutes is 30 gross WPM; 10 weighted mistakes reduce it to 29 net WPM. Use the detailed report to review mistakes. Recruitment authorities can use different evaluation rules; this result is a practice estimate, not an official exam score.',
    tip: 'Focus on keeping accuracy above 95% before pushing for speed, as error penalties significantly impact Net WPM.'
  },
  {
    topic: 'Save & Load Passages',
    q: 'Can I save custom passages for repeated practice drills?',
    a: 'Yes. After generating or pasting your text, click the "Save" button in the toolbar. It stores the passage in your browser local storage so you can easily click "Load" to practice the same challenging drill tomorrow.',
    tip: 'Saved passages persist in your browser across sessions without requiring an account.'
  },
  {
    topic: 'Backspace Rule',
    q: 'Is backspace enabled during custom typing tests?',
    a: 'Yes, backspace is enabled by default in custom tests to let you practice correcting mistakes smoothly. If you want to prepare for backspace-restricted exams like RRB NTPC or Allahabad High Court, you can also practice on our dedicated Exam-Wise Test modules where backspace rules are strictly simulated.',
    tip: 'Practicing with backspace enabled helps build muscle memory for clean editing without panic.'
  },
  {
    topic: 'Typing Certificate',
    q: 'Can I get a verified typing certificate from a custom test?',
    a: 'Custom tests are for personalized practice, error drills and stamina building. To earn a TypingHub practice certificate with QR verification, complete the three stages on our Typing Certificate Test page. It is not a government-issued qualification.',
    tip: 'Visit the Typing Certificate page to take the standardized 3-stage assessment for a verified certificate.'
  },
  {
    topic: 'Free Practice',
    q: 'Is the Custom Typing Test generator completely free to use?',
    a: 'Creating and practising a custom typing test is free. AI passage generation has usage limits to keep the service available; if you reach a limit, wait and try again or paste your own passage. Paid structured courses are separate from this free tool.',
    tip: 'There are no charges or subscription requirements to create custom passages or run tests.'
  }
];

const examBenchmarks = [
  { exam: 'SSC CGL DEST', speed: '~27 WPM (2,000 key depressions in 15 min)', accuracy: 'Check the current SSC notice', duration: '15 min', lang: 'English' },
  { exam: 'SSC CHSL Skill Test', speed: '35 WPM / 30 WPM', accuracy: '93% – 95%', duration: '10 min', lang: 'English / Hindi' },
  { exam: 'RRB NTPC Typing Skill Test', speed: '30 WPM / 25 WPM', accuracy: '95% (Max 5% Error)', duration: '10 min', lang: 'English / Hindi' },
  { exam: 'High Court & District Court DEST', speed: '35 – 40 WPM', accuracy: '95%+', duration: '10 min', lang: 'English / Hindi' },
  { exam: 'State Police Computer Operator', speed: '30 WPM / 25 WPM', accuracy: '85% – 90%', duration: '15 min', lang: 'English / Hindi' },
  { exam: 'Supreme Court & High Court JCA', speed: '35 WPM (10,500 KDPH)', accuracy: '97% (Max 3% Error)', duration: '10 min', lang: 'English' },
];

/* Section header in the Home / About / Declaration pattern */
const SectionHead: React.FC<{ id: string; icon: any; title: string; sub: string; badge: string }> = ({
  id, icon, title, sub, badge
}) => (
  <div className="about-section-head">
    <div className="section-head-title-wrap">
      <h2 id={id}>
        <FontAwesomeIcon icon={icon} className="about-head-icon" aria-hidden="true" />
        {title}
      </h2>
      <p>{sub}</p>
    </div>
    <span className="about-count-badge">{badge}</span>
  </div>
);

/* ── Shared info sections, rendered under both the builder and the test ── */
const InfoSections: React.FC<{ durationSeconds: number; activeWords: number; useAiText: boolean }> = ({
  durationSeconds, activeWords, useAiText
}) => {
  const [faqOpen] = useState(() => !isPhoneViewport());
  return (
  <>
    {/* 1. 3 Step Guide */}
    <section className="ct-section" aria-labelledby="ct-steps-heading">
      <SectionHead id="ct-steps-heading" icon={faKeyboard} title="How to Build Your Custom Test" sub="Three simple steps from topic or text to a real exam-scored typing test." badge="3 Steps" />

      <div className="th-grid ct-steps-grid">
        <div className="th-card ct-step-card">
          <span className="th-pill">Step 01</span>
          <h3>Choose your passage source</h3>
          <p>A passage is written for you from the topic you give, or paste any custom text you want to practise on.</p>
        </div>

        <div className="th-card ct-step-card">
          <span className="th-pill">Step 02</span>
          <h3>Set it up</h3>
          <p>Match the duration to the exam you are preparing for (5, 10, or 15 minutes) along with your desired passage length.</p>
        </div>

        <div className="th-card ct-step-card">
          <span className="th-pill">Step 03</span>
          <h3>Review your passage</h3>
          <p>Edit it freely. {MIN_WORDS} words is the minimum; around {TARGET_WORDS} gives a realistic exam-length run.</p>
        </div>
      </div>
    </section>

    {/* 2. Parameters Overview */}
    <section className="ct-section" aria-labelledby="ct-params-heading">
      <SectionHead id="ct-params-heading" icon={faClipboardList} title="Your Test Settings" sub="What the engine will use when you start. Change any of it in the builder above." badge="8 Settings" />

      <div className="th-grid ct-params-grid">
        <div className="ct-param">
          <span className="ct-param-label">Duration</span>
          <span className="ct-param-value"><span className="ct-num">{durationSeconds / 60}</span> min</span>
        </div>
        <div className="ct-param">
          <span className="ct-param-label">Passage length</span>
          <span className="ct-param-value"><span className="ct-num">{activeWords}</span> words</span>
        </div>
        <div className="ct-param">
          <span className="ct-param-label">Source</span>
          <span className="ct-param-value">{useAiText ? 'AI generated' : 'Your own text'}</span>
        </div>
        <div className="ct-param">
          <span className="ct-param-label">Backspace</span>
          <span className="ct-param-value">Allowed</span>
        </div>
        <div className="ct-param">
          <span className="ct-param-label">Target speed</span>
          <span className="ct-param-value"><span className="ct-num">25</span>+ WPM</span>
        </div>
        <div className="ct-param">
          <span className="ct-param-label">Target accuracy</span>
          <span className="ct-param-value"><span className="ct-num">85</span>%</span>
        </div>
        <div className="ct-param">
          <span className="ct-param-label">Language</span>
          <span className="ct-param-value">Any</span>
        </div>
        <div className="ct-param">
          <span className="ct-param-label">Scoring</span>
          <span className="ct-param-value">Same as exam mocks</span>
        </div>
      </div>
    </section>

    {/* 3. DEST Evaluation & Scoring Rules */}
    <section className="ct-section" aria-labelledby="ct-eval-heading">
      <SectionHead id="ct-eval-heading" icon={faScaleUnbalanced} title="DEST Evaluation & Scoring Rules" sub="Every custom test is evaluated using official Staff Selection Commission & Railway recruitment formulas." badge="4 Scoring Rules" />

      <div className="th-grid ct-eval-grid">
        <div className="th-card ct-eval-card">
          <h3>Full Mistakes</h3>
          <p>Omission of words, substitution of wrong words, and additional words typed count as full mistakes (1.0 error penalty).</p>
        </div>

        <div className="th-card ct-eval-card">
          <h3>Half Mistakes</h3>
          <p>Spacing errors (double spaces or missing spaces), capitalisation slips, and minor punctuation errors count as half mistakes (0.5 error penalty).</p>
        </div>

        <div className="th-card ct-eval-card">
          <h3>Net Speed Formula</h3>
          <p>Net WPM = Gross WPM − (Total Error Penalties ÷ Test Duration in Minutes). Net speed determines your qualification status.</p>
        </div>

        <div className="th-card ct-eval-card">
          <h3>Keystroke Counting</h3>
          <p>Calculated at 5 key depressions per word standard. A 15-minute passage with 2000 key depressions equals ~27 WPM.</p>
        </div>
      </div>
    </section>
    <AdSlot kind="display" />

    {/* 4. Exam Benchmarks Reference Table */}
    <section className="ct-section" aria-labelledby="ct-benchmarks-heading">
      <SectionHead id="ct-benchmarks-heading" icon={faClipboardCheck} title="Government Exam Speed & Accuracy Benchmarks" sub="Practice reference only. Requirements differ by recruitment, post and year; confirm the current official notification before choosing a target." badge={`${examBenchmarks.length} Exams`} />

      <div className="gov-table-responsive ct-benchmarks-wrap">
        <table className="gov-exam-details-table">
          <thead>
            <tr>
              <th scope="col">Examination</th>
              <th scope="col">Required Speed</th>
              <th scope="col">Accuracy Cut-off</th>
              <th scope="col">Duration</th>
              <th scope="col">Medium</th>
            </tr>
          </thead>
          <tbody>
            {examBenchmarks.map((b) => (
              <tr key={b.exam}>
                <td><span className="ct-table-exam-name">{b.exam}</span></td>
                <td><span className="ct-table-speed">{b.speed}</span></td>
                <td><span className="ct-table-accuracy">{b.accuracy}</span></td>
                <td><span className="ct-table-duration">{b.duration}</span></td>
                <td><span className="ct-table-lang">{b.lang}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    {/* 5. Popular Use Cases */}
    <section className="ct-section" aria-labelledby="ct-usecases-heading">
      <SectionHead id="ct-usecases-heading" icon={faBookOpen} title="Popular Use Cases for Custom Tests" sub="Target specific weakness areas, vocabulary sets, and actual exam syllabi." badge="4 Use Cases" />

      <div className="th-grid ct-usecases-grid">
        <div className="th-card blue">
          <div className="th-icon blue"><FontAwesomeIcon icon={faRobot} aria-hidden="true" /></div>
          <h3>Government Exam Topics</h3>
          <p>
            Generate passages on Indian Polity, Economics, Railways, Budget, and Governance to master domain-specific vocabulary.
          </p>
        </div>
        <div className="th-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" /></div>
          <h3>Legal Judgments &amp; Law Texts</h3>
          <p>
            Paste High Court / Supreme Court case law, constitutional acts, and legal petitions to prepare for Court DEST exams.
          </p>
        </div>
        <div className="th-card orange">
          <div className="th-icon orange"><FontAwesomeIcon icon={faBullhorn} aria-hidden="true" /></div>
          <h3>Newspaper Editorials</h3>
          <p>
            Paste columns from The Hindu or Indian Express to practice complex sentence structures, punctuation, and capitalisation.
          </p>
        </div>
        <div className="th-card purple">
          <div className="th-icon purple"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /></div>
          <h3>Personal Weak-Word Drills</h3>
          <p>
            Paste words and character combinations you frequently mistype in regular tests to build focused muscle memory.
          </p>
        </div>
      </div>
    </section>
    <AdSlot kind="in-article" />

    {/* 6. FAQ Section */}
    <section className="ct-section" aria-labelledby="ct-faq-heading">
      <SectionHead id="ct-faq-heading" icon={faQuestionCircle} title="Frequently Asked Questions" sub="Common questions about creating custom typing tests, AI generation, and scoring formulas." badge={`${customTestFaqs.length} Questions`} />

      <div className="th-grid faq-grid-clean">
        {customTestFaqs.map((faq) => (
          <details className="faq-item" key={faq.q} open={faqOpen}>
            <summary className="faq-item-body">
              <span className="faq-item-topic">{faq.topic}</span>
              <h3>{faq.q}</h3>
            </summary>
            <div className="faq-item-answer-wrap">
              <p className="faq-item-answer">{faq.a}</p>
              {faq.tip && (
                <div className="faq-item-tip">
                  <FontAwesomeIcon icon={faLightbulb} className="faq-tip-icon" aria-hidden="true" />
                  <p><strong>Candidate Tip:</strong> {faq.tip}</p>
                </div>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>

    {/* 7. Explore More Tools */}
    <section className="ct-section" aria-labelledby="ct-links-heading">
      <SectionHead id="ct-links-heading" icon={faKeyboard} title="Explore More Typing Tools" sub="Move on to exam-specific mocks, standardized passages, or the certificate track." badge="4 Tools" />

      <div className="th-grid ct-links-grid">
        <Link to="/typing-test" className="ct-link-card">
          <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" />
          <span className="ct-link-title">Free Typing Test</span>
          <span className="ct-link-note">Standard passages, unlimited attempts</span>
        </Link>
        <Link to="/exam-wise-test" className="ct-link-card">
          <FontAwesomeIcon icon={faClipboardList} aria-hidden="true" />
          <span className="ct-link-title">Exam-Wise Mocks</span>
          <span className="ct-link-note">Built to each exam&rsquo;s own pattern</span>
        </Link>
        <Link to="/typing-certificate-test" className="ct-link-card">
          <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
          <span className="ct-link-title">Typing Certificate</span>
          <span className="ct-link-note">Clear 3 stages for a verified PDF</span>
        </Link>
        <Link to="/live-typing-test" className="ct-link-card">
          <FontAwesomeIcon icon={faClock} aria-hidden="true" />
          <span className="ct-link-title">Live Typing Test</span>
          <span className="ct-link-note">Scheduled, same passage for all</span>
        </Link>
      </div>
    </section>
    <AdSlot kind="multiplex" />

    {/* 8. Disclaimer & Support */}
    <section className="ct-section ct-support-strip" aria-labelledby="ct-support-heading">
      <div className="ct-support-icon" aria-hidden="true">
        <FontAwesomeIcon icon={faUsers} />
      </div>
      <div className="ct-support-copy">
        <span className="ct-support-eyebrow">Please note</span>
        <h2 id="ct-support-heading">Custom tests do not issue certificates</h2>
        <p>
          Results here are for practice only. Certificates come from standard exam passages on the{' '}
          <Link to="/typing-certificate-test">Typing Certificate page</Link>.
        </p>
      </div>
      <div className="ct-support-actions">
        <a
          href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V"
          target="_blank"
          rel="noopener noreferrer"
          className="th-btn th-btn--sm th-btn--secondary"
        >
          <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" />
          WhatsApp
        </a>
        <a
          href="https://t.me/TypingHubOfficial"
          target="_blank"
          rel="noopener noreferrer"
          className="th-btn th-btn--sm th-btn--secondary"
        >
          <FontAwesomeIcon icon={faTelegram} aria-hidden="true" />
          Telegram
        </a>
      </div>
    </section>
  </>
  );
};

const CreateTest = () => {
  const [showSetup, setShowSetup] = useState(true);
  const [customText, setCustomText] = useState('');
  const [aiGeneratedText, setAiGeneratedText] = useState('');
  const [textLength, setTextLength] = useState('150-200');
  const [durationSeconds, setDurationSeconds] = useState<number>(600);
  const [isGenerating, setIsGenerating] = useState(false);
  const [useAiText, setUseAiText] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [copied, setCopied] = useState(false);

  const lengthOptions = [
    { value: '100-150', label: '100–150 words (Short Sprint)' },
    { value: '150-200', label: '150–200 words (Standard Drill)' },
    { value: '200-250', label: '200–250 words (Medium Drill)' },
    { value: '250-300', label: '250–300 words (CHSL 10-Min)' },
    { value: '300-350', label: '300–350 words (NTPC 10-Min)' },
    { value: '350-400', label: '350–400 words (CGL DEST 15-Min)' },
    { value: '400-450', label: '400–450 words (Full Exam Mock)' },
  ];

  const getActiveText = () => (useAiText ? aiGeneratedText : customText);
  const getWordCount = (text: string) =>
    text.trim() === '' ? 0 : text.trim().split(/\s+/).filter((w) => w.length > 0).length;

  const activeWords = getWordCount(getActiveText());
  const isReady = activeWords >= MIN_WORDS;

  // Estimated reading/typing time at 35 WPM
  const estMinutes = activeWords > 0 ? (activeWords / 35).toFixed(1) : '0';

  const handleCopy = async () => {
    const text = getActiveText().trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { }
  };

  const handleSave = () => {
    const text = getActiveText().trim();
    if (!text) {
      alert('Cannot save an empty passage.');
      return;
    }
    localStorage.setItem('createTest.savedPassage', text);
    alert('Passage saved successfully to browser storage.');
  };

  const handleLoad = () => {
    const text = localStorage.getItem('createTest.savedPassage') || '';
    if (!text) {
      alert('No saved passage found in browser storage.');
      return;
    }
    if (useAiText) setAiGeneratedText(text);
    else setCustomText(text);
  };

  const handleFix = () => {
    const text = getActiveText();
    if (!text) return;
    const fixed = text
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/\s+([.,!?;:])/g, '$1')
      .trim();
    if (useAiText) setAiGeneratedText(fixed);
    else setCustomText(fixed);
  };

  const handleClear = () => {
    if (!getActiveText()) return;
    if (window.confirm('Clear current passage text?')) {
      if (useAiText) setAiGeneratedText('');
      else setCustomText('');
    }
  };

  const generateAi = async () => {
    if (!searchText.trim()) { alert('Please enter or select a topic first.'); return; }
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/generate-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchText: searchText.trim(), prompt: searchText.trim(), textLength }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to generate passage');
      }
      const data = await res.json();
      const generated = data.text || data.passage || '';
      setAiGeneratedText(generated);
    } catch (err: any) {
      alert(`AI generation failed: ${err.message || 'Please try again.'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isGenerating) {
      e.preventDefault();
      generateAi();
    }
  };

  const handleProceed = () => {
    if (activeWords < MIN_WORDS) {
      alert(`Please add at least ${MIN_WORDS} words to start the test (currently ${activeWords}).`);
      return;
    }
    setShowSetup(false);
  };

  /* ── Test runner view ── */
  if (!showSetup) {
    const text = getActiveText().trim();
    return (
      <>
        <Helmet>
          <title>Custom Typing Test In Progress | TypingHub</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <div className="create-test-runner-wrap">
          <TypingEngine
            config={{
              testName: 'Custom Typing Test',
              timeLimit: durationSeconds,
              passageCategory: 'Create Test',
              qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
              customPassage: text,
            }}
            hideDurationSelector={true}
            hidePassageSelector={true}
            backButton={
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowSetup(true)}
              >
                Exit Test
              </button>
            }
          />
          {/* Right under the running test (owner, 16 Oct 2026). Desktop only,
              with a clear gap from the test's buttons (AdSlot below-test). */}
          <AdSlot kind="below-test" />
          <div className="create-test-page th-scope" style={{ minHeight: 'auto', paddingTop: '28px' }}>
            <div className="lt-container">
              <InfoSections
                durationSeconds={durationSeconds}
                activeWords={activeWords}
                useAiText={useAiText}
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ── Setup view: Tool is right at the top ── */
  return (
    <>
      <Helmet>
        <title>Create Custom Typing Test — AI Passage Generator | TypingHub</title>
        <meta name="description" content="Create your own typing test with AI-generated passages or custom text. Practice for SSC, RRB, Police and other government exams on TypingHub." />
        <link rel="canonical" href="https://typinghub.in/create-test" />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:title" content="Create Custom Typing Test — AI Passage Generator | TypingHub" />
        <meta property="og:description" content="Build your own typing test from an AI-generated passage or your own text, scored exactly like the exam mocks." />
        <meta property="og:url" content="https://typinghub.in/create-test" />
        <meta property="og:image" content="https://typinghub.in/images/Main_LOGO.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Create Custom Typing Test — AI Passage Generator" />
        <meta name="twitter:image" content="https://typinghub.in/images/Main_LOGO.webp" />

        {/* Structured Data: WebApplication & FAQPage */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Custom Typing Test & AI Passage Generator",
            "applicationCategory": "EducationalApplication",
            "operatingSystem": "Web",
            "url": "https://typinghub.in/create-test",
            "description": "Create custom typing tests with AI-generated passages or custom text for SSC, RRB, and government exams.",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "INR"
            },
            "mainEntity": {
              "@type": "FAQPage",
              "mainEntity": customTestFaqs.map(f => ({
                "@type": "Question",
                "name": f.q,
                "acceptedAnswer": { "@type": "Answer", "text": f.a }
              }))
            }
          })}
        </script>
      </Helmet>

      <div className="create-test-page th-scope" id="create-test-page">
        <div className="lt-container">

          {/* ── 1. The Main Interactive Tool (Directly at the Top) ── */}
          <div className="ct-tool" id="create-test-tool">

            {/* Tool Header: Title Row + Segmented Mode Tabs */}
            <div className="ct-tool-head">
              <div className="ct-tool-heading">
                <div className="ct-title-row">
                  <h1>Create a Custom <span className="ct-title-highlight">Typing Test</span></h1>
                </div>
                <p className="ct-tool-sub">
                  Generate realistic exam text with AI on any government syllabus, or paste your own custom Hindi and English passages.
                </p>
              </div>

              {/* Segmented Mode Selector */}
              <div className="ct-tool-tabs" role="tablist" aria-label="Passage source">
                <button
                  type="button"
                  role="tab"
                  aria-selected={useAiText}
                  className={`ct-tool-tab ct-tool-tab--ai${useAiText ? ' active' : ''}`}
                  onClick={() => setUseAiText(true)}
                >
                  <span className="ct-tab-ico-pill ai">
                    <FontAwesomeIcon icon={faRobot} aria-hidden="true" />
                  </span>
                  <span>AI Passage Generator</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!useAiText}
                  className={`ct-tool-tab ct-tool-tab--custom${!useAiText ? ' active' : ''}`}
                  onClick={() => setUseAiText(false)}
                >
                  <span className="ct-tab-ico-pill custom">
                    <FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" />
                  </span>
                  <span>Paste Custom Text</span>
                </button>
              </div>
            </div>

            {/* Split Tool Body: 35% Settings & Controls | 65% Passage Workspace */}
            <div className="ct-tool-split">
              {/* Left Column: Settings (~35%) */}
              <div className="ct-tool-settings">
                {useAiText ? (
                  <>
                    <div className="ct-control ct-control--full">
                      <label className="ct-control-label" htmlFor="ct-topic">
                        <FontAwesomeIcon icon={faRobot} className="ct-ctrl-icon" />
                        Topic / Syllabus Subject
                      </label>
                      <input
                        id="ct-topic"
                        type="text"
                        className="ct-control-field"
                        placeholder="e.g. Indian Railways NTPC, Digital India, Judicial Reforms"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onKeyDown={handleKeyDown}
                      />
                    </div>

                    <div className="ct-suggestions-box">
                      <span className="ct-suggestions-label">
                        <FontAwesomeIcon icon={faLightbulb} aria-hidden="true" />
                        Quick Topics:
                      </span>
                      <div className="ct-topics-list">
                        {quickTopics.map((topic) => (
                          <button
                            key={topic}
                            type="button"
                            className={`ct-topic-pill${searchText === topic ? ' active' : ''}`}
                            onClick={() => setSearchText(topic)}
                          >
                            {topic}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="ct-settings-row">
                      <div className="ct-control ct-control--half">
                        <label className="ct-control-label" htmlFor="ct-length">
                          <FontAwesomeIcon icon={faClipboardList} className="ct-ctrl-icon" />
                          Passage Length
                        </label>
                        <div className="ct-select-wrap">
                          <select
                            id="ct-length"
                            className="ct-control-field ct-select-field"
                            value={textLength}
                            onChange={(e) => setTextLength(e.target.value)}
                          >
                            {lengthOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                          <FontAwesomeIcon icon={faChevronDown} className="ct-select-arrow" aria-hidden="true" />
                        </div>
                      </div>

                      <div className="ct-control ct-control--half">
                        <label className="ct-control-label" htmlFor="ct-duration">
                          <FontAwesomeIcon icon={faClock} className="ct-ctrl-icon" />
                          Duration
                        </label>
                        <div className="ct-select-wrap">
                          <select
                            id="ct-duration"
                            className="ct-control-field ct-select-field"
                            value={durationSeconds}
                            onChange={(e) => setDurationSeconds(Number(e.target.value))}
                          >
                            <option value={300}>5 min (Sprint)</option>
                            <option value={600}>10 min (CHSL/NTPC)</option>
                            <option value={900}>15 min (CGL/DEST)</option>
                          </select>
                          <FontAwesomeIcon icon={faChevronDown} className="ct-select-arrow" aria-hidden="true" />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="ct-generate-btn"
                      onClick={generateAi}
                      disabled={isGenerating}
                    >
                      <FontAwesomeIcon
                        icon={isGenerating ? faSyncAlt : faMagic}
                        spin={isGenerating}
                        className="ct-btn-icon"
                      />
                      {isGenerating ? 'Generating…' : 'Generate Passage'}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="ct-custom-guide-bar">
                      <FontAwesomeIcon icon={faLightbulb} className="ct-guide-icon" aria-hidden="true" />
                      <span>
                        <strong>Candidate Pro-Tip:</strong> Paste court judgments, editorials, or Hindi passages in Mangal Inscript, Remington CBI, or Krutidev 010.
                      </span>
                    </div>

                    <div className="ct-control ct-control--full">
                      <label className="ct-control-label" htmlFor="ct-duration-custom">
                        <FontAwesomeIcon icon={faClock} className="ct-ctrl-icon" />
                        Test Duration
                      </label>
                      <div className="ct-select-wrap">
                        <select
                          id="ct-duration-custom"
                          className="ct-control-field ct-select-field"
                          value={durationSeconds}
                          onChange={(e) => setDurationSeconds(Number(e.target.value))}
                        >
                          <option value={300}>5 minutes (Sprint / Quick Drill)</option>
                          <option value={600}>10 minutes (Standard SSC CHSL / RRB NTPC)</option>
                          <option value={900}>15 minutes (SSC CGL DEST / High Court)</option>
                        </select>
                        <FontAwesomeIcon icon={faChevronDown} className="ct-select-arrow" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="ct-control ct-control--full">
                      <span className="ct-control-label">
                        <FontAwesomeIcon icon={faCheck} className="ct-ctrl-icon" />
                        Validation Threshold
                      </span>
                      <span className="ct-control-field ct-control-field--static">
                        <FontAwesomeIcon icon={faCheckCircle} className="ct-static-check" />
                        {MIN_WORDS} words minimum required
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Passage Workspace & Launchpad (~65%) */}
              <div className="ct-tool-workspace">
                <div className="ct-passage">
                  <div className="ct-passage-head">
                    <div className="ct-passage-meta">
                      <span className="ct-passage-label">
                        <FontAwesomeIcon icon={useAiText ? faRobot : faPenToSquare} />
                        {useAiText ? 'AI Synthesized Passage' : 'Custom Source Passage'}
                      </span>
                      <span className={`ct-stat${isReady ? ' ct-stat--ready' : ''}`}>
                        Words: <span className="ct-stat-num">{activeWords}</span>
                      </span>
                      <span className="ct-stat">
                        Chars: <span className="ct-stat-num">{useAiText ? aiGeneratedText.length : customText.length}</span>
                      </span>
                      <span className="ct-stat ct-stat--time">
                        <FontAwesomeIcon icon={faClock} /> ~{estMinutes}m @ 35 WPM
                      </span>
                    </div>

                    <div className="ct-passage-actions">
                      {useAiText && (
                        <button type="button" className="ct-action-btn" onClick={handleCopy} title="Copy text to clipboard">
                          <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                          <span>{copied ? 'Copied!' : 'Copy'}</span>
                        </button>
                      )}
                      <button type="button" className="ct-action-btn" onClick={handleSave} title="Save passage to browser storage">
                        <FontAwesomeIcon icon={faSave} />
                        <span>Save</span>
                      </button>
                      <button type="button" className="ct-action-btn" onClick={handleLoad} title="Load previously saved passage">
                        <FontAwesomeIcon icon={faSyncAlt} />
                        <span>Load</span>
                      </button>
                      <button type="button" className="ct-action-btn" onClick={handleFix} title="Format spaces and line-breaks">
                        <FontAwesomeIcon icon={faMagic} />
                        <span>Fix</span>
                      </button>
                      <button type="button" className="ct-action-btn ct-action-btn--danger" onClick={handleClear} title="Clear text area">
                        <FontAwesomeIcon icon={faTrash} />
                        <span>Clear</span>
                      </button>
                    </div>
                  </div>

                  {useAiText ? (
                    <textarea
                      className="ct-textarea"
                      value={aiGeneratedText}
                      onChange={(e) => setAiGeneratedText(e.target.value)}
                      placeholder="Your generated passage will appear here. Enter an exam topic on the left and click 'Generate Passage' or choose from quick topics."
                    />
                  ) : (
                    <textarea
                      className="ct-textarea"
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="Write or paste your custom text here. Minimum 10 words required; around 150–350 gives a realistic exam-length run.&#10;Paste court case laws, newspaper editorials, or Hindi texts (Mangal Inscript, Remington CBI, or Krutidev 010)."
                    />
                  )}
                </div>

                {/* Launchpad CTA Foot */}
                <div className="ct-tool-foot">
                  <button
                    type="button"
                    className="ct-start-btn"
                    onClick={handleProceed}
                    disabled={isGenerating || activeWords < MIN_WORDS}
                  >
                    <FontAwesomeIcon icon={faKeyboard} className="ct-start-icon" />
                    <span>Start Custom Typing Test</span>
                    <FontAwesomeIcon icon={faArrowRight} className="ct-start-arrow" />
                  </button>
                  <div className="ct-start-hint-box">
                    {activeWords < MIN_WORDS ? (
                      <p className="ct-start-hint warning">
                        <FontAwesomeIcon icon={faExclamationTriangle} />
                        Add at least {MIN_WORDS} words to launch — currently {activeWords} words.
                      </p>
                    ) : (
                      <p className="ct-start-hint ready">
                        <FontAwesomeIcon icon={faCheckCircle} />
                        Ready: {durationSeconds / 60}-minute test · {activeWords} words · DEST scoring
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right under the passage generator (owner, 16 Oct 2026), spaced
              away from the Start button. */}
          <AdSlot kind="display" className="th-ad-slot--spaced" />

          {/* ── 2. Information & Reference Sections Below Tool ── */}
          <InfoSections
            durationSeconds={durationSeconds}
            activeWords={activeWords}
            useAiText={useAiText}
          />

        </div>
      </div>
    </>
  );
};

export default CreateTest;

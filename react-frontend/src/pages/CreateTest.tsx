import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faInfoCircle, faClipboardList, faBookOpen, faGraduationCap,
  faExclamationTriangle, faQuestionCircle, faBullhorn, faKeyboard,
  faRobot, faPenToSquare, faClock, faUsers, faCheckCircle
} from '@fortawesome/free-solid-svg-icons';
import { faWhatsapp, faTelegram } from '@fortawesome/free-brands-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import '../styles/th-system.css';
import './CreateTest.css';

const getBackendUrl = () => {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'http://localhost:9501';
  return `https://${hostname}`;
};
const API_BASE_URL = getBackendUrl();

const MIN_WORDS = 10;
const TARGET_WORDS = 150;

// Custom Test FAQs for candidate guidance and FAQPage Schema
const customTestFaqs = [
  {
    topic: 'AI Passage Generator',
    q: 'How does the AI passage generator create realistic exam text?',
    a: 'Our AI engine is trained on thousands of official SSC, RRB, High Court, and State Commission DEST passages. When you specify a topic (e.g. "Indian Space Program" or "Judicial Reforms"), it synthesizes text with authentic vocabulary, punctuation density, and sentence complexity matching real government typing exam papers.'
  },
  {
    topic: 'Passage Length & Clock',
    q: 'What is the recommended passage length for 10-minute and 15-minute tests?',
    a: 'For 10-minute exams (like SSC CHSL or RRB NTPC requiring 30–35 WPM), choose 300–400 words. For 15-minute exams (like SSC CGL DEST requiring 2000 KDPH / 27 WPM), select 400–450 words. Practicing slightly longer passages ensures you never run out of words before time expires.'
  },
  {
    topic: 'Custom Text & Hindi',
    q: 'Can I paste my own Hindi passages or legal court judgments?',
    a: 'Yes! Select "Paste my own text" and paste any English or Hindi (Mangal Inscript, Remington CBI, Krutidev) text. You can paste newspaper editorials, legal court judgments, official circulars, or specific technical terms you want to master.'
  },
  {
    topic: 'DEST Evaluation Formula',
    q: 'How are Gross WPM, Net WPM, and errors evaluated on custom tests?',
    a: 'This practice tool calculates Gross WPM as (typed characters ÷ 5) ÷ elapsed minutes. Net WPM subtracts weighted mistakes per minute. For example, 1,500 characters in 10 minutes is 30 gross WPM; 10 weighted mistakes reduce it to 29 net WPM. Use the detailed report to review mistakes. Recruitment authorities can use different evaluation rules; this result is a practice estimate, not an official exam score.'
  },
  {
    topic: 'Save & Load Passages',
    q: 'Can I save custom passages for repeated practice drills?',
    a: 'Yes. After generating or pasting your text, click the "Save" button in the toolbar. It stores the passage in your browser local storage so you can easily click "Load" to practice the same challenging drill tomorrow.'
  },
  {
    topic: 'Backspace Rule',
    q: 'Is backspace enabled during custom typing tests?',
    a: 'Yes, backspace is enabled by default in custom tests to let you practice correcting mistakes smoothly. If you want to prepare for backspace-restricted exams like RRB NTPC or Allahabad High Court, you can also practice on our dedicated Exam-Wise Test modules where backspace rules are strictly simulated.'
  },
  {
    topic: 'Typing Certificate',
    q: 'Can I get a verified typing certificate from a custom test?',
    a: 'Custom tests are for personalized practice, error drills and stamina building. To earn a TypingHub practice certificate with QR verification, complete the three stages on our Typing Certificate Test page. It is not a government-issued qualification.'
  },
  {
    topic: 'Free Practice',
    q: 'Is the Custom Typing Test generator completely free to use?',
    a: 'Creating and practising a custom typing test is free. AI passage generation has usage limits to keep the service available; if you reach a limit, wait and try again or paste your own passage. Paid structured courses are separate from this free tool.'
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

/* ── Shared info sections, rendered under both the builder and the test ── */
const InfoSections: React.FC<{ durationSeconds: number; activeWords: number; useAiText: boolean }> = ({
  durationSeconds, activeWords, useAiText
}) => (
  <>
    {/* 1. 3 Step Guide */}
    <section className="ct-section" aria-labelledby="ct-steps-heading">
      <h2 className="home-section-heading" id="ct-steps-heading">
        <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" aria-hidden="true" />
        How to Build Your Custom Test
      </h2>
      <p className="home-section-subtext">
        Three simple steps from topic or text to a real exam-scored typing test.
      </p>

      <div className="th-grid ct-steps-grid">
        <div className="th-card th-card--accent">
          <span className="th-pill">Step 01</span>
          <h3>Choose your passage source</h3>
          <p>A passage is written for you from the topic you give, or paste any custom text you want to practise on.</p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Step 02</span>
          <h3>Set it up</h3>
          <p>Match the duration to the exam you are preparing for (5, 10, or 15 minutes) along with your desired passage length.</p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Step 03</span>
          <h3>Review your passage</h3>
          <p>Edit it freely. {MIN_WORDS} words is the minimum; around {TARGET_WORDS} gives a realistic exam-length run.</p>
        </div>
      </div>
    </section>

    <section className="ct-section" aria-labelledby="ct-params-heading">
      <h2 className="home-section-heading" id="ct-params-heading">
        <FontAwesomeIcon icon={faClipboardList} className="home-section-icon" aria-hidden="true" />
        Your Test Settings
      </h2>
      <p className="home-section-subtext">
        What the engine will use when you start. Change any of it in the builder above.
      </p>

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

    <section className="ct-section" aria-labelledby="ct-eval-heading">
      <h2 className="home-section-heading" id="ct-eval-heading">
        <FontAwesomeIcon icon={faClipboardList} className="home-section-icon" aria-hidden="true" />
        DEST Evaluation &amp; Scoring Rules
      </h2>
      <p className="home-section-subtext">
        Every custom test is evaluated using official Staff Selection Commission &amp; Railway recruitment formulas.
      </p>

      <div className="th-grid ct-tips-grid">
        <div className="th-card th-card--accent">
          <span className="th-pill">1.0 Penalty</span>
          <h3>Full Mistakes</h3>
          <p>Omission of words, substitution of wrong words, and additional words typed count as full mistakes (1.0 error penalty).</p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">0.5 Penalty</span>
          <h3>Half Mistakes</h3>
          <p>Spacing errors (double spaces or missing spaces), capitalisation slips, and minor punctuation errors count as half mistakes (0.5 error penalty).</p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Formula</span>
          <h3>Net Speed Formula</h3>
          <p>Net WPM = Gross WPM − (Total Error Penalties ÷ Test Duration in Minutes). Net speed determines your qualification status.</p>
        </div>
        <div className="th-card th-card--accent">
          <span className="th-pill">Standard</span>
          <h3>Keystroke Counting</h3>
          <p>Calculated at 5 key depressions per word standard. A 15-minute passage with 2000 key depressions equals ~27 WPM.</p>
        </div>
      </div>
    </section>

    {/* 5. Exam Benchmarks Reference Table */}
    <section className="ct-section" aria-labelledby="ct-benchmarks-heading">
      <h2 className="home-section-heading" id="ct-benchmarks-heading">
        <FontAwesomeIcon icon={faClipboardList} className="home-section-icon" aria-hidden="true" />
        Government Exam Speed &amp; Accuracy Benchmarks
      </h2>
      <p className="home-section-subtext">
        Practice reference only. Requirements differ by recruitment, post and year; confirm the current official notification before choosing a target.
      </p>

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

    <section className="ct-section" aria-labelledby="ct-usecases-heading">
      <h2 className="home-section-heading" id="ct-usecases-heading">
        <FontAwesomeIcon icon={faBookOpen} className="home-section-icon" aria-hidden="true" />
        Popular Use Cases for Custom Tests
      </h2>
      <p className="home-section-subtext">
        Target specific weakness areas, vocabulary sets, and actual exam syllabi.
      </p>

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

    <section className="ct-section" aria-labelledby="ct-faq-heading">
      <h2 className="home-section-heading" id="ct-faq-heading">
        <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" aria-hidden="true" />
        Frequently Asked Questions
      </h2>
      <p className="home-section-subtext">
        Common questions about creating custom typing tests, AI generation, and scoring formulas.
      </p>

      <div className="th-grid faq-grid-clean">
        {customTestFaqs.map((faq) => (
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

    <section className="ct-section" aria-labelledby="ct-links-heading">
      <h2 className="home-section-heading" id="ct-links-heading">
        <FontAwesomeIcon icon={faKeyboard} className="home-section-icon" aria-hidden="true" />
        Explore More Typing Tools
      </h2>
      <p className="home-section-subtext">
        Move on to exam-specific mocks, standardized passages, or the certificate track.
      </p>

      <div className="th-grid ct-links-grid">
        <a href="/typing-test" className="ct-link-card">
          <FontAwesomeIcon icon={faKeyboard} aria-hidden="true" />
          <span className="ct-link-title">Free Typing Test</span>
          <span className="ct-link-note">Standard passages, unlimited attempts</span>
        </a>
        <a href="/exam-wise-test" className="ct-link-card">
          <FontAwesomeIcon icon={faClipboardList} aria-hidden="true" />
          <span className="ct-link-title">Exam-Wise Mocks</span>
          <span className="ct-link-note">Built to each exam&rsquo;s own pattern</span>
        </a>
        <a href="/typing-certificate-test" className="ct-link-card">
          <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
          <span className="ct-link-title">Typing Certificate</span>
          <span className="ct-link-note">Clear 3 stages for a verified PDF</span>
        </a>
        <a href="/live-typing-test" className="ct-link-card">
          <FontAwesomeIcon icon={faClock} aria-hidden="true" />
          <span className="ct-link-title">Live Typing Test</span>
          <span className="ct-link-note">Scheduled, same passage for all</span>
        </a>
      </div>
    </section>

    <section className="ct-section ct-support-strip" aria-labelledby="ct-support-heading">
      <div className="ct-support-icon" aria-hidden="true">
        <FontAwesomeIcon icon={faUsers} />
      </div>
      <div className="ct-support-copy">
        <span className="ct-support-eyebrow">Please note</span>
        <h2 id="ct-support-heading">Custom tests do not issue certificates</h2>
        <p>
          Results here are for practice only. Certificates come from standard exam passages on the{' '}
          <a href="/typing-certificate-test">Typing Certificate page</a>.
        </p>
      </div>
      <div className="ct-support-actions">
        <a
          href="https://whatsapp.com/channel/0029Vb4qN6q1Hspz0VdYyC1v"
          target="_blank"
          rel="noopener noreferrer"
          className="th-btn th-btn--sm th-btn--secondary"
        >
          <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" />
          WhatsApp
        </a>
        <a
          href="https://t.me/TypingHub_in"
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
    { value: '100-150', label: '100–150 words' },
    { value: '150-200', label: '150–200 words' },
    { value: '200-250', label: '200–250 words' },
    { value: '250-300', label: '250–300 words' },
    { value: '300-350', label: '300–350 words' },
    { value: '350-400', label: '350–400 words' },
    { value: '400-450', label: '400–450 words' },
  ];

  const getActiveText = () => (useAiText ? aiGeneratedText : customText);
  const getWordCount = (text: string) =>
    text.trim() === '' ? 0 : text.trim().split(/\s+/).filter((w) => w.length > 0).length;

  const activeWords = getWordCount(getActiveText());
  const progressTarget = activeWords < MIN_WORDS ? MIN_WORDS : TARGET_WORDS;
  const progressPct = Math.min(100, (activeWords / progressTarget) * 100);
  const isReady = activeWords >= MIN_WORDS;

  const handleCopy = async () => {
    const text = getActiveText().trim();
    if (!text) return;
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { }
  };

  const handleSave = () => {
    const text = getActiveText().trim();
    if (!text) return;
    localStorage.setItem('createTest.savedPassage', text);
    alert('Passage saved.');
  };

  const handleLoad = () => {
    const text = localStorage.getItem('createTest.savedPassage') || '';
    if (!text) { alert('No saved passage found.'); return; }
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

  const generateAi = async () => {
    if (!searchText.trim()) { alert('Please enter a topic first.'); return; }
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
    const text = getActiveText().trim();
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

  /* ── Setup view ── */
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

      <div className="create-test-page th-scope">
        <div className="lt-container">

          {/* ── Tool Card ── */}
          <div className="ct-tool">

            {/* Page header */}
            <div className="ct-tool-head">
              <div className="ct-tool-heading">
                <div className="ct-title-row">
                  <div className="ct-title-icon-badge" aria-hidden="true">
                    <FontAwesomeIcon icon={faKeyboard} />
                  </div>
                  <div>
                    <h1>Create a Custom Typing Test</h1>
                    <p>
                      Generate an AI passage on any exam topic, or paste your own custom text to practice.
                    </p>
                  </div>
                </div>
              </div>
              <div className="ct-tool-tabs" role="tablist" aria-label="Passage source">
                <button
                  role="tab"
                  aria-selected={useAiText}
                  className={`ct-tool-tab${useAiText ? ' active' : ''}`}
                  onClick={() => setUseAiText(true)}
                >
                  <FontAwesomeIcon icon={faRobot} className="ct-tab-icon" aria-hidden="true" />
                  AI Passage
                </button>
                <button
                  role="tab"
                  aria-selected={!useAiText}
                  className={`ct-tool-tab${!useAiText ? ' active' : ''}`}
                  onClick={() => setUseAiText(false)}
                >
                  <FontAwesomeIcon icon={faPenToSquare} className="ct-tab-icon" aria-hidden="true" />
                  Custom Passage
                </button>
              </div>
            </div>

            <div className="ct-tool-body">

              {/* One row of settings */}
              <div className="ct-controls">
                {useAiText && (
                  <div className="ct-control ct-control--grow">
                    <label className="ct-control-label" htmlFor="ct-topic">Topic / Subject</label>
                    <input
                      id="ct-topic"
                      type="text"
                      className="ct-control-field"
                      placeholder="e.g. Indian Railways, Digital India, SSC CGL"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      onKeyDown={handleKeyDown}
                    />
                  </div>
                )}

                {useAiText && (
                  <div className="ct-control">
                    <label className="ct-control-label" htmlFor="ct-length">Word Count</label>
                    <select
                      id="ct-length"
                      className="ct-control-field"
                      value={textLength}
                      onChange={(e) => setTextLength(e.target.value)}
                    >
                      {lengthOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                )}

                <div className="ct-control">
                  <label className="ct-control-label" htmlFor="ct-duration">Test Duration</label>
                  <select
                    id="ct-duration"
                    className="ct-control-field"
                    value={durationSeconds}
                    onChange={(e) => setDurationSeconds(Number(e.target.value))}
                  >
                    <option value={300}>5 minutes</option>
                    <option value={600}>10 minutes</option>
                    <option value={900}>15 minutes</option>
                  </select>
                </div>

                {!useAiText && (
                  <div className="ct-control">
                    <span className="ct-control-label">Min. Words Required</span>
                    <span className="ct-control-field ct-control-field--static">
                      {MIN_WORDS} words minimum
                    </span>
                  </div>
                )}

                {useAiText && (
                  <button
                    type="button"
                    className="ct-generate-btn"
                    onClick={generateAi}
                    disabled={isGenerating}
                  >
                    {isGenerating ? 'Generating…' : 'Generate Passage'}
                  </button>
                )}
              </div>

              {/* Passage panel */}
              <div className="ct-passage">
                <div className="ct-passage-head">
                  <span className="ct-passage-label">
                    {useAiText ? 'Generated Passage' : 'Your Custom Text'}
                  </span>
                  <div className="ct-passage-actions">
                    <span className="ct-stat">
                      Words <span className="ct-stat-num">{activeWords}</span>
                    </span>
                    <span className="ct-stat">
                      Chars <span className="ct-stat-num">{useAiText ? aiGeneratedText.length : customText.length}</span>
                    </span>
                    {useAiText && (
                      <button type="button" className="ct-action-btn" onClick={handleCopy}>
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    )}
                    <button type="button" className="ct-action-btn" onClick={handleSave}>Save</button>
                    <button type="button" className="ct-action-btn" onClick={handleLoad}>Load</button>
                    <button type="button" className="ct-action-btn" onClick={handleFix}>Fix spacing</button>
                  </div>
                </div>

                {useAiText ? (
                  <textarea
                    className="ct-textarea"
                    value={aiGeneratedText}
                    onChange={(e) => setAiGeneratedText(e.target.value)}
                    placeholder="Your generated passage will appear here. Enter a topic above and press Generate Passage."
                  />
                ) : (
                  <textarea
                    className="ct-textarea"
                    value={customText}
                    onChange={(e) => setCustomText(e.target.value)}
                    placeholder="Write or paste your text here. Minimum 10 words; around 150–300 gives a realistic exam-length run.&#10;Paste from a news article, a government circular, or any exam-relevant content."
                  />
                )}

                <div className="ct-progress">
                  <div className="ct-progress-track">
                    <div
                      className={`ct-progress-fill${isReady ? ' ready' : ''}`}
                      style={{ '--fill': progressPct / 100 } as React.CSSProperties}
                    />
                  </div>
                  <span className={`ct-progress-text${isReady ? ' ready' : ''}`}>
                    <span className="ct-stat-num">{activeWords}</span> / {progressTarget} words
                  </span>
                </div>
              </div>
            </div>

            {/* Start */}
            <div className="ct-tool-foot">
              <button
                type="button"
                className="ct-start-btn"
                onClick={handleProceed}
                disabled={isGenerating || activeWords < MIN_WORDS}
              >
                Start Typing Test
              </button>
              <p className="ct-start-hint">
                {activeWords < MIN_WORDS
                  ? `Add at least ${MIN_WORDS} words to begin — you have ${activeWords} so far.`
                  : `${durationSeconds / 60}-minute test · ${activeWords} words · backspace allowed`}
              </p>
            </div>
          </div>

          {/* Info sections below setup tool */}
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

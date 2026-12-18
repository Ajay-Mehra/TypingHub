import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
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
import { isDevanagariText } from '../typing/hindiKeymaps';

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
  'RRB NTPC Railways',
  'Digital India Initiatives',
  'Judicial Reforms & Law',
  'Union Budget 2026',
  'Cyber Security'
];

// Hindi topics are written in Hindi; picking one switches the passage to Hindi.
const quickTopicsHindi = [
  'भारतीय रेलवे',
  'डिजिटल इंडिया',
  'न्यायिक सुधार',
  'स्वच्छ भारत अभियान'
];

// Two topics per row; a long name takes the whole row.
const allQuickTopics = [
  ...quickTopics.filter((t) => t !== 'Digital India Initiatives' && t !== 'Judicial Reforms & Law'),
  ...quickTopicsHindi
];
const isWideTopic = (topic: string) => topic.length > 20;

type PassageLanguage = 'english' | 'hindi';
type HindiKeyboard = 'remington' | 'krutidev' | 'inscript';

const hindiKeyboards: { value: HindiKeyboard; label: string }[] = [
  { value: 'remington', label: 'Remington GAIL' },
  { value: 'krutidev', label: 'Kruti Dev' },
  { value: 'inscript', label: 'Inscript' },
];

// Custom Test FAQs for candidate guidance and FAQPage Schema
const customTestFaqs = [
  {
    topic: 'AI Passage Generator',
    q: 'How does the AI passage generator create realistic exam text?',
    a: 'Type a topic (e.g. "Indian Space Program" or "Judicial Reforms") and the generator asks an AI model to write one continuous passage in the formal style of government typing exam papers: plain sentences, full stops and commas, no headings, lists or contractions. You can edit the passage before you start.'
  },
  {
    topic: 'Hindi AI Passage',
    q: 'Can the AI generate Hindi typing passages too?',
    a: 'Yes. Choose हिंदी as the passage language and the generator writes the passage in Unicode Hindi (Devanagari), the text SSC and most boards use. Write the topic in Hindi (for example "भारतीय रेलवे" or "डिजिटल इंडिया") for a passage on that subject. Then pick your Hindi keyboard, Remington GAIL, Kruti Dev or Inscript, and type it with the same scoring as our Hindi exam mocks. A Hindi passage takes longer to write, often 20 to 40 seconds.'
  },
  {
    topic: 'Passage Length & Clock',
    q: 'What is the recommended passage length for 10-minute and 15-minute tests?',
    a: 'For 10-minute exams (like SSC CHSL or RRB NTPC requiring 30–35 WPM), choose 300–400 words. For 15-minute exams (like SSC CGL DEST requiring 2000 KDPH / 27 WPM), select 400–450 words. Practicing slightly longer passages ensures you never run out of words before time expires.'
  },
  {
    topic: 'Custom Text & Hindi',
    q: 'Can I paste my own Hindi passages or legal court judgments?',
    a: 'Yes. Select "Paste Custom Text" and paste any English or Unicode Hindi text, such as newspaper editorials, court judgments, official circulars or technical terms you want to master. Hindi text is recognised on its own, and you type it on the Remington GAIL, Kruti Dev or Inscript keyboard you choose. Text copied from a Kruti Dev document looks like English letters; convert it to Unicode with our Kruti Dev to Unicode converter first.'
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
const InfoSections: React.FC<{ durationSeconds: number; activeWords: number; useAiText: boolean; isHindi: boolean }> = ({
  durationSeconds, activeWords, useAiText, isHindi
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
          <p>Generate a passage in English or हिंदी, or paste your own text. You can also <Link to="/custom-typing-test">open the custom typing test</Link> with your last passage in this tab or a sample.</p>
        </div>

        <div className="th-card ct-step-card">
          <span className="th-pill">Step 02</span>
          <h3>Set it up</h3>
          <p>Match the duration to your exam (5, 10 or 15 minutes), choose the passage length and, for Hindi, your keyboard: Remington GAIL, Kruti Dev or Inscript.</p>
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
          <span className="ct-param-value">{isHindi ? 'Hindi (Unicode)' : 'English'}</span>
        </div>
        <div className="ct-param">
          <span className="ct-param-label">Scoring</span>
          <span className="ct-param-value">Same as exam mocks</span>
        </div>
      </div>
    </section>

    {/* 3. DEST Evaluation & Scoring Rules */}
    <section className="ct-section" aria-labelledby="ct-eval-heading">
      <SectionHead id="ct-eval-heading" icon={faScaleUnbalanced} title="DEST Evaluation & Scoring Rules" sub="How your practice score is worked out, the same SSC-style rules our exam mocks use, for English and Hindi." badge="4 Scoring Rules" />

      <div className="th-grid ct-eval-grid">
        <div className="th-card ct-eval-card purple">
          <div className="th-icon purple"><FontAwesomeIcon icon={faTimesCircle} aria-hidden="true" /></div>
          <h3>Full Mistakes</h3>
          <p>A skipped word, a wrong word or an extra word typed counts as one full mistake (1.0).</p>
        </div>

        <div className="th-card ct-eval-card orange">
          <div className="th-icon orange"><FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" /></div>
          <h3>Half Mistakes</h3>
          <p>Split or joined words, swapped words, and capital-letter or punctuation slips (a missing full stop or danda too) count as half (0.5).</p>
        </div>

        <div className="th-card ct-eval-card blue">
          <div className="th-icon blue"><FontAwesomeIcon icon={faCalculator} aria-hidden="true" /></div>
          <h3>Net Speed Formula</h3>
          <p>Net WPM = Gross WPM − (mistakes ÷ minutes). Net speed decides whether you qualify.</p>
        </div>

        <div className="th-card ct-eval-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
          <h3>Keystroke Counting</h3>
          <p>5 key depressions make one word, so 2,000 key depressions in 15 minutes is about 27 WPM.</p>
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
            English or Hindi passages on Polity, Economy, Railways and the Budget, in exam vocabulary.
          </p>
        </div>
        <div className="th-card green">
          <div className="th-icon green"><FontAwesomeIcon icon={faPenToSquare} aria-hidden="true" /></div>
          <h3>Legal Judgments &amp; Law Texts</h3>
          <p>
            Paste case law, acts and petitions to prepare for court typing tests.
          </p>
        </div>
        <div className="th-card orange">
          <div className="th-icon orange"><FontAwesomeIcon icon={faBullhorn} aria-hidden="true" /></div>
          <h3>Newspaper Editorials</h3>
          <p>
            English or Hindi editorials for long sentences, punctuation, capitals and matras.
          </p>
        </div>
        <div className="th-card purple">
          <div className="th-icon purple"><FontAwesomeIcon icon={faGraduationCap} aria-hidden="true" /></div>
          <h3>Personal Weak-Word Drills</h3>
          <p>
            Paste the words you often mistype and drill them until they are automatic.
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
            <p className="faq-item-answer">{faq.a}</p>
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
        <Link to="/hindi-typing-test" className="ct-link-card">
          <FontAwesomeIcon icon={faLanguage} aria-hidden="true" />
          <span className="ct-link-title">Hindi Typing Test</span>
          <span className="ct-link-note">Remington GAIL, Kruti Dev, Inscript</span>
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
  const navigate = useNavigate();
  const [showSetup, setShowSetup] = useState(true);
  const [customText, setCustomText] = useState('');
  const [aiGeneratedText, setAiGeneratedText] = useState('');
  const [textLength, setTextLength] = useState('150-200');
  const [durationSeconds, setDurationSeconds] = useState<number>(600);
  const [isGenerating, setIsGenerating] = useState(false);
  const [useAiText, setUseAiText] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [copied, setCopied] = useState(false);
  // Language of the AI passage; a pasted passage sets it from its own script.
  const [language, setLanguage] = useState<PassageLanguage>('english');
  const [hindiKeyboard, setHindiKeyboard] = useState<HindiKeyboard>('remington');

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
  // The test types Hindi whenever the passage itself is Devanagari.
  const isHindiPassage = isDevanagariText(getActiveText());
  const showHindiKeyboard = language === 'hindi' || isHindiPassage;

  // A pasted passage switches the language to its own script.
  const handleCustomTextChange = (value: string) => {
    setCustomText(value);
    if (/[A-Za-zऀ-ॿ]/.test(value)) setLanguage(isDevanagariText(value) ? 'hindi' : 'english');
  };

  // A Hindi quick topic writes a Hindi passage, an English one an English passage.
  const pickTopic = (topic: string) => {
    setSearchText(topic);
    setLanguage(isDevanagariText(topic) ? 'hindi' : 'english');
  };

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
    try {
      localStorage.setItem('createTest.savedPassage', text);
      alert('Passage saved successfully to browser storage.');
    } catch { alert('Browser storage is unavailable or full. Copy your passage to keep it.'); }
  };

  const handleLoad = () => {
    let text='';
    try { text = localStorage.getItem('createTest.savedPassage') || ''; }
    catch { alert('Browser storage is unavailable. Paste your passage to continue.'); return; }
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
      .replace(/\s+([.,!?;:।])/g, '$1')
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
        body: JSON.stringify({ searchText: searchText.trim(), prompt: searchText.trim(), textLength, language }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to generate passage');
      }
      const data = await res.json();
      const generated = data.text || data.passage || '';
      // A server without Hindi support (an older build, mid-deploy) answers
      // in English; that passage cannot be typed as Hindi, so it is not used.
      if (language === 'hindi' && !isDevanagariText(generated)) {
        throw new Error('The Hindi passage could not be written right now. Please try again in a minute, or paste your own Hindi text.');
      }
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
    const text = getActiveText().trim();
    const hindiRun = isDevanagariText(text);
    const payload = {
      passage: text,
      duration: durationSeconds,
      isHindi: hindiRun,
      hindiKeyboard: hindiKeyboard,
    };
    try {
      sessionStorage.setItem('th_custom_test', JSON.stringify(payload));
    } catch {
      /* ignore */
    }
    navigate('/custom-typing-test', { state: payload });
  };

  /* ── Test runner view ── */
  if (!showSetup) {
    const text = getActiveText().trim();
    const hindiRun = isDevanagariText(text);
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
              // A Hindi passage is typed in Hindi on the keyboard chosen in
              // the builder (the Layout menu can still change it).
              ...(hindiRun ? { hindiMinWpm: 25, defaultLanguage: 'hindi' as const, hindiLayout: hindiKeyboard } : {}),
            }}
            headerTitle={hindiRun ? 'AI Custom Typing Test · हिंदी' : 'AI Custom Typing Test'}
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
                isHindi={hindiRun}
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
        <title>Create Custom Typing Test — AI Hindi &amp; English Passage Generator | TypingHub</title>
        <meta name="description" content="Create your own Hindi or English typing test. Generate an AI passage on any exam topic or paste your own text, then type it in English or in Hindi on Remington GAIL, Kruti Dev or Inscript, with exam-style scoring." />
        <link rel="canonical" href="https://typinghub.in/create-test" />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="TypingHub" />
        <meta property="og:title" content="Create Custom Typing Test — AI Hindi &amp; English Passage Generator | TypingHub" />
        <meta property="og:description" content="Build your own Hindi or English typing test from an AI-generated passage or your own text, scored like the exam mocks." />
        <meta property="og:url" content="https://typinghub.in/create-test" />
        <meta property="og:image" content="https://typinghub.in/images/og/create-test.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Create Custom Typing Test — AI Hindi &amp; English Passage Generator" />
        <meta name="twitter:image" content="https://typinghub.in/images/og/create-test.jpg" />

        {/* Structured Data: WebApplication & FAQPage */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Custom Typing Test & AI Hindi and English Passage Generator",
            "inLanguage": ["en", "hi"],
            "applicationCategory": "EducationalApplication",
            "operatingSystem": "Web",
            "url": "https://typinghub.in/create-test",
            "description": "Create custom Hindi or English typing tests with AI-generated passages or your own text for SSC, RRB, court and other government exams. Hindi is typed on Remington GAIL, Kruti Dev or Inscript.",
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
                  Generate a Hindi or English exam passage with AI on any syllabus topic, or paste your own text.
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
                <div className="ct-settings-row">
                <div className="ct-control ct-control--half">
                  <span className="ct-control-label" id="ct-language-label">
                    <FontAwesomeIcon icon={faLanguage} className="ct-ctrl-icon" />
                    Language
                  </span>
                  <div className="ct-lang-switch" role="radiogroup" aria-labelledby="ct-language-label">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={language === 'english'}
                      className={`ct-lang-option${language === 'english' ? ' active' : ''}`}
                      onClick={() => setLanguage('english')}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={language === 'hindi'}
                      className={`ct-lang-option${language === 'hindi' ? ' active' : ''}`}
                      onClick={() => setLanguage('hindi')}
                      lang="hi"
                    >
                      हिंदी
                    </button>
                  </div>
                </div>

                <div className={`ct-control ct-control--half${showHindiKeyboard ? '' : ' ct-control--muted'}`}>
                  <label className="ct-control-label" htmlFor="ct-hindi-keyboard">
                    <FontAwesomeIcon icon={faKeyboard} className="ct-ctrl-icon" />
                    Keyboard
                  </label>
                  <div className="ct-select-wrap">
                    {showHindiKeyboard ? (
                      <select
                        id="ct-hindi-keyboard"
                        className="ct-control-field ct-select-field"
                        value={hindiKeyboard}
                        onChange={(e) => setHindiKeyboard(e.target.value as HindiKeyboard)}
                      >
                        {hindiKeyboards.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
                      </select>
                    ) : (
                      <select id="ct-hindi-keyboard" className="ct-control-field ct-select-field" value="english" disabled>
                        <option value="english">English</option>
                      </select>
                    )}
                    <FontAwesomeIcon icon={faChevronDown} className="ct-select-arrow" aria-hidden="true" />
                  </div>
                </div>
                </div>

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
                        placeholder={language === 'hindi'
                          ? 'e.g. भारतीय रेलवे, डिजिटल इंडिया, केंद्रीय बजट'
                          : 'e.g. Indian Railways NTPC, Digital India, Judicial Reforms'}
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
                        {allQuickTopics.map((topic) => (
                          <button
                            key={topic}
                            type="button"
                            className={`ct-topic-pill${isWideTopic(topic) ? ' ct-topic-pill--wide' : ''}${searchText === topic ? ' active' : ''}`}
                            onClick={() => pickTopic(topic)}
                            lang={isDevanagariText(topic) ? 'hi' : undefined}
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
                      {isGenerating
                        ? (language === 'hindi' ? 'Writing Hindi passage (up to 40 s)…' : 'Generating…')
                        : (language === 'hindi' ? 'Generate Hindi Passage' : 'Generate Passage')}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="ct-custom-guide-bar">
                      <FontAwesomeIcon icon={faLightbulb} className="ct-guide-icon" aria-hidden="true" />
                      <span>
                        <strong>Candidate Pro-Tip:</strong> Paste court judgments, editorials or Unicode Hindi (Mangal) text. Hindi is detected on its own; convert Kruti Dev text with our <Link to="/kruti-dev-to-unicode-converter">Kruti Dev to Unicode converter</Link> first.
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
                          <option value={300}>5 min (Quick drill)</option>
                          <option value={600}>10 min (SSC CHSL / RRB NTPC)</option>
                          <option value={900}>15 min (SSC CGL DEST)</option>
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
                      lang={isHindiPassage ? 'hi' : undefined}
                      placeholder="Your generated passage will appear here, in English or Hindi. Enter an exam topic on the left and click 'Generate Passage' or choose from quick topics."
                    />
                  ) : (
                    <textarea
                      className="ct-textarea"
                      value={customText}
                      onChange={(e) => handleCustomTextChange(e.target.value)}
                      lang={isHindiPassage ? 'hi' : undefined}
                      placeholder="Write or paste your custom text here, in English or Unicode Hindi. Minimum 10 words required; around 150–350 gives a realistic exam-length run.&#10;Paste court case laws, newspaper editorials or Hindi passages."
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
                        Ready: {durationSeconds / 60}-minute test · {activeWords} words · {isHindiPassage ? `Hindi, ${hindiKeyboards.find((k) => k.value === hindiKeyboard)?.label}` : 'English'}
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
            isHindi={isHindiPassage}
          />

        </div>
      </div>
    </>
  );
};

export default CreateTest;

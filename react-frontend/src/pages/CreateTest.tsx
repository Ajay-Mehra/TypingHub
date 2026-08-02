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
import './CreateTest.css';

const getBackendUrl = () => {
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'http://localhost:9501';
  return `https://${hostname}`;
};
const API_BASE_URL = getBackendUrl();

/* ── Shared info sections used in both views ── */
const InfoSections: React.FC<{ durationSeconds: number; activeWords: number; useAiText: boolean }> = ({
  durationSeconds, activeWords, useAiText
}) => (
  <>
    {/* About This Tool */}
    <section className="exam-categories-clean" style={{ marginTop: '16px' }}>
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faInfoCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
        About This Tool — Custom Test Generator
      </h2>
      <p className="home-section-subtext">
        The <strong>Create Test</strong> tool lets you build a fully personalised typing test using either an
        AI-generated passage on any topic, or your own custom text. Ideal for targeted practice — whether focusing on government exam vocabulary, Hindi typing, legal passages, or specific syllabus content.
      </p>
    </section>

    {/* Test Details grid */}
    <section className="resources-section-clean" style={{ marginTop: '16px' }}>
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faClipboardList} className="home-section-icon" style={{ color: '#16a34a' }} />
        Test Configuration Details
      </h2>
      <p className="home-section-subtext">Current parameters selected for your custom typing test session</p>

      <div className="details-grid">
        <div className="detail-card">
          <div className="detail-card-icon">⏱️</div>
          <div className="detail-card-label">Duration</div>
          <div className="detail-card-value">{durationSeconds / 60} Minutes</div>
          <div className="detail-card-sub">As selected by you</div>
        </div>

        <div className="detail-card">
          <div className="detail-card-icon">📝</div>
          <div className="detail-card-label">Passage Words</div>
          <div className="detail-card-value">{activeWords} Words</div>
          <div className="detail-card-sub">Custom passage length</div>
        </div>

        <div className="detail-card">
          <div className="detail-card-icon">{useAiText ? '🤖' : '✏️'}</div>
          <div className="detail-card-label">Mode</div>
          <div className="detail-card-value">{useAiText ? 'AI Generated' : 'Custom'}</div>
          <div className="detail-card-sub">{useAiText ? 'Topic-based passage' : 'User-provided text'}</div>
        </div>

        <div className="detail-card">
          <div className="detail-card-icon">🎯</div>
          <div className="detail-card-label">Target Speed</div>
          <div className="detail-card-value">25+ WPM</div>
          <div className="detail-card-sub">Qualification threshold</div>
        </div>

        <div className="detail-card">
          <div className="detail-card-icon">✅</div>
          <div className="detail-card-label">Min. Accuracy</div>
          <div className="detail-card-value">85%</div>
          <div className="detail-card-sub">For certificate eligibility</div>
        </div>

        <div className="detail-card">
          <div className="detail-card-icon">🌐</div>
          <div className="detail-card-label">Language</div>
          <div className="detail-card-value">Any</div>
          <div className="detail-card-sub">Hindi, English or other</div>
        </div>

        <div className="detail-card">
          <div className="detail-card-icon">⌨️</div>
          <div className="detail-card-label">Passage Source</div>
          <div className="detail-card-value">Custom</div>
          <div className="detail-card-sub">You control the content</div>
        </div>

        <div className="detail-card">
          <div className="detail-card-icon">🔓</div>
          <div className="detail-card-label">Backspace</div>
          <div className="detail-card-value">Allowed</div>
          <div className="detail-card-sub">Errors can be corrected</div>
        </div>
      </div>
    </section>

    {/* How to Use */}
    <section className="certificate-info-section-clean" style={{ marginTop: '16px' }}>
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faBookOpen} className="home-section-icon" style={{ color: '#ea580c' }} />
        How to Use This Tool
      </h2>
      <p className="home-section-subtext">Choose between AI topic generation or pasting custom passages tailored for your exam syllabus.</p>

      <div className="category-grid-clean cols-2">
        <div className="category-card-clean blue" style={{ textAlign: 'center', alignItems: 'center' }}>
          <span className="faq-pill" style={{ marginBottom: '8px' }}>AI GENERATOR</span>
          <h3 className="category-title-clean" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', margin: '0 0 8px 0', textAlign: 'center' }}>
            🤖 AI Generated Passage
          </h3>
          <p className="category-desc-clean" style={{ textAlign: 'center', marginBottom: '10px' }}>
            Enter any topic — <strong>Indian Railways</strong>, <strong>Digital India</strong>, <strong>SSC CGL</strong> — and AI generates a structured passage of 100–450 words.
          </p>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', fontSize: '13px', color: '#475569', lineHeight: '1.6', textAlign: 'center' }}>
            <li>• Edit generated text freely before starting the test.</li>
            <li>• Use <strong>Save</strong> and <strong>Load</strong> to keep passages in browser storage.</li>
            <li>• Click <strong>Fix spacing</strong> to clean extra line breaks or double spaces.</li>
          </ul>
        </div>

        <div className="category-card-clean green" style={{ textAlign: 'center', alignItems: 'center' }}>
          <span className="faq-pill" style={{ marginBottom: '8px', background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>CUSTOM TEXT</span>
          <h3 className="category-title-clean" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', margin: '0 0 8px 0', textAlign: 'center' }}>
            ✏️ Custom Passage
          </h3>
          <p className="category-desc-clean" style={{ textAlign: 'center', marginBottom: '10px' }}>
            Paste any text from news articles, government circulars, court orders, or textbooks. Fully supports Krutidev, Mangal &amp; English.
          </p>
          <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', fontSize: '13px', color: '#475569', lineHeight: '1.6', textAlign: 'center' }}>
            <li>• Requires a minimum of <strong>10 words</strong> to launch test.</li>
            <li>• Recommended: <strong>150–300 words</strong> for reliable WPM &amp; accuracy data.</li>
            <li>• Ideal for domain-specific legal or government exam syllabus practice.</li>
          </ul>
        </div>
      </div>
    </section>

    {/* Preparation Tips */}
    <section className="certificate-info-section-clean" style={{ marginTop: '16px' }}>
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faGraduationCap} className="home-section-icon" style={{ color: '#16a34a' }} />
        Expert Preparation Tips
      </h2>
      <p className="home-section-subtext">Proven strategies to improve speed, build muscle memory, and avoid burnout.</p>

      <div className="cert-steps-grid-clean">
        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 01</span>
          <h3 className="cert-step-title">Accuracy First</h3>
          <p className="cert-step-desc">Type slowly and correctly. Speed builds naturally with muscle memory — never sacrifice accuracy for speed.</p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 02</span>
          <h3 className="cert-step-title">Daily 15–30 Min Practice</h3>
          <p className="cert-step-desc">Consistent daily practice of 15–30 minutes is more effective than occasional 2-hour long sessions.</p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 03</span>
          <h3 className="cert-step-title">Build Endurance</h3>
          <p className="cert-step-desc">Use 300+ word texts to build endurance — government exams rarely use short passages under 150 words.</p>
        </div>

        <div className="cert-step-card-clean">
          <span className="cert-step-number">STEP 04</span>
          <h3 className="cert-step-title">Touch Typing Layout</h3>
          <p className="cert-step-desc">Learn home row position (ASDF JKL;) and practice without looking down at the physical keys.</p>
        </div>
      </div>
    </section>

    {/* Common Mistakes */}
    <section className="why-typinghub-section" style={{ marginTop: '16px' }}>
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faExclamationTriangle} className="home-section-icon" style={{ color: '#dc2626' }} />
        Common Mistakes to Avoid
      </h2>
      <p className="home-section-subtext">Key errors candidates make during custom practice sessions</p>

      <div className="why-grid-container">
        <div className="why-feature-pill-card" style={{ borderLeft: '4px solid #ef4444' }}>
          <span className="why-pill-badge" style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5' }}>PRACTICE MISTAKES</span>
          <h4>During Practice</h4>
          <p>• Practicing only for speed without focusing on accuracy.<br />• Using very short passages (under 100 words).<br />• Practicing only one topic repeatedly.</p>
        </div>

        <div className="why-feature-pill-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <span className="why-pill-badge" style={{ background: '#fffbeb', color: '#d97706', border: '1px solid #fde68a' }}>TEST MISTAKES</span>
          <h4>During Test</h4>
          <p>• Typing too fast and accumulating uncorrected errors.<br />• Over-correcting minor errors mid-passage.<br />• Looking down at physical keyboard instead of screen.</p>
        </div>

        <div className="why-feature-pill-card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <span className="why-pill-badge" style={{ background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>SETUP MISTAKES</span>
          <h4>Setup Mistakes</h4>
          <p>• Short passage for a long 15-minute test.<br />• Forgetting to save passage before starting test.<br />• Generating AI text without editing for formatting.</p>
        </div>
      </div>
    </section>

    {/* FAQ */}
    <section className="faq-section-clean" style={{ marginTop: '16px' }}>
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faQuestionCircle} className="home-section-icon" style={{ color: '#2563eb' }} />
        Frequently Asked Questions
      </h2>
      <p className="home-section-subtext">Find quick answers to common queries regarding custom passages, AI generation, and saving options.</p>

      <div className="faq-grid-clean">
        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">HINDI TYPING</span>
            <h3>Can I use Hindi text for practice?</h3>
          </div>
          <p className="faq-answer-clean">
            Yes. Paste Hindi text in Custom mode. Works with Krutidev and Mangal fonts. AI generation is English-only but you can manually edit the output.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">WPM SPEED</span>
            <h3>How is WPM calculated?</h3>
          </div>
          <p className="faq-answer-clean">
            WPM = (Total characters typed ÷ 5) ÷ Minutes elapsed. The 5-character standard word length is used in SSC, RRB, and all major government exams.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">STORAGE</span>
            <h3>Will my passage be saved after I close the page?</h3>
          </div>
          <p className="faq-answer-clean">
            Not automatically. Click <strong>Save</strong> to store in browser local storage. Use <strong>Load</strong> to retrieve it anytime — persists until you clear browser data.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">AI EDITING</span>
            <h3>Can I edit the AI-generated text before starting?</h3>
          </div>
          <p className="faq-answer-clean">
            Yes. The generated passage appears in an editable textarea. Add, delete, or modify content freely. Use <strong>Fix spacing</strong> to clean up formatting.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">DURATION</span>
            <h3>Does test duration affect my score?</h3>
          </div>
          <p className="faq-answer-clean">
            Duration sets the time limit. Shorter (5 min) tests burst speed; longer (15 min) tests build endurance. Choose based on the exam you are preparing for.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">CUSTOM CONTENT</span>
            <h3>Can I paste content from news articles or books?</h3>
          </div>
          <p className="faq-answer-clean">
            Yes. Custom mode accepts any text — newspapers, textbooks, official documents, court orders — great for domain-specific vocabulary practice.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">LIMITS</span>
            <h3>Is there a limit on how many tests I can create?</h3>
          </div>
          <p className="faq-answer-clean">
            No limit. Create as many custom tests as you want — each session is completely independent. Practice with different topics every day.
          </p>
        </div>

        <div className="faq-card-clean">
          <div className="faq-card-header">
            <span className="faq-pill">PASSAGE LENGTH</span>
            <h3>What is the minimum text required to start?</h3>
          </div>
          <p className="faq-answer-clean">
            Minimum 10 words to start. For accurate WPM and accuracy readings, 150+ words per session is recommended.
          </p>
        </div>
      </div>
    </section>

    {/* Disclaimer & Aspirant Community */}
    <section className="achievements-section-clean" style={{ marginTop: '16px' }}>
      <h2 className="home-section-heading">
        <FontAwesomeIcon icon={faBullhorn} className="home-section-icon" style={{ color: '#d97706' }} />
        Disclaimer &amp; Aspirants Community
      </h2>
      <p className="home-section-subtext">
        Create Test results are for practice only. This tool does not issue official certificates based on custom passages. To earn a TypingHub certificate, complete tests on the <a href="/certificate" style={{ color: '#2563eb', fontWeight: 600 }}>Certificate page</a> using standard exam passages.
      </p>

      <div className="lt-groups-grid-clean" style={{ marginTop: '16px' }}>
        <div className="lt-group-card-clean telegram">
          <div className="lt-group-icon-clean telegram">
            <FontAwesomeIcon icon={faTelegram} />
          </div>
          <div className="lt-group-text-clean">
            <h3>Telegram Official Channel</h3>
            <p>Passage schedule PDFs, exam alerts &amp; candidate community support.</p>
          </div>
          <a href="https://t.me/TypingHubOfficial" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn telegram">
            <FontAwesomeIcon icon={faTelegram} /> Join Telegram
          </a>
        </div>

        <div className="lt-group-card-clean whatsapp">
          <div className="lt-group-icon-clean whatsapp">
            <FontAwesomeIcon icon={faWhatsapp} />
          </div>
          <div className="lt-group-text-clean">
            <h3>WhatsApp Official Channel</h3>
            <p>Daily practice reminders, result notifications &amp; support.</p>
          </div>
          <a href="https://whatsapp.com/channel/0029VbB5BgZIHphQNvybGU3V/?hl=en" target="_blank" rel="noopener noreferrer" className="lt-clean-join-btn whatsapp">
            <FontAwesomeIcon icon={faWhatsapp} /> Join WhatsApp
          </a>
        </div>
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

  const MIN_WORDS = 10;
  const TARGET_WORDS = 150;
  const activeWords = getWordCount(getActiveText());
  const progressPct = Math.min(100, (activeWords / TARGET_WORDS) * 100);
  const isReady = activeWords >= MIN_WORDS;

  const handleCopy = async () => {
    const text = getActiveText().trim();
    if (!text) return;
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };

  const handleSave = () => {
    const text = getActiveText().trim();
    if (!text) return;
    localStorage.setItem('createTest.savedPassage', text);
    alert('Passage saved.');
  };

  const handleLoad = () => {
    const saved = localStorage.getItem('createTest.savedPassage') || '';
    if (!saved) { alert('No saved passage found.'); return; }
    useAiText ? setAiGeneratedText(saved) : setCustomText(saved);
  };

  const handleFix = () => {
    const text = getActiveText();
    if (!text.trim()) return;
    const cleaned = text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    useAiText ? setAiGeneratedText(cleaned) : setCustomText(cleaned);
  };

  const generateAi = async () => {
    if (!searchText.trim()) { alert('Please enter a topic.'); return; }
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/generate-text`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchText: searchText.trim(), textLength }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || 'Failed'); }
      const data = await res.json();
      setAiGeneratedText(data.text);
      setSearchText('');
    } catch (err: any) {
      alert(err.message || 'Failed to generate. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isGenerating && searchText.trim()) generateAi();
  };

  const handleProceed = () => {
    if (activeWords < MIN_WORDS) { alert(`Please add at least ${MIN_WORDS} words.`); return; }
    setShowSetup(false);
  };

  const config = {
    testName: 'Create Test',
    timeLimit: durationSeconds,
    passageCategory: 'Create Test',
    qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
    customPassage: useAiText ? aiGeneratedText.trim() : customText.trim(),
  };

  if (!showSetup) {
    return (
      <>
        <TypingEngine
          config={config}
          hideDurationSelector={true}
          hidePassageSelector={true}
          backButton={
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowSetup(true)}
              style={{
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              ⬅️ Exit Test
            </button>
          }
        />
        <div className="create-test-page" style={{ paddingTop: 0 }}>
          <div className="lt-container">
            <InfoSections
              durationSeconds={durationSeconds}
              activeWords={activeWords}
              useAiText={useAiText}
            />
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
      </Helmet>

      <div className="create-test-page">
        <div className="lt-container">

          {/* ── Tool Card ── */}
          <div className="create-test-tool-card">

            {/* Card Header */}
            <div className="create-test-card-header">
              <h2 className="create-test-card-title">
                <FontAwesomeIcon icon={faKeyboard} style={{ color: '#f97316', marginRight: '6px' }} />
                Create Custom Test
                <span className="create-test-card-title-hi">/ कस्टम टेस्ट</span>
              </h2>
              <div className="create-test-mode-tabs">
                <button
                  className={`create-test-mode-tab${useAiText ? ' active' : ''}`}
                  onClick={() => setUseAiText(true)}
                >
                  🤖 AI Passage
                </button>
                <button
                  className={`create-test-mode-tab${!useAiText ? ' active' : ''}`}
                  onClick={() => setUseAiText(false)}
                >
                  ✏️ Custom Passage
                </button>
              </div>
            </div>

            {/* Card Body */}
            <div className="create-test-card-body">

              {useAiText ? (
                <>
                  <div className="gov-setup-table-container">
                    <table className="gov-setup-table-form horizontal-inline">
                      <tbody>
                        <tr>
                          <td className="field-cell" data-label="Topic / Subject">
                            <span className="gov-cell-label">Topic / Subject (विषय)</span>
                            <input
                              type="text"
                              className="create-test-input"
                              placeholder="e.g. Indian Railways, Digital India, SSC CGL..."
                              value={searchText}
                              onChange={(e) => setSearchText(e.target.value)}
                              onKeyDown={handleKeyDown}
                            />
                          </td>
                          <td className="field-cell" data-label="Passage Word Count">
                            <span className="gov-cell-label">Word Count</span>
                            <select className="create-test-select" value={textLength} onChange={(e) => setTextLength(e.target.value)}>
                              {lengthOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                          </td>
                          <td className="field-cell" data-label="Test Duration">
                            <span className="gov-cell-label">Duration</span>
                            <select className="create-test-select" value={durationSeconds} onChange={(e) => setDurationSeconds(Number(e.target.value))}>
                              <option value={300}>5 minutes</option>
                              <option value={600}>10 minutes</option>
                              <option value={900}>15 minutes</option>
                            </select>
                          </td>
                          <td className="action-cell" data-label="Action">
                            <button className="create-test-generate-btn" onClick={generateAi} disabled={isGenerating}>
                              {isGenerating ? '⏳ Generating...' : '⚡ Generate Passage'}
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="create-test-textarea-wrap">
                    <div className="create-test-textarea-header">
                      <span className="create-test-textarea-label">📄 Generated Passage</span>
                      <div className="create-test-textarea-actions">
                        <span className="create-test-stat">Words: {getWordCount(aiGeneratedText)}</span>
                        <span className="create-test-stat">Chars: {aiGeneratedText.length}</span>
                        <button className="create-test-action-btn" onClick={handleCopy}>{copied ? '✓ Copied' : 'Copy'}</button>
                        <button className="create-test-action-btn" onClick={handleSave}>Save</button>
                        <button className="create-test-action-btn" onClick={handleLoad}>Load</button>
                        <button className="create-test-action-btn" onClick={handleFix}>Fix spacing</button>
                      </div>
                    </div>
                    <textarea
                      className="create-test-textarea"
                      rows={7}
                      value={aiGeneratedText}
                      onChange={(e) => setAiGeneratedText(e.target.value)}
                      placeholder="Generated text will appear here. Enter a topic above and click ⚡ Generate Passage."
                    />
                    <div className="create-test-word-bar">
                      <div className="create-test-word-bar-track">
                        <div className={`create-test-word-bar-fill${isReady ? ' ready' : ''}`} style={{ width: `${progressPct}%` }} />
                      </div>
                      <span className={`create-test-word-bar-text${isReady ? ' ready' : ''}`}>
                        {isReady ? `✓ ${activeWords} words — Ready` : `${activeWords} / ${TARGET_WORDS} words`}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="gov-setup-table-container custom-mode-setup">
                    <table className="gov-setup-table-form horizontal-inline">
                      <tbody>
                        <tr>
                          <td className="field-cell" data-label="Test Duration">
                            <span className="gov-cell-label">Test Duration</span>
                            <select className="create-test-select" value={durationSeconds} onChange={(e) => setDurationSeconds(Number(e.target.value))}>
                              <option value={300}>5 minutes</option>
                              <option value={600}>10 minutes</option>
                              <option value={900}>15 minutes</option>
                            </select>
                          </td>
                          <td className="field-cell" data-label="Min. Words Required">
                            <span className="gov-cell-label">Min. Words Required</span>
                            <span className="gov-setup-badge-static">10 words minimum</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="create-test-textarea-wrap custom-mode">
                    <div className="create-test-textarea-header">
                      <span className="create-test-textarea-label">✏️ Your Custom Text</span>
                      <div className="create-test-textarea-actions">
                        <span className="create-test-stat">Words: {getWordCount(customText)}</span>
                        <span className="create-test-stat">Chars: {customText.length}</span>
                        <button className="create-test-action-btn" onClick={handleSave}>Save</button>
                        <button className="create-test-action-btn" onClick={handleLoad}>Load</button>
                        <button className="create-test-action-btn" onClick={handleFix}>Fix spacing</button>
                      </div>
                    </div>
                    <textarea
                      className="create-test-textarea"
                      rows={9}
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="Write or paste your text here...&#10;&#10;Minimum 10 words required. Recommended: 150–300 words.&#10;Paste from a news article, government circular, or any exam-relevant content."
                    />
                    <div className="create-test-word-bar">
                      <div className="create-test-word-bar-track">
                        <div className={`create-test-word-bar-fill${isReady ? ' ready' : ''}`} style={{ width: `${progressPct}%` }} />
                      </div>
                      <span className={`create-test-word-bar-text${isReady ? ' ready' : ''}`}>
                        {isReady ? `✓ ${activeWords} words — Ready` : `${activeWords} / ${TARGET_WORDS} words`}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Proceed row */}
              <div className="create-test-proceed-row">
                <button
                  className="create-test-proceed-btn"
                  onClick={handleProceed}
                  disabled={isGenerating}
                >
                  ▶ Start Typing Test
                </button>
                {activeWords < MIN_WORDS && (
                  <p className="create-test-proceed-hint">
                    Add at least {MIN_WORDS} words to begin — you have {activeWords} so far.
                  </p>
                )}
              </div>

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

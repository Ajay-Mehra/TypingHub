import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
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
  <div className="ssc-cgl-info">

    {/* About This Tool */}
    <div className="info-section">
      <h2>📌 About This Tool — Exam Overview</h2>
      <p className="intro-text">
        The <strong>Create Test</strong> tool lets you build a fully personalised typing test using either an
        AI-generated passage on any topic, or your own custom text. This is ideal for targeted practice —
        whether you want to focus on government exam vocabulary, Hindi typing, legal passages, or any other
        specific content area.
      </p>
      <p className="intro-text" style={{ marginTop: 8 }}>
        Unlike fixed exam tests (SSC CGL, RRB NTPC etc.), this tool has no preset passage — you control the
        content, word count, and duration. Use it to simulate real exam conditions or to work on areas where
        you need the most improvement.
      </p>
    </div>

    {/* Test Details grid */}
    <div className="info-section">
      <h2>📋 Test Details</h2>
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
          <div className="detail-card-value">{activeWords}</div>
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
    </div>

    {/* How to Use */}
    <div className="info-section">
      <h2>📖 How to Use This Tool</h2>
      <div className="two-col">
        <div className="inner-card">
          <h3>🤖 AI Generated Passage</h3>
          <p>Enter any topic — <strong>Indian Railways</strong>, <strong>Digital India</strong>, <strong>Climate Change</strong>, <strong>SSC CGL</strong> — and AI generates a well-structured English passage of your chosen length (100–450 words).</p>
          <p>Edit the generated text before starting. Use <strong>Save</strong> to store a passage in your browser for later, and <strong>Load</strong> to bring it back. <strong>Fix spacing</strong> cleans up extra whitespace or line breaks.</p>
          <p>Best for: practicing government exam vocabulary, formal English passages, and topic-specific content.</p>
        </div>
        <div className="inner-card">
          <h3>✏️ Custom Passage</h3>
          <p>Paste any text from a news article, government circular, court order, textbook, or write your own content. No restriction on language — works with Hindi (Krutidev/Mangal), English, or mixed.</p>
          <p>Minimum <strong>10 words</strong> to start. Recommended: <strong>150–300 words</strong> for meaningful WPM and accuracy data. Ideal for domain-specific vocabulary practice.</p>
          <p>Best for: Hindi typing practice, legal passage practice, or any content aligned to your exam syllabus.</p>
        </div>
      </div>
    </div>

    {/* Preparation Tips */}
    <div className="info-section">
      <h2>📚 Preparation Tips</h2>
      <div className="two-col">
        <div className="inner-card">
          <h3>Speed & Accuracy Strategy</h3>
          <ul className="tips-list">
            <li><span className="tip-num">1</span><span><strong>Accuracy first:</strong> Type slowly and correctly. Speed builds naturally with muscle memory — never sacrifice accuracy for speed.</span></li>
            <li><span className="tip-num">2</span><span><strong>Daily sessions:</strong> 15–30 minutes daily is more effective than occasional 2-hour sessions.</span></li>
            <li><span className="tip-num">3</span><span><strong>Longer passages:</strong> Use 300+ word texts to build endurance — government exams rarely use short passages.</span></li>
            <li><span className="tip-num">4</span><span><strong>Read ahead:</strong> Train your eyes to read 2–3 words ahead of where your fingers are typing.</span></li>
          </ul>
        </div>
        <div className="inner-card">
          <h3>Content & Technique Tips</h3>
          <ul className="tips-list">
            <li><span className="tip-num">1</span><span><strong>Variety of topics:</strong> Switch topics regularly — government circulars, news, legal text — to adapt to different vocabulary styles.</span></li>
            <li><span className="tip-num">2</span><span><strong>Hindi font practice:</strong> For Hindi typing, paste Krutidev or Mangal text in Custom mode and practice the specific keyboard layout.</span></li>
            <li><span className="tip-num">3</span><span><strong>Review errors:</strong> After each session, note which words or patterns cause the most mistakes and practice those specifically.</span></li>
            <li><span className="tip-num">4</span><span><strong>Touch typing:</strong> Learn home row position — do not look at the keyboard. This is the single biggest speed multiplier.</span></li>
          </ul>
        </div>
      </div>
    </div>

    {/* Common Mistakes */}
    <div className="info-section">
      <h2>⚠️ Common Mistakes to Avoid</h2>
      <div className="three-col">
        <div className="inner-card">
          <h3>During Practice</h3>
          <ul className="checklist">
            <li><span className="check warn">✗</span>Practicing only for speed without focusing on accuracy</li>
            <li><span className="check warn">✗</span>Using very short passages (under 100 words) — they give unreliable WPM readings</li>
            <li><span className="check warn">✗</span>Practicing only one topic or language repeatedly</li>
          </ul>
        </div>
        <div className="inner-card">
          <h3>During Test</h3>
          <ul className="checklist">
            <li><span className="check warn">✗</span>Typing too fast and accumulating errors instead of maintaining steady pace</li>
            <li><span className="check warn">✗</span>Over-correcting minor errors mid-passage — finish first, then correct</li>
            <li><span className="check warn">✗</span>Looking at the keyboard instead of the screen/passage</li>
          </ul>
        </div>
        <div className="inner-card">
          <h3>Setup Mistakes</h3>
          <ul className="checklist">
            <li><span className="check warn">✗</span>Using a passage that is too short (under 50 words) for the selected duration</li>
            <li><span className="check warn">✗</span>Not saving the passage before starting — you'll lose it if you go back</li>
            <li><span className="check warn">✗</span>Generating AI text without editing it for grammar or formatting errors</li>
          </ul>
        </div>
      </div>
    </div>

    {/* FAQ */}
    <div className="info-section">
      <h2>❓ Frequently Asked Questions</h2>
      <div className="two-col">
        <div className="inner-card">
          <h3>Can I use Hindi text for practice?</h3>
          <p>Yes. Paste Hindi text in Custom mode. Works with Krutidev and Mangal fonts. AI generation is English-only but you can manually edit the output.</p>
        </div>
        <div className="inner-card">
          <h3>How is WPM calculated?</h3>
          <p>WPM = (Total characters typed ÷ 5) ÷ Minutes elapsed. The 5-character standard word length is used in SSC, RRB, and all major government exams.</p>
        </div>
        <div className="inner-card">
          <h3>Will my passage be saved after I close the page?</h3>
          <p>Not automatically. Click <strong>Save</strong> to store in browser local storage. Use <strong>Load</strong> to retrieve it anytime — persists until you clear browser data.</p>
        </div>
        <div className="inner-card">
          <h3>Can I edit the AI-generated text before starting?</h3>
          <p>Yes. The generated passage appears in an editable textarea. Add, delete, or modify content freely. Use <strong>Fix spacing</strong> to clean up formatting.</p>
        </div>
        <div className="inner-card">
          <h3>Does test duration affect my score?</h3>
          <p>Duration sets the time limit. Shorter (5 min) tests burst speed; longer (15 min) tests build endurance. Choose based on the exam you are preparing for.</p>
        </div>
        <div className="inner-card">
          <h3>Can I paste content from news articles or books?</h3>
          <p>Yes. Custom mode accepts any text — newspapers, textbooks, official documents, court orders — great for domain-specific vocabulary practice.</p>
        </div>
        <div className="inner-card">
          <h3>Is there a limit on how many tests I can create?</h3>
          <p>No limit. Create as many custom tests as you want — each session is completely independent. Practice with different topics every day.</p>
        </div>
        <div className="inner-card">
          <h3>What is the minimum text required to start?</h3>
          <p>Minimum 10 words to start. For accurate WPM and accuracy readings, 150+ words per session is recommended.</p>
        </div>
      </div>
    </div>

    {/* Disclaimer */}
    <div className="info-section">
      <h2>📢 Disclaimer & Note</h2>
      <div className="disclaimer-box">
        ℹ️ <strong>Create Test results are for practice only.</strong> This tool does not issue official certificates
        based on custom passages. To earn a TypingHub certificate, complete tests on the{' '}
        <a href="/certificate">Certificate page</a> using standard exam passages. AI-generated passages are for
        practice only — content accuracy is not guaranteed for all topics.
      </div>
    </div>

  </div>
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

  /* ── Test Engine view ── */
  if (!showSetup) {
    return (
      <div className="create-test-page">
        <TypingEngine
          config={config}
          hideDurationSelector={true}
          hidePassageSelector={true}
          backButton={
            <button onClick={() => setShowSetup(true)} className="create-test-back-btn">
              ⬅️ Back to Settings
            </button>
          }
        />
        <InfoSections
          durationSeconds={durationSeconds}
          activeWords={activeWords}
          useAiText={useAiText}
        />
      </div>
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

      <div className="create-test-container">

        {/* ── Tool Card ── */}
        <div className="create-test-tool-card">

          {/* Card Header */}
          <div className="create-test-card-header">
            <h2 className="create-test-card-title">
              ⌨️ Create Test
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
                <div className="create-test-config-row ai-row">
                  <div className="create-test-field">
                    <label>Topic / Vishay — विषय</label>
                    <input
                      type="text"
                      className="create-test-input"
                      placeholder="e.g. Indian Railways, Digital India, SSC CGL..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      onKeyDown={handleKeyDown}
                    />
                  </div>
                  <div className="create-test-field">
                    <label>Word Count</label>
                    <select className="create-test-select" value={textLength} onChange={(e) => setTextLength(e.target.value)}>
                      {lengthOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="create-test-field">
                    <label>Duration</label>
                    <select className="create-test-select" value={durationSeconds} onChange={(e) => setDurationSeconds(Number(e.target.value))}>
                      <option value={300}>5 minutes</option>
                      <option value={600}>10 minutes</option>
                      <option value={900}>15 minutes</option>
                    </select>
                  </div>
                  <button className="create-test-generate-btn" onClick={generateAi} disabled={isGenerating || !searchText.trim()}>
                    {isGenerating ? '⏳ Generating...' : '⚡ Generate'}
                  </button>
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
                    placeholder="Generated text will appear here. Enter a topic above and click ⚡ Generate (or press Enter)."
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
                <div className="create-test-config-row custom-row">
                  <div className="create-test-field">
                    <label>Duration</label>
                    <select className="create-test-select" value={durationSeconds} onChange={(e) => setDurationSeconds(Number(e.target.value))}>
                      <option value={300}>5 minutes</option>
                      <option value={600}>10 minutes</option>
                      <option value={900}>15 minutes</option>
                    </select>
                  </div>
                  <div className="create-test-field">
                    <label>Min. Words Required</label>
                    <div style={{ padding: '7px 10px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: 14, color: '#475569', fontWeight: 600 }}>
                      10 words minimum
                    </div>
                  </div>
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
                disabled={isGenerating || activeWords < MIN_WORDS}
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

        {/* Info sections below setup tool — exact SSC CGL style */}
        <InfoSections
          durationSeconds={durationSeconds}
          activeWords={activeWords}
          useAiText={useAiText}
        />

      </div>
    </>
  );
};

export default CreateTest;

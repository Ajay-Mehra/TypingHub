import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faKeyboard,
  faSlidersH,
  faCheckCircle,
  faShieldAlt,
  faArrowLeft,
  faPenToSquare,
  faLightbulb,
  faQuestionCircle,
  faRobot,
  faTimesCircle,
  faExclamationTriangle,
  faCalculator,
  faScaleUnbalanced,
} from '@fortawesome/free-solid-svg-icons';
import TypingEngine from '../components/common/TypingEngine';
import SectionHead from '../components/common/SectionHead';
import FaqList from '../components/common/FaqList';
import { isDevanagariText } from '../typing/hindiKeymaps';
import '../styles/th-system.css';
import './CreateTest.css';

interface CustomTestPayload {
  passage: string;
  duration?: number;
  isHindi?: boolean;
  hindiKeyboard?: 'remington' | 'krutidev' | 'inscript';
}

const DEFAULT_SAMPLE_PASSAGE =
  'Government recruitment examinations in India, including Staff Selection Commission and Railway Recruitment Board skill tests, require steady typing speed with high character accuracy. Practicing on custom passages with standard punctuation and numbers helps build muscle memory and test endurance. Consistency in finger placement on the home row keys is the foundation of error-free typing.';

const CUSTOM_TEST_FAQS = [
  {
    topic: 'Custom Text',
    q: 'How does custom typing test measure my speed?',
    a: 'This custom practice tool uses Gross WPM = (typed characters ÷ 5) ÷ elapsed minutes. Net WPM subtracts weighted mistakes per minute, with a minimum of zero. Hindi text is stored as Unicode; a displayed Hindi letter may contain more than one Unicode character. Custom results are practice feedback, not an official exam verdict.',
  },
  {
    topic: 'Backspace',
    q: 'Can I disable backspace during custom practice?',
    a: 'Yes. You can toggle the Backspace lock in the test header to simulate strict exam conditions where mistake correction is restricted, helping you build accuracy under real test pressure.',
  },
  {
    topic: 'Hindi Typing',
    q: 'Which Hindi keyboard layouts are supported?',
    a: 'The generator offers Remington GAIL, Kruti Dev 010 key mapping, and Inscript. These keyboard mappings produce Unicode Hindi; choosing Kruti Dev mapping does not convert the passage into a legacy font encoding. On a phone, use the system keyboard. No licensed font download is required.',
  },
  {
    topic: 'Mistake Rules',
    q: 'How are mistakes categorized in the forensic report?',
    a: 'The report aligns your typed text with the passage. Wrong, extra, or skipped words count as full mistakes. Split, joined, or swapped word pairs and missed full stops or danda can count as half mistakes. Check the marked words and the detailed breakdown: character accuracy counts wrong keystrokes separately from weighted word mistakes.',
  },
  {
    topic: 'Custom Topics',
    q: 'Can I practice court judgments or legal paragraphs?',
    a: 'Yes. You can use our AI Passage Generator to build legal, parliamentary, historical, or economic passages, or paste your own paragraphs directly into the tool.',
  },
  {
    topic: 'Qualification',
    q: 'What speed is required to qualify government typing tests?',
    a: 'There is no single qualifying speed or error allowance for all government exams. This custom tool uses a TypingHub practice target of 25 WPM and 85% accuracy, and the report checks the configured time window. For exam-specific targets, use the linked SSC CHSL, CGL, RRB NTPC, or MP CPCT mock and check your recruitment notice.',
  },
];

const CustomTypingTest: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const customData = useMemo<CustomTestPayload>(() => {
    // 1. Try React Router location state
    if (location.state && typeof location.state === 'object') {
      const s = location.state as Partial<CustomTestPayload>;
      if (s.passage) {
        return {
          passage: s.passage,
          duration: s.duration || 300,
          isHindi: s.isHindi || isDevanagariText(s.passage),
          hindiKeyboard: s.hindiKeyboard || 'remington',
        };
      }
    }

    // 2. Fallback to sessionStorage
    try {
      const saved = sessionStorage.getItem('th_custom_test');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.passage) {
          return {
            passage: parsed.passage,
            duration: parsed.duration || 300,
            isHindi: parsed.isHindi || isDevanagariText(parsed.passage),
            hindiKeyboard: parsed.hindiKeyboard || 'remington',
          };
        }
      }
    } catch {
      /* ignore */
    }

    // 3. Default fallback
    return {
      passage: DEFAULT_SAMPLE_PASSAGE,
      duration: 300,
      isHindi: false,
      hindiKeyboard: 'remington',
    };
  }, [location.state]);

  const text = customData.passage.trim();
  const hindiRun = customData.isHindi || isDevanagariText(text);
  const durationSeconds = customData.duration || 300;
  const hindiKeyboard = customData.hindiKeyboard || 'remington';

  // Structured Data Schema for rich SEO
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Custom Typing Test Practice',
        url: 'https://typinghub.in/custom-typing-test',
        description:
          'Practice your own Hindi or English passage with a timer, weighted mistake reports, and gross and net WPM feedback.',
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'All',
      },
      {
        '@type': 'FAQPage',
        mainEntity: CUSTOM_TEST_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="custom-test-page-wrap">
      <Helmet>
        <title>AI Custom Typing Test Practice — Hindi &amp; English Exam Mock | TypingHub</title>
        <meta
          name="description"
          content="Practice typing your own Hindi or English passage with a timer, gross and net WPM, detailed mistake analysis, and optional backspace control."
        />
        <link rel="canonical" href="https://typinghub.in/custom-typing-test" />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      {/* Test Runner */}
      <div className="create-test-runner-wrap">
        <TypingEngine
          config={{
            testName: 'Custom Typing Test',
            timeLimit: durationSeconds,
            passageCategory: 'Create Test',
            qualificationCriteria: { minWpm: 25, minAccuracy: 85 },
            customPassage: text,
            ...(hindiRun
              ? {
                  hindiMinWpm: 25,
                  defaultLanguage: 'hindi' as const,
                  hindiLayout: hindiKeyboard,
                }
              : {}),
          }}
          headerTitle={hindiRun ? 'AI Custom Typing Test · हिंदी' : 'AI Custom Typing Test'}
          hideDurationSelector={true}
          hidePassageSelector={true}
          backButton={
            <button
              type="button"
              className="btn btn-secondary custom-test-exit-btn"
              onClick={() => navigate('/create-test')}
              title="Return to Passage Generator"
            >
              <FontAwesomeIcon icon={faArrowLeft} style={{ marginRight: '6px' }} />
              Exit to Generator
            </button>
          }
        />
      </div>

      {/* Guide and Quick Links below the test */}
      <div className="create-test-page th-scope" style={{ minHeight: 'auto', paddingTop: '20px' }}>
        <div className="lt-container">
          <h1 className="custom-test-guide-title">Custom Typing Test Practice Guide</h1>
          {/* Quick Action Banner */}
          <div className="custom-test-action-strip">
            <div className="custom-test-action-strip-content">
              <h3 className="custom-test-action-strip-title">
                <FontAwesomeIcon icon={faRobot} className="th-icon-sparkle" />
                Want to practice a different topic or passage?
              </h3>
              <p className="custom-test-action-strip-desc">
                Use our AI Passage Generator to create exam-style passages on any topic in English or Hindi.
              </p>
            </div>
            <Link
              to="/create-test"
              className="custom-test-action-strip-btn"
            >
              <FontAwesomeIcon icon={faPenToSquare} />
              Open AI Passage Generator &amp; Custom Test Tool
            </Link>
          </div>

          {/* 1. Evaluation & Scoring Rules Section */}
          <section className="ct-section" aria-labelledby="ct-eval-heading" style={{ marginTop: '16px', marginBottom: '20px' }}>
            <SectionHead
              id="ct-eval-heading"
              icon={faScaleUnbalanced}
              title="Custom Practice Scoring Rules"
              sub="Understand this tool’s speed and mistake report, then use the appropriate exam mock for its own qualifying rules."
              badge="Evaluation"
            />
            <div className="th-grid ct-eval-grid">
              <div className="th-card ct-eval-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faTimesCircle} aria-hidden="true" /></div>
                <h3>Full Mistakes (1.0)</h3>
                <p>Every omitted word, substituted wrong word, or added extra word is counted as 1 full mistake, penalizing 1 whole word equivalent.</p>
              </div>
              <div className="th-card ct-eval-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faExclamationTriangle} aria-hidden="true" /></div>
                <h3>Half Mistakes (0.5)</h3>
                <p>Split, joined, or swapped word pairs and missing full stops or danda can receive half weight. A wrong spelling is not automatically a half mistake; inspect the detailed report.</p>
              </div>
              <div className="th-card ct-eval-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faCalculator} aria-hidden="true" /></div>
                <h3>Net Speed Formula</h3>
                <p>Net WPM = Gross WPM − (weighted mistakes ÷ elapsed minutes), floored at zero. Exam authorities may instead use their own accuracy, allowance, or correct-word rules.</p>
              </div>
              <div className="th-card ct-eval-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
                <h3>5-Keystroke Standard</h3>
                <p>This practice tool divides typed characters by five for gross WPM. Hindi output is Unicode; a visible syllable can contain several characters. Compare like-for-like sessions.</p>
              </div>
            </div>
          </section>

          {/* 2. Practice Optimization Cards */}
          <section className="ct-section" aria-labelledby="ct-tips-heading" style={{ marginBottom: '20px' }}>
            <SectionHead
              id="ct-tips-heading"
              icon={faLightbulb}
              title="How to Maximize Your Custom Practice"
              sub="Tailor your custom typing drills to overcome specific weak keys, tricky numbers, and specialized exam vocabularies."
              badge="Practice Tips"
            />
            <div className="th-grid ct-eval-grid">
              <div className="th-card ct-eval-card blue">
                <div className="th-icon blue"><FontAwesomeIcon icon={faSlidersH} aria-hidden="true" /></div>
                <h3>Strict Backspace Lock</h3>
                <p>Toggle the Backspace lock in the header to simulate strict exam conditions where backspacing is prohibited, training muscle memory.</p>
              </div>
              <div className="th-card ct-eval-card orange">
                <div className="th-icon orange"><FontAwesomeIcon icon={faShieldAlt} aria-hidden="true" /></div>
                <h3>Legal &amp; Govt Vocabularies</h3>
                <p>Use public judgments, gazettes, or administrative paragraphs to practise unfamiliar words. These are vocabulary drills, not predictions of the passage in your actual examination.</p>
              </div>
              <div className="th-card ct-eval-card green">
                <div className="th-icon green"><FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" /></div>
                <h3>Hindi Multi-Layout Switching</h3>
                <p>Choose Remington GAIL, Kruti Dev key mapping, or Inscript in the generator. Output stays Unicode Hindi. Phones use their own keyboard, so practise on a physical keyboard before a computer-based exam.</p>
              </div>
              <div className="th-card ct-eval-card purple">
                <div className="th-icon purple"><FontAwesomeIcon icon={faRobot} aria-hidden="true" /></div>
                <h3>AI Passage Variety</h3>
                <p>Choose a topic and difficulty in the generator, then read and check the text before starting. Alternate new passages with focused drills rather than memorising one paragraph.</p>
              </div>
            </div>
          </section>

          <section className="ct-section custom-practice-guide" aria-labelledby="custom-practice-guide-heading">
            <SectionHead id="custom-practice-guide-heading" icon={faKeyboard}
              title="A Practical Guide to Your Custom Typing Session"
              sub="Set up a useful drill, understand the result, and choose what to practise next."
              badge="Practice Guide" />
            <div className="th-card custom-practice-guide-body">
              <h3>Choose a passage that tests a specific skill</h3>
              <p>A custom passage is useful when a general typing test does not cover your weak area. If dates and figures slow you down, select a short administrative paragraph containing years, percentages, and amounts. If punctuation is the problem, use text containing commas, full stops, quotation marks, and brackets. For unfamiliar vocabulary, choose a public document on a topic you understand. Avoid filling the whole passage with unusually difficult words: the aim is to improve reading and typing together, not to turn every session into an unrealistic obstacle course.</p>
              <p>Open the passage generator, paste your text or generate a draft, and check it before starting. Repair broken words from scanned PDFs, extra line breaks, and accidental repeated text. The engine normalises spacing for comparison, but it cannot decide whether your source paragraph is factually correct. Make the passage long enough for your selected duration. A very short paragraph finished in seconds is a useful accuracy drill, but its speed is less representative of a sustained timed session.</p>
              <h3>Set the timer, language, and correction rule first</h3>
              <p>Select the duration in the generator before opening the runner. The timer here follows that choice, so you can concentrate on typing instead of changing settings halfway through. Choose the Hindi layout you intend to practise, then check a few keys in a separate warm-up. A keyboard layout controls which letters the keys produce; it is different from the font that displays those letters. Kruti Dev key mapping in this tool produces Unicode text and does not require installing a legacy font.</p>
              <p>Decide whether Backspace should be enabled for the drill. With correction enabled, focus on recovering from a mistake without losing your place. With correction disabled, keep going and use the report afterwards to locate the first error. Do not switch rules simply to improve the displayed score. If you are preparing for recruitment, use your current official notice to choose the appropriate conditions; different tests can use different languages, durations, and error allowances.</p>
              <h3>Read the report beyond the WPM number</h3>
              <p>Gross WPM describes how much text you entered over the measured time. Net WPM also accounts for weighted mistakes. For example, 1,000 typed characters over five minutes gives 40 gross WPM. Ten weighted mistakes over the same period deduct two WPM, giving 38 net WPM before any exam-specific interpretation. The tool calculates with the underlying values before rounding the displayed result, so subtracting two rounded figures yourself may occasionally differ by one WPM.</p>
              <p>Character accuracy and weighted word mistakes answer different questions. Several wrong letters in one word may count within one word mistake, while each incorrect character still affects accuracy. Look at the marked passage, omitted or extra words, spacing errors, and punctuation breakdown. If a skipped word causes your reading position to drift, identify where that drift began instead of treating every later red mark as a separate keyboard weakness. Finish the chosen window to obtain a comparable practice result.</p>
              <h3>Use a repeatable improvement routine</h3>
              <p>Begin with a comfortable warm-up, then take one timed attempt without checking speed every few seconds. After the report, write down the two most common error patterns, such as adjacent-key substitutions or missing spaces after commas. Spend a short drill on those patterns and repeat the passage once. Then try a new passage with similar difficulty. Improvement on the repeated text shows familiarity; improvement on the new text is stronger evidence that the skill is transferring.</p>
              <p>Keep your setup consistent when comparing sessions: keyboard, language layout, duration, and Backspace rule all matter. On mobile, practise reading and accuracy with the system keyboard, but do not compare predictive phone input directly with a desktop recruitment test. Use a physical keyboard for exam preparation. Stop for a short break when your hands become tired, and return to steady accuracy before trying to increase pace.</p>
              <h3>Keep custom practice separate from exam certification</h3>
              <p>This runner is an independent practice tool. Its 25 WPM and 85% accuracy target is not a qualifying rule for every government post, and a custom result does not issue a TypingHub certificate. Use the dedicated exam mocks below when you need their configured rules, and the certificate assessment for its own timed stages. An AI-generated paragraph is practice material, not an official paper, recruitment notice, or guarantee of what the examiner will ask.</p>
              <p>Use public or non-sensitive text when preparing passages. Do not paste passwords, candidate identity documents, private customer records, or confidential office correspondence into an AI generator. The runner can restore your last custom passage from this browser tab’s session storage after a refresh; use Exit to Generator when you want to prepare another text. Before sharing your device, clear sensitive material from the generator and browser session yourself.</p>
            </div>
          </section>

          {/* 3. FAQ Section */}
          <section className="faq-section-clean th-scope" style={{ marginTop: '12px' }}>
            <SectionHead
              id="custom-test-faq-heading"
              icon={faQuestionCircle}
              title="Frequently Asked Questions"
              sub="Key details about custom passages, exam formulas, and error evaluation."
              badge="FAQ"
            />
            <FaqList items={CUSTOM_TEST_FAQS} />
          </section>

          {/* 4. Related Official Exam Mocks */}
          <div
            className="th-card"
            style={{
              padding: '20px 24px',
              marginTop: '16px',
              background: '#ffffff',
              border: '1px solid #e3e9f2',
            }}
          >
            <h4 style={{ margin: '0 0 12px', fontSize: '14px', color: '#1e3a8a', fontWeight: 700 }}>
              Exam-Pattern Practice Tests:
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <Link to="/ssc-cgl-test" className="th-pill">
                SSC CGL DEST Mock
              </Link>
              <Link to="/ssc-chsl-test" className="th-pill">
                SSC CHSL 35 WPM
              </Link>
              <Link to="/rrb-ntpc-test" className="th-pill">
                RRB NTPC Railways
              </Link>
              <Link to="/mp-cpct-test" className="th-pill">
                MP CPCT Hindi & English
              </Link>
              <Link to="/typing-test" className="th-pill">
                Free Typing Test
              </Link>
              <Link to="/hindi-typing-test" className="th-pill">
                हिंदी टाइपिंग टेस्ट
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomTypingTest;

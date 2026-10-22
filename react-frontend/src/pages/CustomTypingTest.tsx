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
    a: 'Your typing speed is measured using official exam standards (5 key depressions per word for English and Unicode words for Hindi). Net speed deducts errors according to standard government calculation rules.',
  },
  {
    topic: 'Backspace',
    q: 'Can I disable backspace during custom practice?',
    a: 'Yes. You can toggle the Backspace lock in the test header to simulate strict exam conditions where mistake correction is restricted.',
  },
  {
    topic: 'Hindi Typing',
    q: 'Which Hindi keyboard layouts are supported?',
    a: 'TypingHub supports Remington GAIL (typewriter layout with Mangal font), Kruti Dev 010 key mapping, and Inscript layout without requiring any software installation.',
  },
  {
    topic: 'Word Count',
    q: 'What is the ideal word count for typing test practice?',
    a: 'For a 5-minute practice test, around 175 to 200 words is ideal (35 WPM target). For a 10 or 15-minute exam simulation, practice with 350 to 550 words.',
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

  return (
    <div className="custom-test-page-wrap">
      <Helmet>
        <title>AI Custom Typing Test Practice | TypingHub</title>
        <meta
          name="description"
          content="Practice typing on your own custom passage or AI-generated text. Exam-accurate net WPM, mistake calculation, and forensic analysis."
        />
        <link rel="canonical" href="https://typinghub.in/custom-typing-test" />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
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
              className="btn btn-secondary"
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
      <div className="create-test-page th-scope" style={{ minHeight: 'auto', paddingTop: '28px' }}>
        <div className="lt-container">
          {/* Quick Action Banner */}
          <div
            className="th-card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              padding: '18px 24px',
              background: 'linear-gradient(135deg, #f8fafc 0%, #eef2f7 100%)',
              border: '1px solid #cfdcf3',
            }}
          >
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '16px', color: '#0f172a' }}>
                <FontAwesomeIcon icon={faRobot} style={{ color: '#2563eb', marginRight: '8px' }} />
                Want to practice a different topic or passage?
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#4a5568' }}>
                Use our AI Passage Generator to create exam-style passages on any topic in English or Hindi.
              </p>
            </div>
            <Link
              to="/create-test"
              className="btn btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '13px',
                textDecoration: 'none',
              }}
            >
              <FontAwesomeIcon icon={faPenToSquare} />
              Open AI Generator
            </Link>
          </div>

          {/* FAQ Section */}
          <section className="faq-section-clean th-scope" style={{ marginTop: '16px' }}>
            <SectionHead
              id="custom-test-faq-heading"
              icon={faQuestionCircle}
              title="Frequently Asked Questions"
              sub="Key details about custom passages, exam formulas, and error evaluation."
              badge="FAQ"
            />
            <FaqList items={CUSTOM_TEST_FAQS} />
          </section>

          {/* Related Official Exam Mocks */}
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
              Official Exam Typing Tests:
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

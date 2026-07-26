import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine from '../components/common/TypingEngine';

const TypingEnginePractice: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const level = location.state?.level;

  if (!level) {
    return <div style={{ padding: 32 }}>No level data found.</div>;
  }

  const config = {
    testName: level.title,
    timeLimit: 300, // 5 min default
    passageCategory: 'Course',
    qualificationCriteria: { minWpm: 20, minAccuracy: 90 },
    customPassage: level.content,
  };

  // Back button to be rendered inside TypingEngine's control row
  const backButton = (
    <button
      onClick={() => navigate(-1)}
      style={{ marginLeft: 16, padding: '10px 24px', borderRadius: 8, background: '#eee', border: 'none', fontWeight: 600, fontSize: 16, cursor: 'pointer' }}
    >
      &larr; Back
    </button>
  );

  return (
    <div className="typing-engine-practice-page" style={{ minHeight: '100vh', background: '#f8fafc', padding: '0 0 40px 0', zoom: '0.9' }}>
      <Helmet>
        <title>{`Practice: ${level.title} — TypingHub`}</title>
        <meta name="description" content={`Practice keyboard typing level: ${level.title} on TypingHub typing practice engine.`} />
        <link rel="canonical" href="https://typinghub.in/typing-engine-practice" />
      </Helmet>
      
      <TypingEngine config={config} backButton={backButton} />
      
      {/* Guidelines & Information Section */}
      <div style={{ maxWidth: '1200px', margin: '30px auto 40px auto', padding: '0 20px', boxSizing: 'border-box', width: '100%' }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.98)',
          border: '1px solid rgba(203, 213, 225, 0.95)',
          borderRadius: '8px',
          padding: '20px clamp(14px, 2.8vw, 22px)',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
          boxSizing: 'border-box',
          width: '100%',
          textAlign: 'left'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b', marginBottom: '14px', borderBottom: '2px solid #1976d2', paddingBottom: '8px', marginTop: 0, textAlign: 'center' }}>
            Interactive Practice Engine &amp; Skill Development Guidelines
          </h2>
          <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#475569', marginBottom: '16px' }}>
            Welcome to the TypingHub Interactive Practice Engine. This module is tailored to guide you through touch typing levels, providing real-time feedback on errors, speed metrics, and caret positioning. Working systematically through these levels is the most effective way to transition from sight-typing to fluid touch typing.
          </p>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '20px 0 10px 0' }}>Core Practice Recommendations</h3>
          <ul style={{ paddingLeft: '20px', color: '#475569', lineHeight: '1.6', fontSize: '14px', margin: '0 0 16px 0' }}>
            <li style={{ marginBottom: '8px' }}>
              <strong>Maintain Rhythm:</strong> Focus on typing with a steady, uniform tempo. A common mistake is to speed up on easy key patterns and slow down on harder ones, which breaks your spatial awareness and leads to mistyped characters.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Posture and Ergonomics:</strong> Position your keyboard centrally in front of your body. Avoid resting your palms or wrists on the desk surface while active, as this limits finger reach and places stress on your tendons.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Continuous Feedback Loop:</strong> Use the highlighted statistics (WPM, Accuracy, mistakes) shown after the test to identify which letter keys or finger transitions are causing the most delays. Re-run levels where accuracy drops below 90%.
            </li>
          </ul>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '20px 0 10px 0' }}>Marking Guidelines</h3>
          <p style={{ fontSize: '14px', lineHeight: '1.6', color: '#475569', margin: 0 }}>
            Our algorithm marks correct key strikes in green and errors in red. You must complete the level before the time limit expires. Repetitive daily practice of 15–20 minutes is recommended to develop clean reflexes and clear advanced levels easily.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TypingEnginePractice;
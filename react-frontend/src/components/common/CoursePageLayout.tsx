import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine, { TypingEngineConfig } from './TypingEngine';
import ExamInfoContent from './ExamInfoContent';
import { useCourse } from '../../contexts/CourseContext';
import { ExamInfoData } from '../../types/examInfo';
import { readJSONArray } from '../../utils/safeStorage';

export interface CoursePageLayoutProps {
  courseId: string;
  testName: string;
  timeLimit: number; // in seconds
  passageCategory: string;
  qualificationCriteria?: {
    minWpm: number;
    minAccuracy: number;
  };
  examData: ExamInfoData;
  seoTitle?: string;
  seoDescription?: string;
  canonicalPath?: string;
  storageKey?: string;
  hideDurationSelector?: boolean;
  hidePassageSelector?: boolean;
}

export const CoursePageLayout: React.FC<CoursePageLayoutProps> = ({
  courseId,
  testName,
  timeLimit,
  passageCategory,
  qualificationCriteria = { minWpm: 35, minAccuracy: 90 },
  examData,
  seoTitle,
  seoDescription,
  canonicalPath,
  storageKey,
  hideDurationSelector = false,
  hidePassageSelector = false
}) => {
  const navigate = useNavigate();
  const { isCoursePurchased } = useCourse();

  const isPurchased = isCoursePurchased(courseId);

  const handleTestComplete = (results: any) => {
    const key = storageKey || `${courseId.replace(/-/g, '')}TestResults`;
    const testResults = readJSONArray<any>(key, []);
    const newResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...results
    };
    try {
      localStorage.setItem(key, JSON.stringify([...testResults, newResult]));
    } catch (e) {
      console.error('Failed to save test result:', e);
    }
  };

  const config: TypingEngineConfig = {
    testName,
    timeLimit,
    passageCategory,
    qualificationCriteria,
    onTestComplete: handleTestComplete
  };

  const finalTitle = seoTitle || `${testName} Course & Practice Tests — TypingHub`;
  const finalDescription = seoDescription || `Practice ${testName} with real exam interface, mock passages, speed analytics and comprehensive syllabus guidelines.`;
  const finalCanonical = canonicalPath ? `https://typinghub.in${canonicalPath}` : `https://typinghub.in/courses/${courseId}`;

  return (
    <div className="course-test-wrapper">
      <Helmet>
        <title>{finalTitle}</title>
        <meta name="description" content={finalDescription} />
        <link rel="canonical" href={finalCanonical} />
        <meta property="og:title" content={finalTitle} />
        <meta property="og:description" content={finalDescription} />
        <meta property="og:url" content={finalCanonical} />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Course",
          "name": testName,
          "description": finalDescription,
          "provider": { "@type": "Organization", "name": "TypingHub", "url": "https://typinghub.in" }
        })}</script>
      </Helmet>

      <div className="typing-test-container">
        {!isPurchased ? (
          <div className="course-locked-banner" style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            border: '1px solid #334155',
            borderRadius: '16px',
            padding: '36px 24px',
            textAlign: 'center',
            marginBottom: '32px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
          }}>
            <div style={{ fontSize: '44px', marginBottom: '14px' }}>🔒</div>
            <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
              {testName} is Locked
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '15px', maxWidth: '600px', margin: '0 auto 24px auto', lineHeight: '1.6' }}>
              Enroll in the official {testName} course to unlock all practice mock tests, authentic previous year passages, 30+ WPM speed diagnostics, and official evaluation simulations.
            </p>
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                onClick={() => navigate('/typing-course')}
                style={{
                  background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '15px',
                  padding: '12px 32px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(37,99,235,0.4)'
                }}
              >
                Enroll Now • ₹79 Only
              </button>
              <button 
                onClick={() => navigate('/typing-test')}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  color: '#e2e8f0',
                  fontWeight: 600,
                  fontSize: '15px',
                  padding: '12px 24px',
                  borderRadius: '10px',
                  border: '1px solid #475569',
                  cursor: 'pointer'
                }}
              >
                Try Free General Test
              </button>
            </div>
          </div>
        ) : (
          <TypingEngine 
            config={config}
            onTestComplete={handleTestComplete}
            hideDurationSelector={hideDurationSelector}
            hidePassageSelector={hidePassageSelector}
          />
        )}
        <ExamInfoContent data={examData} />
      </div>
    </div>
  );
};

export default CoursePageLayout;

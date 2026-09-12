import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TypingEngine, { TypingEngineConfig } from './TypingEngine';
import ExamInfoContent from './ExamInfoContent';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import UserAuthModal from '../Auth/UserAuthModal';
import { CourseCheckoutModal } from '../Checkout/CourseCheckoutModal';
import { ExamInfoData } from '../../types/examInfo';
import { readJSONArray } from '../../utils/safeStorage';
import { courseService } from '../../services/courseService';
import { formatAccessPeriod, toCheckoutCourse } from '../../utils/coursePlans';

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
  const { user } = useAuth();
  const { isCoursePurchased, isCourseExpired } = useCourse();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [catalogCourse, setCatalogCourse] = useState<any>(null);

  const isPurchased = isCoursePurchased(courseId);
  const isExpired = isCourseExpired(courseId);
  const validityMonths = Number(catalogCourse?.validityMonths || 6);
  const priceNumeric = Number(catalogCourse?.discountedPrice || 79);

  useEffect(() => {
    let cancelled = false;
    courseService.getAllCourses()
      .then((list) => {
        if (cancelled) return;
        const found = list.find((item) => item.courseId === courseId);
        if (found) setCatalogCourse(found);
      })
      .catch(() => {
        /* Checkout still opens with the catalog fallback below. */
      });
    return () => { cancelled = true; };
  }, [courseId]);

  // If user just logged in and intended this course, open checkout immediately
  useEffect(() => {
    if (user && sessionStorage.getItem('intendedCourseId') === courseId && !isPurchased) {
      sessionStorage.removeItem('intendedCourseId');
      setIsCheckoutModalOpen(true);
    }
  }, [user, courseId, isPurchased]);

  const courseCheckoutData = toCheckoutCourse({
    ...(catalogCourse || {}),
    id: courseId,
    title: catalogCourse?.title || testName,
    description: catalogCourse?.description || `Official ${testName} course with 100+ authentic exam passages and speed analytics.`,
    discountedPrice: priceNumeric,
    originalPrice: catalogCourse?.originalPrice || 249,
    validityMonths,
    category: catalogCourse?.category || 'Govt',
    features: catalogCourse?.features?.length
      ? catalogCourse.features
      : [
          '100+ Authentic Previous Year Passages',
          'Real Exam Timer (10 Min) & Evaluation Rules',
          'Speed Analytics & Net WPM Calculation',
          `All Mock Tests for ${formatAccessPeriod(validityMonths)}`
        ]
  });

  const handleEnrollClick = () => {
    if (!user) {
      sessionStorage.setItem('intendedCourseId', courseId);
      setIsAuthModalOpen(true);
      return;
    }
    setIsCheckoutModalOpen(true);
  };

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
    <div id={`course-${courseId}-page`} className="course-test-wrapper">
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
            position: 'relative',
            background: 'radial-gradient(900px 240px at 50% -10%, rgba(37, 99, 235, 0.12) 0%, rgba(37, 99, 235, 0) 70%), linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
            border: '1px solid #cfdcf3',
            borderTop: 'none',
            borderRadius: '16px',
            padding: '40px 28px 36px 28px',
            textAlign: 'center',
            marginBottom: '32px',
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04), 0 16px 32px -20px rgba(15, 23, 42, 0.25)',
            overflow: 'hidden'
          }}>
            {/* Top brand accent bar matching Home page */}
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'linear-gradient(90deg, #1e3a8a 0%, #2563eb 35%, #60a5fa 55%, #2563eb 75%, #1e3a8a 100%)'
            }} />

            {/* Top Pill Badge with Live Indicator Dot */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              marginBottom: '14px',
              padding: '4px 14px',
              fontSize: '11.5px',
              fontWeight: 700,
              letterSpacing: '0.4px',
              textTransform: 'uppercase',
              color: '#1e3a8a',
              background: 'linear-gradient(135deg, rgba(239, 246, 255, 0.95) 0%, rgba(240, 253, 244, 0.85) 100%)',
              border: '1px solid #bfdbfe',
              borderRadius: '999px',
              boxShadow: '0 2px 6px -1px rgba(37, 99, 235, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
            }}>
              <span style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: '#16a34a',
                boxShadow: '0 0 6px #22c55e'
              }} />
              <span>OFFICIAL EXAM SIMULATION • VERIFIED CURRICULUM</span>
            </div>

            {/* Main Course Heading */}
            <h2 style={{
              fontFamily: "'Montserrat', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
              fontSize: 'clamp(23px, 3.2vw, 32px)',
              fontWeight: 800,
              lineHeight: 1.25,
              color: '#0f172a',
              letterSpacing: '-0.5px',
              margin: '0 0 10px 0'
            }}>
              {testName}{' '}
              <span style={{
                background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #1d4ed8 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Online Course
              </span>
            </h2>

            {/* Subtitle Description */}
            <p style={{
              fontSize: '15px',
              lineHeight: 1.6,
              color: '#475569',
              maxWidth: '680px',
              margin: '0 auto 20px auto'
            }}>
              Enroll in the official {testName} course to unlock all practice mock tests, authentic previous year passages, 30+ WPM speed diagnostics, and official evaluation simulations.
            </p>

            {/* Trust Chips Row matching Home Page */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '28px'
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#1e3a8a',
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '999px'
              }}>
                <span>🏆 100+ Exam Passages</span>
              </div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#1e3a8a',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '999px'
              }}>
                <span>⏱️ 10-Min Live Timer</span>
              </div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#1e3a8a',
                background: '#fef3c7',
                border: '1px solid #fde68a',
                borderRadius: '999px'
              }}>
                <span>🎯 Real Error Deductions</span>
              </div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#1e3a8a',
                background: '#faf5ff',
                border: '1px solid #e9d5ff',
                borderRadius: '999px'
              }}>
                <span>📜 Qualifying Standards</span>
              </div>
            </div>

            {/* CTA Buttons styled with Home page button system */}
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
              <button 
                onClick={handleEnrollClick}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  height: '46px',
                  padding: '0 32px',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#ffffff',
                  background: 'linear-gradient(180deg, #2a4ba8 0%, #1e3a8a 100%)',
                  border: '1px solid #1a327a',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(15, 23, 42, 0.16), 0 10px 22px -8px rgba(30, 58, 138, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.background = 'linear-gradient(180deg, #2f5fd0 0%, #1d4ed8 100%)';
                  e.currentTarget.style.borderColor = '#1d4ed8';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(15, 23, 42, 0.18), 0 16px 28px -8px rgba(29, 78, 216, 0.85)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.background = 'linear-gradient(180deg, #2a4ba8 0%, #1e3a8a 100%)';
                  e.currentTarget.style.borderColor = '#1a327a';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(15, 23, 42, 0.16), 0 10px 22px -8px rgba(30, 58, 138, 0.75)';
                }}
              >
                <span>{isExpired ? `🔄 Renew • ₹${priceNumeric}` : `⚡ Enroll Now • ₹${priceNumeric}`}</span>
              </button>
              
              <button 
                onClick={() => navigate('/typing-test')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  height: '46px',
                  padding: '0 26px',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#1e3a8a',
                  background: 'linear-gradient(180deg, #ffffff 0%, #f6f9ff 100%)',
                  border: '1px solid #93a3b8',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06), inset 0 1px 0 #ffffff',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.borderColor = '#5b86d6';
                  e.currentTarget.style.color = '#1d4ed8';
                  e.currentTarget.style.background = 'linear-gradient(180deg, #f4f8ff 0%, #e8f0ff 100%)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = '#93a3b8';
                  e.currentTarget.style.color = '#1e3a8a';
                  e.currentTarget.style.background = 'linear-gradient(180deg, #ffffff 0%, #f6f9ff 100%)';
                }}
              >
                <span>Try Free General Test</span>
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

      <UserAuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        modalType="login"
        redirectOnSuccess={false}
      />

      <CourseCheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        course={courseCheckoutData}
        onSuccess={() => {
          setIsCheckoutModalOpen(false);
        }}
      />
    </div>
  );
};

export default CoursePageLayout;

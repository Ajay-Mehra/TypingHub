import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import '../../styles/th-system.css';
import './CoursePageLayout.css';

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
  const [catalogLoading, setCatalogLoading] = useState(true);

  const isPurchased = isCoursePurchased(courseId);
  const isExpired = isCourseExpired(courseId);
  const validityMonths = Number(catalogCourse?.validityMonths || 6);
  const priceNumeric = Number(catalogCourse?.discountedPrice ?? 0);
  const timerMinutes = Math.max(1, Math.round(timeLimit / 60));

  useEffect(() => {
    let cancelled = false;
    setCatalogCourse(null);
    setCatalogLoading(true);
    setIsCheckoutModalOpen(false);
    courseService.getAllCourses()
      .then((list) => {
        if (cancelled) return;
        const found = list.find((item) => item.courseId === courseId);
        if (found) setCatalogCourse(found);
      })
      .catch(() => {
        /* Do not advertise a fallback price when the catalog is unavailable. */
      })
      .finally(() => { if (!cancelled) setCatalogLoading(false); });
    return () => { cancelled = true; };
  }, [courseId]);

  // If user just logged in and intended this course, open checkout immediately
  useEffect(() => {
    if (user && catalogCourse && sessionStorage.getItem('intendedCourseId') === courseId && !isPurchased) {
      sessionStorage.removeItem('intendedCourseId');
      setIsCheckoutModalOpen(true);
    }
  }, [user, courseId, isPurchased, catalogCourse]);

  const courseCheckoutData = toCheckoutCourse({
    ...(catalogCourse || {}),
    id: courseId,
    title: catalogCourse?.title || testName,
    description: catalogCourse?.description || `${testName} typing practice with timed passages and speed analytics.`,
    discountedPrice: priceNumeric,
    originalPrice: catalogCourse?.originalPrice || 249,
    validityMonths,
    category: catalogCourse?.category || 'Govt',
    features: catalogCourse?.features?.length
      ? catalogCourse.features
      : [
          'Typing Practice Passages',
          `Timed Practice (${timerMinutes} Min) & Result Analysis`,
          'Speed Analytics & Net WPM Calculation',
          `All Mock Tests for ${formatAccessPeriod(validityMonths)}`
        ]
  });

  const handleEnrollClick = () => {
    if (!catalogCourse) return;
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
  const finalDescription = seoDescription || `Practice ${testName} with timed practice passages, speed analytics and preparation guidance.`;
  const finalCanonical = canonicalPath ? `https://typinghub.in${canonicalPath}` : `https://typinghub.in/courses/${courseId}`;

  return (
    <div
      id={`course-${courseId}-page`}
      className={`course-test-wrapper${isPurchased ? '' : ' is-locked'}`}
    >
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

      {!isPurchased ? (
        <div className="th-scope course-enroll-scope">
          <section className="course-enroll-panel" aria-label={`${examData.examName || testName} enrollment`}>
            <p className="course-enroll-lead">
              Enroll in the TypingHub {testName} course to unlock practice mock tests, typing passages, and speed and accuracy reports. This independent preparation course does not replace the recruiting authority's skill test.
            </p>
            <div className="course-enroll-chips">
              <span className="th-pill green">Practice Passages</span>
              <span className="th-pill blue">{timerMinutes}-Min Timer</span>
              <span className="th-pill orange">Error Analysis</span>
              <span className="th-pill purple">Practice Targets</span>
            </div>
            <div className="course-enroll-actions">
              <button type="button" className="th-btn th-btn--primary" onClick={handleEnrollClick} disabled={!catalogCourse}>
                {catalogLoading ? 'Loading course price…' : !catalogCourse ? 'Course currently unavailable' : isExpired ? `Renew • ₹${priceNumeric}` : `Enroll Now • ₹${priceNumeric}`}
              </button>
              <button type="button" className="th-btn th-btn--secondary" onClick={() => navigate('/typing-test')}>
                Try Free General Test
              </button>
            </div>
          </section>
        </div>
      ) : (
        <TypingEngine
          config={config}
          onTestComplete={handleTestComplete}
          hideDurationSelector={hideDurationSelector}
          hidePassageSelector={hidePassageSelector}
        />
      )}
      {(courseId === 'ssc-cgl' || courseId === 'ssc-chsl') && (
        <div className="th-scope course-enroll-scope">
          <section className="course-enroll-panel" aria-label="Course practice plan">
            <h2>{courseId === 'ssc-cgl' ? 'Build consistency across full DEST sessions' : 'Organise your CHSL typing preparation'}</h2>
            <p>{courseId === 'ssc-cgl'
              ? 'Use the course for repeated 15-minute practice with fresh passages. First record whether you finish the passage, then compare net speed and accuracy across three attempts. A fast short burst does not measure the same skill as completing a full DEST session.'
              : 'Choose your target post before starting. This course provides timed typing practice; LDC/JSA and DEO requirements differ. Keep the same language and timer when comparing results, and check the official post-specific pattern before planning your sessions.'}</p>
            <ol>
              <li>Complete a fresh timed passage and identify the mistakes that recur.</li>
              <li>Use a short custom drill for those words, punctuation marks or key combinations.</li>
              <li>Return to a new full passage and compare completion and accuracy before increasing your pace.</li>
            </ol>
            <p>The course provides practice access, not an official SSC assessment or a guarantee of qualification. Enrolment details come from the current catalogue; an unavailable price means checkout is unavailable until that information loads.</p>
            <p><Link to={`/${courseId}-test`}>Try the free {courseId === 'ssc-cgl' ? 'CGL DEST' : 'CHSL'} test first</Link>{' · '}<Link to="/refund-policy">Read the refund policy</Link></p>
          </section>
        </div>
      )}
      <ExamInfoContent data={examData} />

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

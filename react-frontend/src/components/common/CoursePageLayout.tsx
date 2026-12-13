import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
import { ALL_ACCESS_COURSE_ID, formatAccessPeriod, formatLongDate, toCheckoutCourse } from '../../utils/coursePlans';
import { freeTestForCourse } from '../../utils/examCourseMap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGraduationCap, faFileLines, faStopwatch, faChartBar, faBullseye,
  faCalendarCheck, faScaleBalanced, faInfoCircle, faListCheck, faUserCheck, faUser
} from '@fortawesome/free-solid-svg-icons';
import SectionHead from './SectionHead';
import VerifiedSelections from './VerifiedSelections';
import { getSelectionsForExam } from '../../data/verifiedSelections';
import { coursePassageSummary } from '../../utils/coursePassages';
import { trackEvent } from '../../utils/analytics';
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
  /** Exam rule turns Backspace off (see TypingEngineConfig). */
  disableBackspace?: boolean;
  lockBackspaceSetting?: boolean;
  correctionMode?: TypingEngineConfig['correctionMode'];
  disableDelete?: boolean;
  disableEnter?: boolean;
  /** The exam also has a Hindi typing test (see TypingEngineConfig). */
  hindiMinWpm?: number;
  hindiMinAccuracy?: TypingEngineConfig['hindiMinAccuracy'];
  hindiLayout?: 'remington' | 'krutidev' | 'inscript';
  defaultLanguage?: 'english' | 'hindi';
  evaluation?: TypingEngineConfig['evaluation'];
  practiceTargets?: TypingEngineConfig['practiceTargets'];
  practiceTargetLabel?: string;
  practiceLanguages?: TypingEngineConfig['practiceLanguages'];
  referenceWordLimit?: TypingEngineConfig['referenceWordLimit'];
  strictPassageCategory?: boolean;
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
  hidePassageSelector = false,
  disableBackspace,
  lockBackspaceSetting,
  correctionMode,
  disableDelete,
  disableEnter,
  hindiMinWpm,
  hindiMinAccuracy,
  hindiLayout,
  defaultLanguage,
  evaluation,
  practiceTargets,
  practiceTargetLabel,
  practiceLanguages,
  referenceWordLimit,
  strictPassageCategory
}) => {
  const { user } = useAuth();
  const { isCoursePurchased, isCourseExpired, getCourseAccess, purchasesLoaded } = useCourse();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  // Which product the checkout sells: this course, or the All Courses Access
  // pass when the pass is what opened (or used to open) this course.
  const [checkoutTarget, setCheckoutTarget] = useState<'course' | 'pass'>('course');
  const [catalogCourse, setCatalogCourse] = useState<any>(null);
  const [passCatalog, setPassCatalog] = useState<any>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const isPurchased = isCoursePurchased(courseId);
  const isExpired = isCourseExpired(courseId);
  const isSuperAdmin = user?.role === 'super_admin';
  // A signed-in visitor waits for their purchases: the sales hero and the
  // locked test must not flash at a buyer.
  const awaitingPurchases = !!user && !purchasesLoaded && !isSuperAdmin;
  const access = getCourseAccess(courseId);
  const viaPass = access.source === 'pass';
  // Entitlement close to its end: offer an early extension. The backend adds
  // the new period after the current end date, so no days are lost. When the
  // pass opens this course, the pass is what gets renewed.
  const ownExpiry = access.status === 'live' && access.expiryDate ? new Date(access.expiryDate) : null;
  const daysLeft = ownExpiry ? Math.ceil((ownExpiry.getTime() - Date.now()) / 86400000) : null;
  const showExtend = isPurchased && !isSuperAdmin && daysLeft !== null && daysLeft >= 0 && daysLeft <= 15
    && (!viaPass || !!passCatalog);
  const validityMonths = Number(catalogCourse?.validityMonths || 6);
  const passPrice = Number(passCatalog?.discountedPrice ?? 0);
  const passMonths = Number(passCatalog?.validityMonths || 12);
  const priceNumeric = Number(catalogCourse?.discountedPrice ?? 0);
  const timerMinutes = Math.max(1, Math.round(timeLimit / 60));
  const freeTestPath = freeTestForCourse(courseId);
  // "Valid until" is shown only in a real browser: the prerendered snapshot
  // would otherwise freeze the build date into the crawler HTML.
  const [accessUntil, setAccessUntil] = useState('');
  useEffect(() => {
    if (!catalogCourse || (typeof navigator !== 'undefined' && navigator.webdriver)) return;
    const end = new Date();
    end.setMonth(end.getMonth() + validityMonths);
    setAccessUntil(end.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }));
  }, [catalogCourse, validityMonths]);

  useEffect(() => {
    let cancelled = false;
    setCatalogCourse(null);
    setPassCatalog(null);
    setCatalogLoading(true);
    setIsCheckoutModalOpen(false);
    courseService.getAllCourses()
      .then((list) => {
        if (cancelled) return;
        const found = list.find((item) => item.courseId === courseId);
        if (found) setCatalogCourse(found);
        const pass = list.find((item) => item.courseId === ALL_ACCESS_COURSE_ID);
        if (pass) setPassCatalog(pass);
      })
      .catch(() => {
        /* Do not advertise a fallback price when the catalog is unavailable. */
      })
      .finally(() => { if (!cancelled) setCatalogLoading(false); });
    return () => { cancelled = true; };
  }, [courseId]);

  // view_item once the live catalog price is known (never a fallback price).
  useEffect(() => {
    if (!catalogCourse) return;
    const price = Number(catalogCourse.discountedPrice ?? 0);
    trackEvent('view_item', {
      currency: 'INR',
      value: price,
      items: [{
        item_id: courseId,
        item_name: String(catalogCourse.title || testName),
        item_category: catalogCourse.category ? String(catalogCourse.category) : undefined,
        price,
        quantity: 1
      }]
    });
    // One view per loaded course.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalogCourse]);

  // If the user just signed in and intended this course, open checkout once
  // their purchases have loaded, so an owner is never offered the course again.
  useEffect(() => {
    if (!user || !purchasesLoaded || !catalogCourse) return;
    if (sessionStorage.getItem('intendedCourseId') !== courseId) return;
    sessionStorage.removeItem('intendedCourseId');
    if (!isPurchased) {
      setCheckoutTarget(isExpired && viaPass && passCatalog ? 'pass' : 'course');
      setIsCheckoutModalOpen(true);
    }
  }, [user, courseId, isPurchased, isExpired, viaPass, purchasesLoaded, catalogCourse, passCatalog]);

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

  const passCheckoutData = passCatalog ? toCheckoutCourse({ ...passCatalog, id: ALL_ACCESS_COURSE_ID }) : null;
  // An expired pass is renewed as the pass, not sold as this single course.
  const renewPass = isExpired && viaPass && !!passCatalog;

  const handleEnrollClick = () => {
    if (!catalogCourse) return;
    if (!user) {
      sessionStorage.setItem('intendedCourseId', courseId);
      setIsAuthModalOpen(true);
      return;
    }
    setCheckoutTarget(renewPass ? 'pass' : 'course');
    setIsCheckoutModalOpen(true);
  };

  const handleExtendClick = () => {
    if (viaPass) {
      if (!passCatalog) return;
      setCheckoutTarget('pass');
    } else {
      if (!catalogCourse) return;
      setCheckoutTarget('course');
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
    disableBackspace,
    lockBackspaceSetting,
    correctionMode,
    disableDelete,
    disableEnter,
    hindiMinWpm,
    hindiMinAccuracy,
    hindiLayout,
    defaultLanguage,
    evaluation,
    practiceTargets,
    practiceTargetLabel,
    practiceLanguages,
    referenceWordLimit,
    strictPassageCategory,
    showPassageLibrary: true,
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

      {awaitingPurchases ? (
        <div className="th-scope course-enroll-scope">
          <section className="course-enroll-panel course-access-loading" role="status" aria-live="polite">
            Loading your course…
          </section>
        </div>
      ) : !isPurchased ? (
        <div className="th-scope course-enroll-scope">
          <section className="course-enroll-panel course-enroll-hero" aria-label={`${examData.examName || testName} enrollment`}>
            {/* Same layout as the About / Support / Partners heroes: content on the
                left, the TypingHub logo on the right (desktop only). */}
            <div className="course-hero-main">
              <div className="course-hero-left">
                <SectionHead
                  id={`course-enroll-${courseId}`}
                  icon={faGraduationCap}
                  title={`${testName} Course`}
                  sub={`Enroll in the TypingHub ${testName} course to unlock practice mock tests, typing passages, and speed and accuracy reports. This independent preparation course does not replace the recruiting authority's skill test.`}
                />
                {/* Badge and chips share one horizontal line. */}
                <div className="course-enroll-chip-row">
                  <span className="course-enroll-badge">Premium practice</span>
                  <ul className="course-enroll-chips" aria-label="Included in the course">
                    <li><FontAwesomeIcon icon={faFileLines} aria-hidden="true" />Practice Passages</li>
                    <li><FontAwesomeIcon icon={faStopwatch} aria-hidden="true" />{timerMinutes}-Min Timer</li>
                    <li><FontAwesomeIcon icon={faChartBar} aria-hidden="true" />Error Analysis</li>
                    <li><FontAwesomeIcon icon={faBullseye} aria-hidden="true" />Practice Targets</li>
                  </ul>
                </div>
                <div className="course-enroll-actions">
                  <button type="button" className="th-btn th-btn--primary" onClick={handleEnrollClick} disabled={!catalogCourse}>
                    {catalogLoading
                      ? 'Loading course price…'
                      : !catalogCourse
                        ? 'Course currently unavailable'
                        : renewPass
                          ? `Renew All Courses Access • ₹${passPrice}`
                          : isExpired ? `Renew • ₹${priceNumeric}` : `Enroll Now • ₹${priceNumeric}`}
                  </button>
                  {/* A real link, not a navigate() button: crawlers follow it, so each
                      course page links to its own free test page. */}
                  <Link to={freeTestPath || '/typing-test'} data-google-vignette="false" className="th-btn th-btn--secondary">
                    {freeTestPath ? 'Try the Free Test First' : 'Try Free General Test'}
                  </Link>
                </div>
                {!user && (
                  <div className="course-enrolled-unlock-box">
                    <div className="ceu-icon-wrap" aria-hidden="true">
                      <FontAwesomeIcon icon={faUserCheck} />
                    </div>
                    <div className="ceu-text-wrap">
                      <strong className="ceu-eyebrow">Already Purchased This Course?</strong>
                      <p className="ceu-subnote">Access is linked to your Google / Email account. Sign in to start practicing immediately.</p>
                      <button
                        type="button"
                        className="ceu-signin-btn"
                        onClick={() => {
                          sessionStorage.setItem('intendedCourseId', courseId);
                          setIsAuthModalOpen(true);
                        }}
                      >
                        <FontAwesomeIcon icon={faUser} style={{ marginRight: 6 }} />
                        Sign in to unlock all practice mocks &rarr;
                      </button>
                    </div>
                  </div>
                )}
                {catalogCourse && renewPass && access.expiryDate && (
                  <p className="course-enroll-validity">
                    <FontAwesomeIcon icon={faCalendarCheck} aria-hidden="true" />
                    {`Your All Courses Access ended on ${formatLongDate(access.expiryDate)}. Renewing it opens every course again for ${formatAccessPeriod(passMonths)}.`}
                  </p>
                )}
                {catalogCourse && !renewPass && (
                  <p className="course-enroll-validity">
                    <FontAwesomeIcon icon={faCalendarCheck} aria-hidden="true" />
                    {accessUntil
                      ? `Access for ${formatAccessPeriod(validityMonths)}: enroll today and it stays open until ${accessUntil}.`
                      : `Access for ${formatAccessPeriod(validityMonths)} from the day you enroll.`}
                  </p>
                )}
              </div>
              <div className="course-hero-logo-pane" aria-hidden="true">
                <img src="/images/Main_LOGO.webp" alt="" className="course-hero-logo" width={145} height={145} decoding="async" />
              </div>
            </div>
          </section>

          <section className="course-enroll-panel course-compare" aria-labelledby={`course-compare-${courseId}`}>
            <SectionHead
              id={`course-compare-${courseId}`}
              icon={faScaleBalanced}
              title={`Free practice or the ${testName} course?`}
              badge="Compare"
            />
            <div className="course-compare-wrap">
              <table className="course-compare-table">
                <thead>
                  <tr>
                    <th scope="col">What you get</th>
                    <th scope="col">Free practice</th>
                    <th scope="col">Course</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Passages</th>
                    <td>Free practice passages</td>
                    <td><strong>{coursePassageSummary(courseId)}</strong> for this exam</td>
                  </tr>
                  <tr>
                    <th scope="row">Timer and settings</th>
                    <td>{`${timerMinutes}-minute exam-style timer`}</td>
                    <td>The same timer on every premium passage</td>
                  </tr>
                  <tr>
                    <th scope="row">Speed and error report</th>
                    <td>After every attempt</td>
                    <td>After every attempt</td>
                  </tr>
                  <tr>
                    <th scope="row">Access</th>
                    <td>Free</td>
                    <td>{catalogCourse ? `${formatAccessPeriod(validityMonths)} for ₹${priceNumeric}` : 'Shown when the price loads'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="course-compare-note">
              <FontAwesomeIcon icon={faInfoCircle} aria-hidden="true" />
              <p>
                Start with the free test to see your level. Take the course when you want fresh text every day, so your speed is measured on passages you have not seen before.
                {' '}<Link to="/refund-policy">Refund policy</Link>
              </p>
            </div>
          </section>
        </div>
      ) : (
        <>
        {showExtend && ownExpiry ? (
          <div className="th-scope course-enroll-scope">
            <section className="course-enroll-panel course-extend" aria-label="Extend course access">
              <p className="course-extend-text">
                {viaPass
                  ? `Your All Courses Access ends on ${formatLongDate(ownExpiry)} (${daysLeft === 0 ? 'today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}). Renew the pass now: the new ${formatAccessPeriod(passMonths)} start after its current end date.`
                  : `Your access ends on ${formatLongDate(ownExpiry)} (${daysLeft === 0 ? 'today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}). Extend now: the new ${formatAccessPeriod(validityMonths)} start after your current end date.`}
              </p>
              <button type="button" className="th-btn th-btn--primary" onClick={handleExtendClick} disabled={viaPass ? !passCatalog : !catalogCourse}>
                {viaPass
                  ? `Renew All Courses Access • ₹${passPrice}`
                  : catalogCourse ? `Extend access • ₹${priceNumeric}` : 'Loading price…'}
              </button>
            </section>
          </div>
        ) : isSuperAdmin ? (
          // Students see no "Access until" line above the test: the validity is
          // already on their course card (owner, 16 Oct 2026).
          <div className="th-scope course-enroll-scope">
            <p className="course-access-line" role="note">
              <FontAwesomeIcon icon={faCalendarCheck} aria-hidden="true" />
              Admin preview: progress and certificates are saved only for student accounts.
            </p>
          </div>
        ) : null}
        <TypingEngine
          hideBelowTestAd={true}
          config={config}
          onTestComplete={handleTestComplete}
          hideDurationSelector={hideDurationSelector}
          hidePassageSelector={hidePassageSelector}
        />
        </>
      )}
      {(courseId === 'ssc-cgl' || courseId === 'ssc-chsl') && (
        <div className="th-scope course-enroll-scope">
          <section className="course-enroll-panel course-plan" aria-label="Course practice plan">
            <SectionHead
              id={`course-plan-${courseId}`}
              icon={faListCheck}
              title={courseId === 'ssc-cgl' ? 'Build consistency across full DEST sessions' : 'Organise your CHSL typing preparation'}
              badge="3 Steps"
            />
            <p>{courseId === 'ssc-cgl'
              ? 'Use the course for repeated 15-minute practice with fresh passages. First record whether you finish the passage, then compare net speed and accuracy across three attempts. A fast short burst does not measure the same skill as completing a full DEST session.'
              : 'Choose your target post before starting. This course provides timed typing practice; LDC/JSA and DEO requirements differ. Keep the same language and timer when comparing results, and check the official post-specific pattern before planning your sessions.'}</p>
            <ol className="course-plan-steps">
              <li>Complete a fresh timed passage and identify the mistakes that recur.</li>
              <li>Use a short custom drill for those words, punctuation marks or key combinations.</li>
              <li>Return to a new full passage and compare completion and accuracy before increasing your pace.</li>
            </ol>
            <p>The course provides practice access, not an official SSC assessment or a guarantee of qualification. Enrollment details come from the current catalogue; an unavailable price means checkout is unavailable until that information loads.</p>
            <p><Link to={`/${courseId}-test`} data-google-vignette="false">Try the free {courseId === 'ssc-cgl' ? 'CGL DEST' : 'CHSL'} test first</Link>{' · '}<Link to="/refund-policy">Read the refund policy</Link></p>
          </section>
        </div>
      )}
      {getSelectionsForExam(courseId).length > 0 && (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px' }}>
          <VerifiedSelections
            id={`course-${courseId}-candidate-achievements`}
            examFilter={courseId}
            title={`${testName.replace('Mock Test', '').trim()} Achievers`}
          />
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
        course={checkoutTarget === 'pass' && passCheckoutData ? passCheckoutData : courseCheckoutData}
        onSuccess={() => {
          setIsCheckoutModalOpen(false);
        }}
      />
    </div>
  );
};

export default CoursePageLayout;

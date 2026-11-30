import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalculator, faGaugeHigh, faKeyboard, faScaleBalanced,
  faCalendarWeek, faBullseye, faStopwatch, faFlagCheckered,
  faPlay, faStar
} from '@fortawesome/free-solid-svg-icons';
import SectionHead from './SectionHead';
import { useCourse } from '../../contexts/CourseContext';
import { courseService } from '../../services/courseService';
import { coursePassageSummary, coursePassageTotal } from '../../utils/coursePassages';
import '../../styles/th-system.css';

/**
 * Guide sections every exam page shares: how the score is worked out, a
 * four-week plan and how to use the mock.
 */
interface ExamGuideCommonProps {
  examName: string;
  coursePath?: string;
  courseId?: string;
}

const ExamGuideCommon: React.FC<ExamGuideCommonProps> = ({ examName, coursePath, courseId }) => {
  const { isCoursePurchased } = useCourse();
  const isPurchased = courseId ? isCoursePurchased(courseId) : false;
  const [price, setPrice] = useState(79);
  const [origPrice, setOrigPrice] = useState(249);
  const [validity, setValidity] = useState(6);

  useEffect(() => {
    if (!courseId) return;
    courseService
      .getAllCourses()
      .then((list) => {
        const found = list.find((c) => c.courseId === courseId);
        if (found) {
          if (found.discountedPrice) setPrice(found.discountedPrice);
          if (found.originalPrice) setOrigPrice(found.originalPrice);
          if (found.validityMonths) setValidity(found.validityMonths);
        }
      })
      .catch(() => {});
  }, [courseId]);

  const passageCount = courseId ? coursePassageTotal(courseId) : null;
  const passageDesc = courseId ? coursePassageSummary(courseId) : null;

  return (
    <>
      <div className="info-subsection th-scope">
        <SectionHead
          id="exam-guide-scoring"
          icon={faCalculator}
          title="Understanding Your Typing Practice Report"
          sub="The arithmetic behind Gross WPM, Net WPM and key depressions. Your notice decides which of these it uses."
          badge="4 Measures"
        />
        <div className="th-grid exam-guide-grid">
          <div className="th-card th-feature-card blue">
            <div className="th-icon blue"><FontAwesomeIcon icon={faGaugeHigh} aria-hidden="true" /></div>
            <h3>Gross WPM</h3>
            <p>Gross WPM = (total keystrokes ÷ 5) ÷ minutes. Letters, spaces and punctuation all count, and five keystrokes make one standard word.</p>
          </div>
          <div className="th-card th-feature-card green">
            <div className="th-icon green"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
            <h3>Net WPM</h3>
            <p>Net WPM subtracts a penalty for uncorrected errors from Gross WPM. Two candidates with the same raw speed can end up several WPM apart.</p>
          </div>
          <div className="th-card th-feature-card orange">
            <div className="th-icon orange"><FontAwesomeIcon icon={faKeyboard} aria-hidden="true" /></div>
            <h3>Key depressions (KDPH)</h3>
            <p>Some notices state speed as key depressions. 35 WPM equals 10,500 key depressions an hour (35 × 5 × 60), and 30 WPM equals 9,000.</p>
          </div>
          <div className="th-card th-feature-card purple">
            <div className="th-icon purple"><FontAwesomeIcon icon={faScaleBalanced} aria-hidden="true" /></div>
            <h3>Full and half mistakes</h3>
            <p>TypingHub groups errors to help you review an attempt. Full and half weights in this report are practice feedback; use your recruitment's evaluation instructions for official penalties.</p>
          </div>
        </div>
      </div>

      <div className="info-subsection th-scope">
        <SectionHead
          id="exam-guide-plan"
          icon={faCalendarWeek}
          title={`4-Week Practice Plan for ${examName}`}
          sub="An adaptable practice routine, not a qualification guarantee. Repeat a stage until your accuracy is steady."
          badge="4 Weeks"
        />
        <div className="th-grid exam-guide-grid">
          <div className="th-card th-feature-card blue">
            <div className="th-icon blue"><FontAwesomeIcon icon={faBullseye} aria-hidden="true" /></div>
            <h3>Week 1: Accuracy base</h3>
            <p>Touch-typing drills without looking at the keys. Hold 95% accuracy or better and ignore speed for now.</p>
          </div>
          <div className="th-card th-feature-card green">
            <div className="th-icon green"><FontAwesomeIcon icon={faGaugeHigh} aria-hidden="true" /></div>
            <h3>Week 2: Build speed</h3>
            <p>Two timed five-minute runs a day. Raise your pace by two or three WPM only once accuracy stays steady.</p>
          </div>
          <div className="th-card th-feature-card orange">
            <div className="th-icon orange"><FontAwesomeIcon icon={faStopwatch} aria-hidden="true" /></div>
            <h3>Week 3: Full-length mocks</h3>
            <p>One full {examName} mock a day for the exam's full duration. Read the error report and retype the words you missed.</p>
          </div>
          <div className="th-card th-feature-card purple">
            <div className="th-icon purple"><FontAwesomeIcon icon={faFlagCheckered} aria-hidden="true" /></div>
            <h3>Week 4: Exam rehearsal</h3>
            <p>Practise at your exam's time of day, on a full-size keyboard, with your notice's backspace rule. Aim a few WPM above the target.</p>
          </div>
        </div>
      </div>

      <div className="info-subsection th-scope">
        <SectionHead
          id="exam-guide-steps"
          icon={faPlay}
          title={`Practise ${examName} on TypingHub`}
          sub="Check the practice timer, language and input layout against your own recruitment instructions before starting."
          badge="3 Steps"
        />
        <div className="th-grid exam-guide-grid exam-guide-steps">
          <div className="th-card th-feature-card blue">
            <div className="th-icon blue exam-tip-num">1</div>
            <h3>Start the mock</h3>
            <p>Scroll up, click Start and type the passage shown. The clock runs for the full session, as it does in the exam hall.</p>
          </div>
          <div className="th-card th-feature-card green">
            <div className="th-icon green exam-tip-num">2</div>
            <h3>Read your report</h3>
            <p>See Gross and Net WPM, accuracy and the full and half mistakes, word by word, as soon as the timer ends.</p>
          </div>
          <div className="th-card th-feature-card orange">
            <div className="th-icon orange exam-tip-num">3</div>
            <h3>Repeat with a new passage</h3>
            <p>Retype your missed words, then try a fresh passage. For structured lessons and the available practice catalogue, see the <Link to={coursePath || '/typing-course'}>{coursePath ? `${examName} course` : 'Government Exam Typing Course'}</Link>.</p>
          </div>
        </div>
      </div>

      {coursePath && courseId && (
        <div className="info-subsection th-scope exam-course-promo-wrap">
          <div className="exam-guide-course-banner" id="exam-course-promotion">
            <div className="egc-badge-row">
              <span className="egc-badge">
                <FontAwesomeIcon icon={faStar} style={{ marginRight: 6, color: '#f59e0b' }} />
                Complete Preparation Course
              </span>
              <span className="egc-access-pill">{validity} Months Unlimited Practice</span>
            </div>

            <div className="egc-content">
              <div className="egc-left">
                <h3 className="egc-title">
                  Complete {examName} Typing Course &amp; Mock Test Series
                </h3>
                <p className="egc-subtitle">
                  Master the official skill test with {passageDesc || `${passageCount || '200+'} premium practice passages`} designed per recruitment notifications.
                </p>

                <ul className="egc-features">
                  <li>
                    <span className="egc-check">✓</span>
                    <span><strong>{passageCount || '200+'} Real Exam Passages:</strong> Government &amp; legal vocabulary matching recent patterns</span>
                  </li>
                  <li>
                    <span className="egc-check">✓</span>
                    <span><strong>Notice-Based Timing &amp; Layout:</strong> 10 &amp; 15-minute exam timers with auto-submission</span>
                  </li>
                  <li>
                    <span className="egc-check">✓</span>
                    <span><strong>Forensic Speed Analysis:</strong> Gross/Net WPM, KDPH and full mistake categorization</span>
                  </li>
                  <li>
                    <span className="egc-check">✓</span>
                    <span><strong>Multi-Device Practice:</strong> OTG keyboard support on mobile, tablet, and PC</span>
                  </li>
                </ul>
              </div>

              <div className="egc-right">
                {isPurchased ? (
                  <div className="egc-enrolled-box">
                    <span className="egc-enrolled-badge">✓ Active Enrolled Student</span>
                    <p className="egc-enrolled-note">
                      Your account has full access to all {passageCount || '200+'} practice passages and mock tests.
                    </p>
                    <Link to={coursePath} className="th-btn th-btn--primary egc-cta-btn">
                      Open Course Mocks &rarr;
                    </Link>
                  </div>
                ) : (
                  <div className="egc-pricing-box">
                    <span className="egc-pricing-label">LIMITED OFFER</span>
                    <div className="egc-price-tag">
                      <span className="egc-currency">₹</span>
                      <span className="egc-amount">{price}</span>
                      <span className="egc-period">/ {validity} months</span>
                    </div>
                    {origPrice > price && (
                      <span className="egc-original-price">Regular ₹{origPrice}</span>
                    )}
                    <Link to={coursePath} className="th-btn th-btn--primary egc-cta-btn">
                      Enroll in Full Course • ₹{price} &rarr;
                    </Link>
                    <span className="egc-guarantee">
                      Instant access &bull; Linked to your candidate account
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ExamGuideCommon;

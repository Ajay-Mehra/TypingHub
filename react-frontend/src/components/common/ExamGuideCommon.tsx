import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCalculator, faGaugeHigh, faKeyboard, faScaleBalanced,
  faCalendarWeek, faBullseye, faStopwatch, faFlagCheckered,
  faPlay
} from '@fortawesome/free-solid-svg-icons';
import SectionHead from './SectionHead';
import '../../styles/th-system.css';

/**
 * Guide sections every exam page shares: how the score is worked out, a
 * four-week plan and how to use the mock. The exam name is woven into each
 * heading and card so the page reads as one guide, and every figure here is
 * arithmetic (5 keystrokes = 1 word), not a claim about any one notice.
 */
/** coursePath: this exam's own course page, when it has one */
const ExamGuideCommon: React.FC<{ examName: string; coursePath?: string }> = ({ examName, coursePath }) => (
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
          <p>Retype your missed words, then try a fresh passage. For structured lessons and the available practice catalogue, see the <Link to={coursePath || '/typing-course'}>{coursePath ? `${examName} course` : 'typing courses'}</Link>.</p>
        </div>
      </div>
    </div>
  </>
);

export default ExamGuideCommon;

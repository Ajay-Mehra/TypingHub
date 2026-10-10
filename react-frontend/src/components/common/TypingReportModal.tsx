import React from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faCheckCircle, faTimesCircle, faShieldAlt, faAward } from '@fortawesome/free-solid-svg-icons';
import { ForensicReport } from '../../typing/alignmentTypes';
import './TypingReportModal.css';

interface TypingReportModalProps {
  report: ForensicReport | null;
  isOpen: boolean;
  onClose: () => void;
  config?: {
    testName: string;
    timeLimit: number;
    passageCategory: string;
    qualificationCriteria: {
      minWpm: number;
      minAccuracy: number;
    };
  };
}

const TypingReportModal: React.FC<TypingReportModalProps> = ({ report, isOpen, onClose, config }) => {
  if (!isOpen || !report) return null;

  const { summary, errorBreakdown, errorLog } = report;
  const testName = config?.testName || 'Typing Skill Examination';
  const minWpm = config?.qualificationCriteria?.minWpm ?? 25;
  const minAccuracy = config?.qualificationCriteria?.minAccuracy ?? 85;
  const minDuration = summary.minDurationSeconds ?? 0;

  const formatDuration = (seconds: number) =>
    seconds >= 60 ? `${Math.round(seconds / 60)} min` : `${Math.round(seconds)}s`;

  // Qualifying is an AND of three rules. The old sheet printed only the speed
  // and accuracy cut-offs, so an attempt that cleared both but ran under the
  // minimum duration read as "Not Qualified" with no stated reason.
  // The report carries the exam's own verdict rows (examProfiles.ts); the
  // generic rows remain for a report built without one.
  const evaluation = report.evaluation;
  const criteria = evaluation ? evaluation.criteria : [
    {
      label: 'Net speed',
      achieved: `${summary.netWpm} WPM`,
      required: `${minWpm} WPM`,
      met: summary.netWpm >= minWpm,
    },
    {
      label: 'Accuracy',
      achieved: `${summary.characterAccuracy}%`,
      required: `${minAccuracy}%`,
      met: summary.characterAccuracy >= minAccuracy,
    },
    {
      label: 'Attempt length',
      achieved: formatDuration(summary.durationSeconds),
      required: formatDuration(minDuration),
      met: summary.durationSeconds >= minDuration,
    },
  ];

  const failed = criteria.filter((c) => !c.met);
  const tile = (label: string, value: number) => (
    <div className={value === 0 ? 'is-zero' : 'has-errors'}><span>{label}</span><strong>{value}</strong></div>
  );

  // Rendered on document.body so page-level rules (.th-scope type, page zoom)
  // cannot resize it: the sheet looks the same on every test page.
  return createPortal(
    <div className="typing-report-overlay" onClick={onClose}>
      <div className="typing-report-modal" onClick={(e) => e.stopPropagation()}>
        <div className="typing-report-fixed-header">
          <div className="typing-report-header">
            <div className="gov-portal-header-single">
              <FontAwesomeIcon icon={faShieldAlt} className="icon-gold" style={{ marginRight: '8px' }} />
              <span>TypingHub Candidate Evaluation Sheet — <strong>{testName}</strong></span>
            </div>
            <button type="button" className="typing-report-close" onClick={onClose} aria-label="Close">
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className={`typing-report-qualify ${summary.isQualified ? 'pass' : 'fail'}`}>
            <div className="qualify-status-row">
              <div className="qualify-status-text">
                <div className="status-main-title">
                  <FontAwesomeIcon icon={summary.isQualified ? faCheckCircle : faTimesCircle} aria-hidden="true" />
                  {summary.isQualified ? 'Qualified' : 'Not Qualified'}
                </div>
                <span className="typing-report-qualify-detail">
                  {evaluation
                    ? evaluation.detail
                    : summary.isQualified
                      ? `All ${testName} qualifying criteria met.`
                      : failed.length === 1
                        ? `${failed[0].label} is below the ${testName} cut-off.`
                        : `${failed.length} of the ${testName} qualifying criteria were not met.`}
                </span>
              </div>
            </div>

            <ul className="qualify-criteria">
              {criteria.map((c) => (
                <li key={c.label} className={c.met ? 'is-met' : 'is-unmet'}>
                  <FontAwesomeIcon icon={c.met ? faCheckCircle : faTimesCircle} aria-hidden="true" />
                  <span className="criteria-label">{c.label}</span>
                  <span className="criteria-value">{c.achieved}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="typing-report-scrollable-content">
          <section className="typing-report-section">
            <h3>
              <FontAwesomeIcon icon={faAward} style={{ marginRight: '8px', color: '#1a365d' }} />
              Performance Summary
            </h3>
            <div className="typing-report-grid">
              <div><span>Gross WPM</span><strong>{summary.grossWpm} WPM</strong></div>
              <div><span>Net WPM</span><strong>{summary.netWpm} WPM</strong></div>
              <div><span>Character Accuracy</span><strong>{summary.characterAccuracy}%</strong></div>
              <div><span>Word Accuracy</span><strong>{summary.wordAccuracy}%</strong></div>
              <div><span>Total Mistakes</span><strong>{summary.totalMistakes}</strong></div>
              <div><span>Full Mistakes (1.0)</span><strong>{summary.fullMistakes}</strong></div>
              <div><span>Half Mistakes (0.5)</span><strong>{summary.halfMistakes}</strong></div>
              <div><span>Backspaces</span><strong>{summary.backspaces}</strong></div>
              <div><span>Duration</span><strong>{summary.durationSeconds}s</strong></div>
              <div><span>Typed Characters</span><strong>{summary.totalTypedChars}</strong></div>
            </div>
            <p className="typing-report-formula-note">
              {evaluation
                ? evaluation.formulaNote
                : 'Practice evaluation used here: Net WPM = Gross WPM − (Weighted Error Penalties ÷ Duration Minutes). Full mistakes count as 1.0, Half mistakes count as 0.5.'}
            </p>
          </section>

          <section className="typing-report-section">
            <h3>Error Breakdown</h3>
            <div className="typing-report-grid">
              {tile('Missing Characters', errorBreakdown.missingChars)}
              {tile('Extra Characters', errorBreakdown.extraChars)}
              {tile('Wrong Characters', errorBreakdown.wrongChars)}
              {tile('Missing Words', errorBreakdown.missingWords)}
              {tile('Extra Words', errorBreakdown.extraWords)}
              {tile('Wrong Words', errorBreakdown.wrongWords)}
              {tile('Missing Spaces', errorBreakdown.missingSpaces)}
              {tile('Extra Spaces', errorBreakdown.extraSpaces)}
              {tile('Punctuation Errors', errorBreakdown.punctuationErrors)}
              {tile('Capitalization Errors', errorBreakdown.capitalizationErrors)}
            </div>
          </section>

          {errorLog.length > 0 && (
            <section className="typing-report-section">
              <h3>Detailed Error Forensic Log</h3>
              <div className="typing-report-log-wrap">
                <table className="typing-report-log">
                  <thead>
                    <tr>
                      <th>Position</th>
                      <th>Expected Text</th>
                      <th>Typed Text</th>
                      <th>Error Classification</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errorLog.map((entry, i) => (
                      <tr key={`${entry.position}-${entry.errorType}-${i}`}>
                        <td>{entry.position}</td>
                        <td>{entry.expected}</td>
                        <td>{entry.typed}</td>
                        <td>{entry.errorType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <p className="typing-report-support">
            Tests stay free. Optional support — not required for this result.{' '}
            <Link to="/support" onClick={onClose}>Support TypingHub</Link>
          </p>

          <div className="typing-report-footer">
            <button type="button" className="typing-report-close-btn" onClick={onClose}>
              Close Evaluation Sheet
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TypingReportModal;


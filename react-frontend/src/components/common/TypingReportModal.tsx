import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faCheckCircle, faTimesCircle, faShieldAlt, faAward, faBuildingColumns } from '@fortawesome/free-solid-svg-icons';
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

  return (
    <div className="typing-report-overlay" onClick={onClose}>
      <div className="typing-report-modal" onClick={(e) => e.stopPropagation()}>
        <div className="typing-report-fixed-header">
          <div className="typing-report-header">
            <div className="gov-portal-header-single">
              <FontAwesomeIcon icon={faShieldAlt} className="icon-gold" style={{ marginRight: '8px' }} />
              <span>TypingHub Official Candidate Evaluation Sheet — <strong>{testName}</strong></span>
            </div>
            <button type="button" className="typing-report-close" onClick={onClose} aria-label="Close">
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className={`typing-report-qualify ${summary.isQualified ? 'pass' : 'fail'}`}>
            <FontAwesomeIcon icon={summary.isQualified ? faCheckCircle : faTimesCircle} />
            <div className="qualify-status-text">
              <div className="status-main-title">
                {summary.isQualified ? 'Qualified' : 'Not Qualified'}
              </div>
              <span className="typing-report-qualify-detail">
                Achieved <strong>{summary.netWpm} Net WPM</strong> &amp; <strong>{summary.characterAccuracy}% Accuracy</strong> —
                ({testName} Required Cut-off: Min {minWpm} Net WPM &amp; {minAccuracy}% Accuracy)
              </span>
            </div>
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
              Official DEST Evaluation Rule: Net WPM = Gross WPM − (Weighted Error Penalties ÷ Duration Minutes). Full mistakes count as 1.0, Half mistakes count as 0.5.
            </p>
          </section>

          <section className="typing-report-section">
            <h3>Error Breakdown</h3>
            <div className="typing-report-grid">
              <div><span>Missing Characters</span><strong>{errorBreakdown.missingChars}</strong></div>
              <div><span>Extra Characters</span><strong>{errorBreakdown.extraChars}</strong></div>
              <div><span>Wrong Characters</span><strong>{errorBreakdown.wrongChars}</strong></div>
              <div><span>Missing Words</span><strong>{errorBreakdown.missingWords}</strong></div>
              <div><span>Extra Words</span><strong>{errorBreakdown.extraWords}</strong></div>
              <div><span>Wrong Words</span><strong>{errorBreakdown.wrongWords}</strong></div>
              <div><span>Missing Spaces</span><strong>{errorBreakdown.missingSpaces}</strong></div>
              <div><span>Extra Spaces</span><strong>{errorBreakdown.extraSpaces}</strong></div>
              <div><span>Punctuation Errors</span><strong>{errorBreakdown.punctuationErrors}</strong></div>
              <div><span>Capitalization Errors</span><strong>{errorBreakdown.capitalizationErrors}</strong></div>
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

          <div className="typing-report-footer">
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Close Evaluation Sheet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingReportModal;


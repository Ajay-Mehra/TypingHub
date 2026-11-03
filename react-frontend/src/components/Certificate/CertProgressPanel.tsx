import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faClock, faGaugeHigh, faBullseye, faFileLines } from '@fortawesome/free-solid-svg-icons';
import '../../styles/th-cert-progress.css';

interface CertProgressPanelProps {
  /** "Stage" on the test page, "Session" on the certificate page */
  label: string;
  /** Which of the three steps are cleared */
  done: boolean[];
  /** 1-based step the candidate is on now (ignored once all are done) */
  current: number;
  /** One line under the progress bar */
  note: string;
  minWpm?: number;
  minAccuracy?: number;
}

const passMarks = (minWpm: number, minAccuracy: number) => [
  { icon: faClock, value: '10 min', label: 'Each session' },
  { icon: faGaugeHigh, value: `${minWpm}+ WPM`, label: 'Net speed' },
  { icon: faBullseye, value: `${minAccuracy}%`, label: 'Character accuracy' },
  { icon: faFileLines, value: '150', label: 'Words typed' },
];

/**
 * Three-step certificate progress beside the pass mark, shared by the
 * certificate test and the certificate page so both heroes read the same way.
 */
const CertProgressPanel: React.FC<CertProgressPanelProps> = ({ label, done, current, note, minWpm = 30, minAccuracy = 95 }) => {
  const cleared = done.filter(Boolean).length;
  return (
    <div className="th-cert-panel">
      <div className="th-cert-progress">
        <ol className="th-cert-steps" aria-label={`${cleared} of 3 ${label.toLowerCase()}s cleared`}>
          {done.map((isDone, i) => {
            const isCurrent = !isDone && i + 1 === current;
            return (
              <li key={i} className={`th-cert-step${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}>
                <span className="th-cert-step-dot">
                  {isDone ? <FontAwesomeIcon icon={faCheck} aria-hidden="true" /> : i + 1}
                </span>
                <span className="th-cert-step-text">
                  <strong>{label} {i + 1}</strong>
                  <span>{isDone ? 'Cleared' : isCurrent ? 'Up next' : 'Locked'}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <div className="th-cert-track">
          <div className={`th-cert-fill${cleared >= 3 ? ' is-done' : ''}`} style={{ '--fill': cleared / 3 } as React.CSSProperties} />
        </div>
        <p className="th-cert-note">{note}</p>
      </div>

      <div className="th-cert-passmark">
        <span className="th-cert-passmark-title">Pass mark per {label.toLowerCase()}</span>
        <ul>
          {passMarks(minWpm, minAccuracy).map((item) => (
            <li key={item.label}>
              <FontAwesomeIcon icon={item.icon} aria-hidden="true" />
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default CertProgressPanel;

import React, { useEffect, useRef } from 'react';
import type { HindiLayout } from '../../typing/hindiKeymaps';
import type { ScreenResult } from '../../course/types';
import KeyHeatmap from './KeyHeatmap';
import { missedKeys } from './lessonEngine';

export interface ScreenResultCardProps {
  result: ScreenResult;
  /** Check screens show stars and the pass verdict. */
  check?: { stars: 0 | 1 | 2 | 3; passed: boolean; pass: { minWpm: number; minAccuracy: number }; goal: { wpm: number; accuracy: number } } | null;
  title: string;
  continueLabel: string;
  /** Continue is offered (false on a failed check: only Retry). */
  canContinue: boolean;
  onRetry: () => void;
  onContinue: () => void;
  /** Extra action, e.g. "Back to course" after the level. */
  secondary?: { label: string; onClick: () => void } | null;
  hindiLayout?: HindiLayout;
  /** Coach tip under the numbers (AI coach beta, or its template). */
  note?: string | null;
}

const keyName = (id: string) => (id === 'space' ? 'Space' : id.toUpperCase());
const fmtTime = (ms: number) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const Stars: React.FC<{ value: number; size?: number; label?: string }> = ({ value, size = 22, label }) => (
  <span className="lr-stars" role="img" aria-label={label || `${value} of 3 stars`}>
    {[1, 2, 3].map((n) => (
      <svg key={n} width={size} height={size} viewBox="0 0 24 24" className={n <= value ? 'is-on' : ''} aria-hidden="true" focusable="false">
        <path d="M12 2.6l2.86 5.8 6.4.93-4.63 4.5 1.1 6.37L12 17.2l-5.73 3 1.1-6.37-4.64-4.5 6.4-.93z" />
      </svg>
    ))}
  </span>
);

/** The small card after each screen: numbers, stars on the check, weakest keys, Retry / Continue. */
const ScreenResultCard: React.FC<ScreenResultCardProps> = ({
  result,
  check,
  title,
  continueLabel,
  canContinue,
  onRetry,
  onContinue,
  secondary,
  hindiLayout,
  note,
}) => {
  const primaryRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true });
  }, [result]);

  const missed = missedKeys(result.keyStats);
  let verdict: string;
  if (check) {
    if (!check.passed) {
      const needAcc = result.firstTryAccuracy < check.pass.minAccuracy;
      const needWpm = result.netWpm < check.pass.minWpm;
      verdict = needAcc && needWpm
        ? `Not yet: this level needs ${check.pass.minAccuracy}% first-try accuracy and ${check.pass.minWpm} WPM.`
        : needAcc
          ? `Not yet: this level needs ${check.pass.minAccuracy}% first-try accuracy. Slow down a little and aim for clean keys.`
          : `Not yet: this level needs ${check.pass.minWpm} WPM. Your accuracy is there; keep a steady rhythm.`;
    } else if (check.stars === 3) {
      verdict = 'Level passed with all three stars.';
    } else if (check.stars === 2) {
      verdict = `Level passed. Third star: ${check.goal.wpm} WPM at ${check.goal.accuracy}% first-try accuracy.`;
    } else {
      verdict = `Level passed. Second star: ${check.goal.accuracy}% first-try accuracy.`;
    }
  } else {
    verdict = result.firstTryAccuracy >= 95 ? 'Clean typing. On to the next screen.' : 'Done. Retry once if a key kept slipping, or move on.';
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onRetry();
    }
  };

  return (
    <section className={`lr-result${check ? (check.passed ? ' is-pass' : ' is-fail') : ''}`} aria-labelledby="lr-result-title" onKeyDown={onKeyDown}>
      <div className="lr-result-main">
        <div className="lr-result-head">
          {check ? <Stars value={check.stars} /> : <span className="lr-result-tick" aria-hidden="true">✓</span>}
          <h3 id="lr-result-title">{title}</h3>
          {check?.passed ? <img className="lr-result-logo" src="/images/Main_LOGO.webp" alt="" width={34} height={32} aria-hidden="true" /> : null}
        </div>
        <p className="lr-result-verdict" role="status" aria-live="polite">
          {verdict}
          <span className="lr-sr"> {Math.round(result.netWpm)} words per minute, {Math.round(result.firstTryAccuracy)}% first-try accuracy.</span>
        </p>
        <dl className="lr-metrics">
          <div>
            <dt>Net speed</dt>
            <dd>{Math.round(result.netWpm)}<small> WPM</small></dd>
          </div>
          <div className="is-key">
            <dt title="Share of keys right the first time; a mistake fixed with Backspace still counts">First try</dt>
            <dd>{Math.round(result.firstTryAccuracy)}<small>%</small></dd>
          </div>
          <div>
            <dt>Accuracy</dt>
            <dd>{Math.round(result.accuracy)}<small>%</small></dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{fmtTime(result.durationMs)}</dd>
          </div>
        </dl>
        <p className="lr-missed">
          {missed.length ? (
            <>
              <span>Keys to watch</span>
              {missed.map((id) => <kbd key={id}>{keyName(id)}</kbd>)}
            </>
          ) : (
            <span>No key was missed on the first try.</span>
          )}
        </p>
        {note ? <p className="lr-note"><span className="lr-note-tag">Coach (beta)</span>{note}</p> : null}
        <div className="lr-actions">
          <button type="button" ref={canContinue ? undefined : primaryRef} className={`lr-btn ${canContinue ? 'is-ghost' : 'is-primary'}`} onClick={onRetry}>
            Retry <kbd>Esc</kbd>
          </button>
          {canContinue ? (
            <button type="button" ref={primaryRef} className="lr-btn is-primary" onClick={onContinue}>
              {continueLabel} <kbd>Enter</kbd>
            </button>
          ) : null}
          {secondary ? (
            <button type="button" className="lr-btn is-ghost" onClick={secondary.onClick}>
              {secondary.label}
            </button>
          ) : null}
        </div>
      </div>
      <div className="lr-result-heat">
        <KeyHeatmap stats={result.keyStats} minSamples={2} size="sm" legend={false} hindiLayout={hindiLayout} />
        <p className="lr-heat-note">This screen, by key</p>
      </div>
    </section>
  );
};

export default ScreenResultCard;

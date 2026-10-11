import React from 'react';
import handsOverlayImg from '../../assets/hands-overlay.png';
import { Finger, FINGER_LABEL, fingerForKeyId } from '../../course/fingers';

export type FingerTally = Partial<Record<Finger, { total: number; correct: number }>>;

export interface HandsGuideProps {
  /** Course key id of the next key (null: no cue). */
  keyId: string | null;
  shiftSide: 'left' | 'right' | null;
  /** Hints are shown for this key. */
  visible: boolean;
  /** First-try hits per finger in this level so far. */
  tally: FingerTally;
  title?: string;
}

// Finger tips on hands-overlay.png (the owner's guide, kept from the old page).
const DOTS: Array<{ name: Finger | 'thumbL' | 'thumbR'; left: string; top: string; color: string }> = [
  { name: 'pinkyL', left: '9.3%', top: '27.5%', color: '#E74C3C' },
  { name: 'ringL', left: '16.3%', top: '15.5%', color: '#F39C12' },
  { name: 'midL', left: '23.3%', top: '10.5%', color: '#F1C40F' },
  { name: 'indexL', left: '30.3%', top: '12.5%', color: '#2ECC71' },
  { name: 'thumbL', left: '35.5%', top: '39.5%', color: '#B0BEC5' },
  { name: 'thumbR', left: '61.5%', top: '39.5%', color: '#B0BEC5' },
  { name: 'indexR', left: '67.3%', top: '12.5%', color: '#3498DB' },
  { name: 'midR', left: '74.3%', top: '10.5%', color: '#9B59B6' },
  { name: 'ringR', left: '81.3%', top: '15.5%', color: '#1ABC9C' },
  { name: 'pinkyR', left: '88.3%', top: '27.5%', color: '#E91E63' },
];

const TRACKER: Array<{ key: Finger; label: string; keys: string; color: string }> = [
  { key: 'pinkyL', label: 'Left pinky', keys: 'A, 1, Q, Z', color: '#E74C3C' },
  { key: 'pinkyR', label: 'Right pinky', keys: '; P / 0 - = [ ]', color: '#E91E63' },
  { key: 'ringL', label: 'Left ring', keys: 'S, 2, W, X', color: '#F39C12' },
  { key: 'ringR', label: 'Right ring', keys: 'L, O, 9, .', color: '#1ABC9C' },
  { key: 'midL', label: 'Left middle', keys: 'D, 3, E, C', color: '#F1C40F' },
  { key: 'midR', label: 'Right middle', keys: 'K, I, 8, ,', color: '#9B59B6' },
  { key: 'indexL', label: 'Left index', keys: 'F G R T V B 4 5', color: '#2ECC71' },
  { key: 'indexR', label: 'Right index', keys: 'J H U Y N M 6 7', color: '#3498DB' },
  { key: 'thumb', label: 'Thumbs (Space)', keys: 'Space', color: '#B0BEC5' },
];

const keyName = (id: string) => (id === 'space' ? 'Space' : id.length === 1 ? id.toUpperCase() : id);

/** Right column: the hands picture with the active finger pulsing, and the weak-finger tracker. */
const HandsGuide: React.FC<HandsGuideProps> = ({ keyId, shiftSide, visible, tally, title }) => {
  const finger = keyId ? fingerForKeyId(keyId) : null;
  const active = visible ? finger : null;
  const shiftPinky = visible && shiftSide ? (shiftSide === 'left' ? 'pinkyL' : 'pinkyR') : null;

  return (
    <div className="level-card level-hands-card">
      <div className="level-hands-title">{title || 'Finger placement guide'}</div>
      <div className="hands-image-wrapper">
        <img src={handsOverlayImg} className="hands-overlay-img" alt="Both hands on the home row, each finger coloured by the keys it presses" width={1224} height={588} />
        {DOTS.map((d) => {
          const on = d.name === active || d.name === shiftPinky
            || (active === 'thumb' && (d.name === 'thumbL' || d.name === 'thumbR'));
          return (
            <span
              key={d.name}
              className={`finger-dot${on ? ' active' : ''}`}
              style={{ left: d.left, top: d.top, backgroundColor: d.color, '--pulse-color': d.color } as React.CSSProperties}
              aria-hidden="true"
            />
          );
        })}
      </div>
      <p className="level-hands-cue" aria-live="off">
        {visible && keyId ? (
          <>
            <kbd>{keyName(keyId)}</kbd>
            <span>{finger ? FINGER_LABEL[finger] : 'Find the key'}</span>
            {shiftSide ? <span className="level-hands-shift">+ {shiftSide === 'left' ? 'Left' : 'Right'} Shift</span> : null}
          </>
        ) : (
          <span className="level-hands-off">{visible ? 'Eyes on the screen' : 'Hints off: keep your eyes on the text'}</span>
        )}
      </p>

      <div className="finger-heatmap-tracker">
        <div className="finger-tracker-title">Finger accuracy (weak finger detector)</div>
        <div className="finger-tracker-grid">
          {TRACKER.map((f) => {
            const st = tally[f.key] || { total: 0, correct: 0 };
            const acc = st.total ? Math.round((st.correct / st.total) * 100) : null;
            const tone = acc === null ? 'is-none' : acc >= 90 ? 'is-good' : acc >= 80 ? 'is-fair' : 'is-weak';
            return (
              <div key={f.key} className={`finger-tracker-row${f.key === 'thumb' ? ' is-thumb' : ''}${f.key === active ? ' is-active' : ''}`} title={f.keys}>
                <span className="finger-tracker-name">
                  <span className="finger-tracker-dot" style={{ backgroundColor: f.color }} aria-hidden="true" />
                  {f.label}
                </span>
                <span className="finger-tracker-nums">
                  <span>{st.correct}/{st.total}</span>
                  <span className={`finger-tracker-pill ${tone}`}>{acc === null ? '–' : `${acc}%`}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default React.memo(HandsGuide);

import React from 'react';
import { Finger, FINGER_LABEL, fingerForKeyId } from '../../course/fingers';

export interface FingerCueProps {
  /** Course key id of the next key. */
  keyId: string | null;
  /** Shift to hold (opposite hand), from fingers.shiftSideFor. */
  shiftSide: 'left' | 'right' | null;
  /** Hindi: the keys that type the current akshara and which one is next. */
  keyPath?: { keys: string[]; index: number; text: string } | null;
  /** Show the cue (hints may be off). */
  visible: boolean;
  compact?: boolean;
}

// Finger shapes for a left hand (x, y, height); the right hand is mirrored.
const LEFT: Array<[Finger, number, number, number]> = [
  ['pinkyL', 8, 30, 30],
  ['ringL', 26, 16, 44],
  ['midL', 44, 8, 52],
  ['indexL', 62, 14, 46],
];

const keyName = (id: string) => (id === 'space' ? 'Space' : id.length === 1 ? id.toUpperCase() : id);

const Hand: React.FC<{ side: 'left' | 'right'; active: Finger | null; shift: boolean }> = ({ side, active, shift }) => {
  const mirror = side === 'right';
  const fingers = LEFT.map(([f, x, y, h]) => [mirror ? (f.replace('L', 'R') as Finger) : f, x, y, h] as const);
  const pinky = mirror ? 'pinkyR' : 'pinkyL';
  return (
    <g transform={mirror ? 'translate(208,0) scale(-1,1)' : undefined}>
      <rect className="fc-palm" x="6" y="52" width="78" height="40" rx="16" />
      {fingers.map(([f, x, y, h]) => (
        <rect
          key={f}
          className={`fc-finger${active === f ? ' is-active' : ''}${shift && f === pinky ? ' is-shift' : ''}`}
          x={x}
          y={y}
          width="15"
          height={h + 6}
          rx="7.5"
        />
      ))}
      <rect
        className={`fc-finger${active === 'thumb' ? ' is-active' : ''}`}
        x="80"
        y="58"
        width="15"
        height="30"
        rx="7.5"
        transform="rotate(50 87 73)"
      />
    </g>
  );
};

/** Which finger presses the next key (and which Shift to hold), typing.com style. */
const FingerCue: React.FC<FingerCueProps> = ({ keyId, shiftSide, keyPath, visible, compact }) => {
  const finger = keyId ? fingerForKeyId(keyId) : null;
  const leftActive = finger && (finger.endsWith('L') || finger === 'thumb') ? finger : null;
  const rightActive = finger && (finger.endsWith('R') || finger === 'thumb') ? finger : null;
  return (
    <div className={`fc-cue${visible ? '' : ' is-off'}${compact ? ' is-compact' : ''}`} aria-hidden={!visible}>
      <svg className="fc-hands" viewBox="0 0 208 96" aria-hidden="true" focusable="false">
        <Hand side="left" active={visible ? leftActive : null} shift={visible && shiftSide === 'left'} />
        <Hand side="right" active={visible ? rightActive : null} shift={visible && shiftSide === 'right'} />
      </svg>
      {visible && keyId ? (
        <div className="fc-text">
          <p className="fc-finger-name">
            <kbd className="fc-kbd">{keyName(keyId)}</kbd>
            {finger ? FINGER_LABEL[finger] : 'Find the key'}
          </p>
          {shiftSide ? (
            <p className="fc-shift">
              Hold <strong>{shiftSide === 'left' ? 'Left' : 'Right'} Shift</strong> with your {shiftSide} little finger
            </p>
          ) : null}
          {keyPath && keyPath.keys.length > 1 ? (
            <p className="fc-path" aria-label={`${keyPath.text} is typed with ${keyPath.keys.join(' then ')}`}>
              <span className="fc-path-char" lang="hi">{keyPath.text}</span>
              {keyPath.keys.map((key, i) => (
                <React.Fragment key={i}>
                  {i > 0 ? <span className="fc-arrow" aria-hidden="true">→</span> : null}
                  <kbd className={`fc-kbd${i === keyPath.index ? ' is-now' : i < keyPath.index ? ' is-done' : ''}`}>{key === ' ' ? 'Space' : key}</kbd>
                </React.Fragment>
              ))}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="fc-text">
          <p className="fc-off-note">{visible ? 'Eyes on the screen' : 'Hints off: keep your eyes on the text'}</p>
        </div>
      )}
    </div>
  );
};

export default React.memo(FingerCue);

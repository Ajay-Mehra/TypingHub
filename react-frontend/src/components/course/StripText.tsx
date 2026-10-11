import React, { useLayoutEffect, useRef, useState } from 'react';
import type { GroupStatus, LessonPlan } from './lessonEngine';

export interface StripTextProps {
  plan: LessonPlan;
  statuses: GroupStatus[];
  hindi?: boolean;
  /** Newkey screens: one boxed character at a time, larger. */
  block?: boolean;
  /** Hindi block screens: the keys under each akshara. */
  showKeys?: boolean;
  /** Overlay inside the strip (start / paused prompt). */
  children?: React.ReactNode;
}

const CLASS: Record<GroupStatus, string> = {
  ok: 'correct',
  fixed: 'correct fixed',
  wrong: 'wrong',
  current: 'current',
  pending: 'pending',
};

/**
 * The owner's single-line text strip: the whole text on one line that slides
 * left as you type, keeping the current character near the middle.
 */
const StripText: React.FC<StripTextProps> = ({ plan, statuses, hindi, block, showKeys, children }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const current = statuses.indexOf('current');

  useLayoutEffect(() => {
    const box = boxRef.current;
    const wrap = wrapRef.current;
    if (!box || !wrap) return;
    if (current < 0) return;
    const el = wrap.querySelector<HTMLElement>(`[data-group="${current}"]`);
    if (!el) {
      setOffset(0);
      return;
    }
    const target = el.offsetLeft - box.clientWidth / 2 + el.offsetWidth / 2;
    setOffset(Math.max(0, Math.round(target)));
  }, [current, plan]);

  return (
    <div
      ref={boxRef}
      className={`text-display${hindi ? ' is-hindi' : ''}${block ? ' is-block' : ''}`}
      lang={hindi ? 'hi' : 'en'}
    >
      <div
        ref={wrapRef}
        className="text-content-wrapper"
        style={{ transform: `translateX(-${offset}px)` }}
        aria-hidden="true"
      >
        <div className="text-flow">
          {plan.groups.map((g, gi) => {
            const isSpace = g.text === ' ';
            return (
              <span key={gi} data-group={gi} className={`char ${CLASS[statuses[gi]]}${isSpace ? ' is-space' : ''}`}>
                {isSpace ? (block ? '␣' : ' ') : g.text}
                {block && showKeys && g.keys && !isSpace ? <small className="char-keys">{g.keys.join(' ')}</small> : null}
              </span>
            );
          })}
        </div>
      </div>
      {children}
    </div>
  );
};

export default StripText;

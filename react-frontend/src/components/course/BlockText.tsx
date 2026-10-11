import React, { useLayoutEffect, useMemo, useRef } from 'react';
import type { GroupStatus, LessonPlan } from './lessonEngine';

export interface BlockTextProps {
  plan: LessonPlan;
  statuses: GroupStatus[];
  /** One character per box (TypingClub block typing). */
  block?: boolean;
  hindi?: boolean;
  /** Hindi block mode: print the keys under each akshara. */
  showKeys?: boolean;
}

const SPACE = ' ';

/**
 * The text to type, large, with the current character highlighted and typed
 * characters marked right, fixed (wrong first, then corrected) or wrong.
 * Words never break across lines; long texts scroll line by line.
 */
const BlockText: React.FC<BlockTextProps> = ({ plan, statuses, block, hindi, showKeys }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const current = statuses.indexOf('current');

  // Words: runs of groups between spaces; the space stays with its word.
  const words = useMemo(() => {
    const out: number[][] = [];
    let word: number[] = [];
    plan.groups.forEach((g, i) => {
      word.push(i);
      if (g.text === SPACE) {
        out.push(word);
        word = [];
      }
    });
    if (word.length) out.push(word);
    return out;
  }, [plan]);

  // Keep the current line in view (the second visible line once typing moves on).
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const el = box.querySelector<HTMLElement>('.is-current');
    if (!el) return;
    const line = el.offsetHeight || 40;
    const target = Math.max(0, el.offsetTop - line * 0.9);
    if (Math.abs(box.scrollTop - target) > line / 3) {
      if (typeof box.scrollTo === 'function') box.scrollTo({ top: target, behavior: 'smooth' });
      else box.scrollTop = target;
    }
  }, [current]);

  return (
    <div
      ref={boxRef}
      className={`lr-text${block ? ' is-block' : ''}${hindi ? ' is-hindi' : ''}`}
      lang={hindi ? 'hi' : 'en'}
      aria-hidden="true"
    >
      {words.map((word, wi) => (
        <React.Fragment key={wi}>
        <span className="lr-word">
          {word.map((gi) => {
            const g = plan.groups[gi];
            const st = statuses[gi];
            const isSpace = g.text === SPACE;
            return (
              <span
                key={gi}
                className={`lr-ch is-${st}${isSpace ? ' is-space' : ''}`}
                data-group={gi}
              >
                {isSpace ? (block ? '\u2423' : '\u00A0') : g.text}
                {block && showKeys && g.keys && !isSpace ? <small className="lr-keys">{g.keys.join(' ')}</small> : null}
              </span>
            );
          })}
        </span>
        <wbr />
        </React.Fragment>
      ))}
    </div>
  );
};

export default BlockText;

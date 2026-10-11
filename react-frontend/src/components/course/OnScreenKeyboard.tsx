import React, { useMemo } from 'react';
import { applyHindiKey, HindiLayout } from '../../typing/hindiKeymaps';
import { Finger, FINGER_LABEL, fingerForKeyId } from '../../course/fingers';
import './CourseKeyboard.css';

/**
 * The course's on-screen keyboard (US ANSI, the exam-centre keyboard). Keys are
 * identified by the course key ids (fingers.ts): lowercase US character or
 * 'space'. It can light the next key and its Shift, tint finger zones, label
 * keys with a Hindi layout's Devanagari, or colour keys as a heatmap.
 */

interface KeyDef {
  /** Course key id, or a modifier name for keys the course does not track. */
  id: string;
  base: string;
  shift?: string;
  /** Width in key units (1 = a letter key). */
  w?: number;
  mod?: boolean;
}

const k = (base: string, shift?: string): KeyDef => ({ id: base, base, shift });

export const KEY_ROWS: KeyDef[][] = [
  [k('`', '~'), k('1', '!'), k('2', '@'), k('3', '#'), k('4', '$'), k('5', '%'), k('6', '^'), k('7', '&'), k('8', '*'), k('9', '('), k('0', ')'), k('-', '_'), k('=', '+'),
    { id: 'Backspace', base: 'Backspace', w: 2, mod: true }],
  [{ id: 'Tab', base: 'Tab', w: 1.5, mod: true }, ...'qwertyuiop'.split('').map((c) => k(c, c.toUpperCase())), k('[', '{'), k(']', '}'), { ...k('\\', '|'), w: 1.5 }],
  [{ id: 'Caps', base: 'Caps', w: 1.75, mod: true }, ...'asdfghjkl'.split('').map((c) => k(c, c.toUpperCase())), k(';', ':'), k("'", '"'),
    { id: 'Enter', base: 'Enter', w: 2.25, mod: true }],
  [{ id: 'ShiftLeft', base: 'Shift', w: 2.25, mod: true }, ...'zxcvbnm'.split('').map((c) => k(c, c.toUpperCase())), k(',', '<'), k('.', '>'), k('/', '?'),
    { id: 'ShiftRight', base: 'Shift', w: 2.75, mod: true }],
  [{ id: 'Ctrl', base: 'Ctrl', w: 1.5, mod: true }, { id: 'Win', base: '', w: 1.25, mod: true }, { id: 'Alt', base: 'Alt', w: 1.5, mod: true },
    { id: 'space', base: '', w: 6.5 },
    { id: 'AltGr', base: 'Alt', w: 1.5, mod: true }, { id: 'Fn', base: '', w: 1.25, mod: true }, { id: 'CtrlR', base: 'Ctrl', w: 1.5, mod: true }],
];

const EMPTY = { text: '', caret: 0, pendingI: false };
const COMBINING = /^[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963]/;

/** What one US key types in a Hindi layout on an empty line, ready to show on a keycap. */
export function hindiLabel(layout: HindiLayout, us: string | undefined): string {
  if (!us) return '';
  const out = applyHindiKey(layout, EMPTY, '', false, us);
  if (!out || !out.text || out.text === us) return '';
  return COMBINING.test(out.text) ? `\u25CC${out.text}` : out.text;
}

export type HeatBucket = 'none' | 'good' | 'fair' | 'weak' | 'poor';

export const heatBucket = (score: number | undefined): HeatBucket => {
  if (score === undefined) return 'none';
  if (score < 0.08) return 'good';
  if (score < 0.3) return 'fair';
  if (score < 0.6) return 'weak';
  return 'poor';
};

export interface OnScreenKeyboardProps {
  /** Key to press next (course key id). */
  nextKeyId?: string | null;
  /** Shift to hold with it. */
  shiftSide?: 'left' | 'right' | null;
  /** Show the Shift layer's labels (the next key needs Shift). */
  shiftLayer?: boolean;
  /** Hindi layout for Devanagari keycaps; English when omitted. */
  hindiLayout?: HindiLayout;
  /** Heatmap mode: weakness 0–1 per key id. */
  heat?: Record<string, number>;
  /** Tooltip per key id in heatmap mode. */
  heatTitle?: (keyId: string) => string | undefined;
  /** Keys introduced on this screen (outlined). */
  focusKeys?: string[];
  /** Tint each key with its finger's colour. */
  showZones?: boolean;
  size?: 'md' | 'sm';
  className?: string;
  ariaLabel?: string;
}

const OnScreenKeyboard: React.FC<OnScreenKeyboardProps> = ({
  nextKeyId,
  shiftSide,
  shiftLayer,
  hindiLayout,
  heat,
  heatTitle,
  focusKeys,
  showZones = true,
  size = 'md',
  className,
  ariaLabel,
}) => {
  const labels = useMemo(() => {
    if (!hindiLayout || hindiLayout === 'system') return null;
    const map: Record<string, { base: string; shift: string }> = {};
    for (const row of KEY_ROWS) for (const key of row) {
      if (key.mod || key.id === 'space') continue;
      map[key.id] = { base: hindiLabel(hindiLayout, key.base), shift: hindiLabel(hindiLayout, key.shift) };
    }
    return map;
  }, [hindiLayout]);
  const focus = useMemo(() => new Set(focusKeys || []), [focusKeys]);
  const nextFinger: Finger | null = nextKeyId ? fingerForKeyId(nextKeyId) : null;

  return (
    <div
      className={`ck-keyboard ck-${size}${heat ? ' is-heat' : ''}${showZones && !heat ? ' show-zones' : ''}${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={ariaLabel || (nextKeyId ? `Keyboard. Next key ${nextKeyId === 'space' ? 'Space' : nextKeyId.toUpperCase()}${nextFinger ? `, ${FINGER_LABEL[nextFinger]}` : ''}${shiftSide ? `, hold ${shiftSide} Shift` : ''}` : 'Keyboard')}
    >
      {KEY_ROWS.map((row, ri) => (
        <div className="ck-row" key={ri}>
          {row.map((key) => {
            const finger = key.mod ? null : fingerForKeyId(key.id);
            const isNext = !!nextKeyId && key.id === nextKeyId;
            const isShift = (shiftSide === 'left' && key.id === 'ShiftLeft') || (shiftSide === 'right' && key.id === 'ShiftRight');
            const bucket = heat && !key.mod ? heatBucket(heat[key.id]) : null;
            const hi = labels && labels[key.id];
            const isLetter = /^[a-z]$/.test(key.base);
            const style = { '--w': key.w || 1 } as React.CSSProperties;
            let main: React.ReactNode;
            let sub: React.ReactNode = null;
            if (hi) {
              const us = (shiftLayer ? key.shift : key.base) || key.base;
              const dev = shiftLayer ? hi.shift : hi.base;
              main = dev || us;
              sub = dev ? us : null;
            } else if (key.mod || key.id === 'space') {
              main = key.base;
            } else if (isLetter) {
              main = key.base.toUpperCase();
            } else {
              main = key.base;
              sub = key.shift;
            }
            return (
              <span
                key={key.id}
                style={style}
                title={heat && !key.mod ? heatTitle?.(key.id) : undefined}
                className={[
                  'ck-key',
                  key.mod ? 'is-mod' : '',
                  key.id === 'space' ? 'is-space' : '',
                  finger ? `f-${finger}` : '',
                  isNext ? 'is-next' : '',
                  isShift ? 'is-next is-shift' : '',
                  focus.has(key.id) ? 'is-focus' : '',
                  key.id === 'f' || key.id === 'j' ? 'has-bump' : '',
                  hi ? 'is-hindi' : '',
                  bucket ? `heat-${bucket}` : '',
                ].filter(Boolean).join(' ')}
              >
                {sub ? <span className="ck-sub">{sub}</span> : null}
                <span className="ck-main">{main}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default React.memo(OnScreenKeyboard);

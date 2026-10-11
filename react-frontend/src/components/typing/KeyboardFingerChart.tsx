import React, { useMemo } from 'react';
import { applyHindiKey, HindiLayout } from '../../typing/hindiKeymaps';
import './KeyboardFingerChart.css';

interface KeyFingerData {
  /** Key id: the US character the key types (lowercase), or a modifier name. */
  char: string;
  /** Main label (bottom line). */
  label: string;
  /** Shifted symbol (top line), for number and symbol keys. */
  top?: string;
  finger: string;
  width?: number;
}

interface KeyboardFingerChartProps {
  showLegend?: boolean;
  /**
   * Key to light up next. Accepts the course key ids (src/course/fingers.ts:
   * 'a', ';', "'", 'space' ...), the typed character itself (':' lights ';'),
   * KeyboardEvent.code names ('Semicolon', 'KeyA', 'BracketLeft') and the
   * older names ('semicolon', 'bracket-left').
   */
  highlightedKey?: string | null;
  /** Shift to hold with the highlighted key (the opposite hand's Shift). */
  shiftSide?: 'left' | 'right' | null;
  /** Hindi tracks: label each key with what it types in this layout. */
  hindiLayout?: HindiLayout;
  /** Keys introduced on this screen (outlined). Course key ids. */
  focusKeys?: string[];
  /** Hints off: the chart stays, dimmed, without a lit key. */
  quiet?: boolean;
  correctKeys?: string[];
  wrongKeys?: string[];
  onKeyPress?: (key: string) => void;
}

// Keyboard rows with finger assignments (US layout, the exam-centre keyboard)
const rows: KeyFingerData[][] = [
  // Number row
  [
    { char: '`', top: '~', label: '`', finger: 'pinkyL' },
    { char: '1', top: '!', label: '1', finger: 'pinkyL' },
    { char: '2', top: '@', label: '2', finger: 'ringL' },
    { char: '3', top: '#', label: '3', finger: 'midL' },
    { char: '4', top: '$', label: '4', finger: 'indexL' },
    { char: '5', top: '%', label: '5', finger: 'indexL' },
    { char: '6', top: '^', label: '6', finger: 'indexR' },
    { char: '7', top: '&', label: '7', finger: 'indexR' },
    { char: '8', top: '*', label: '8', finger: 'midR' },
    { char: '9', top: '(', label: '9', finger: 'ringR' },
    { char: '0', top: ')', label: '0', finger: 'pinkyR' },
    { char: '-', top: '_', label: '-', finger: 'pinkyR' },
    { char: '=', top: '+', label: '=', finger: 'pinkyR' },
    { char: 'Backspace', label: 'Backspace', finger: 'pinkyR', width: 2.5 },
  ],
  // QWERTY row
  [
    { char: 'Tab', label: 'Tab', finger: 'pinkyL', width: 1.5 },
    { char: 'q', label: 'Q', finger: 'pinkyL' },
    { char: 'w', label: 'W', finger: 'ringL' },
    { char: 'e', label: 'E', finger: 'midL' },
    { char: 'r', label: 'R', finger: 'indexL' },
    { char: 't', label: 'T', finger: 'indexL' },
    { char: 'y', label: 'Y', finger: 'indexR' },
    { char: 'u', label: 'U', finger: 'indexR' },
    { char: 'i', label: 'I', finger: 'midR' },
    { char: 'o', label: 'O', finger: 'ringR' },
    { char: 'p', label: 'P', finger: 'pinkyR' },
    { char: '[', top: '{', label: '[', finger: 'pinkyR' },
    { char: ']', top: '}', label: ']', finger: 'pinkyR' },
    { char: '\\', top: '|', label: '\\', finger: 'pinkyR', width: 1.5 },
  ],
  // Home row (ASDFGHJKL)
  [
    { char: 'Caps', label: 'Caps Lock', finger: 'pinkyL', width: 1.75 },
    { char: 'a', label: 'A', finger: 'pinkyL' },
    { char: 's', label: 'S', finger: 'ringL' },
    { char: 'd', label: 'D', finger: 'midL' },
    { char: 'f', label: 'F', finger: 'indexL' },
    { char: 'g', label: 'G', finger: 'indexL' },
    { char: 'h', label: 'H', finger: 'indexR' },
    { char: 'j', label: 'J', finger: 'indexR' },
    { char: 'k', label: 'K', finger: 'midR' },
    { char: 'l', label: 'L', finger: 'ringR' },
    { char: ';', top: ':', label: ';', finger: 'pinkyR' },
    { char: "'", top: '"', label: "'", finger: 'pinkyR' },
    { char: 'Enter', label: 'Enter', finger: 'pinkyR', width: 2.25 },
  ],
  // Bottom letter row
  [
    { char: 'Shift', label: 'Shift', finger: 'pinkyL', width: 2.25 },
    { char: 'z', label: 'Z', finger: 'pinkyL' },
    { char: 'x', label: 'X', finger: 'ringL' },
    { char: 'c', label: 'C', finger: 'midL' },
    { char: 'v', label: 'V', finger: 'indexL' },
    { char: 'b', label: 'B', finger: 'indexL' },
    { char: 'n', label: 'N', finger: 'indexR' },
    { char: 'm', label: 'M', finger: 'indexR' },
    { char: ',', top: '<', label: ',', finger: 'midR' },
    { char: '.', top: '>', label: '.', finger: 'ringR' },
    { char: '/', top: '?', label: '/', finger: 'pinkyR' },
    { char: 'RShift', label: 'Shift', finger: 'pinkyR', width: 2.75 },
  ],
  // Space bar row
  [
    { char: 'Ctrl', label: 'Ctrl', finger: 'thumb', width: 1.5 },
    { char: 'Win', label: '⊞', finger: 'thumb', width: 1.25 },
    { char: 'Alt', label: 'Alt', finger: 'thumb', width: 1.5 },
    { char: ' ', label: '', finger: 'thumb', width: 6.5 },
    { char: 'RAlt', label: 'Alt', finger: 'thumb', width: 1.5 },
    { char: 'Fn', label: 'Fn', finger: 'thumb', width: 1.25 },
    { char: 'RCtrl', label: 'Ctrl', finger: 'thumb', width: 1.5 },
  ],
];

/** Shifted symbols and the key they sit on. */
const SHIFT_BASE: Record<string, string> = {
  '~': '`', '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6', '&': '7', '*': '8',
  '(': '9', ')': '0', _: '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'",
  '<': ',', '>': '.', '?': '/',
};

/** Names for keys whose id is not their character (legacy names and KeyboardEvent.code). */
const NAMED: Record<string, string> = {
  space: ' ', minus: '-', equal: '=', equals: '=', 'bracket-left': '[', bracketleft: '[',
  'bracket-right': ']', bracketright: ']', backslash: '\\', semicolon: ';', quote: "'",
  comma: ',', period: '.', slash: '/', backtick: '`', backquote: '`', backspace: 'Backspace',
  tab: 'Tab', caps: 'Caps', capslock: 'Caps', enter: 'Enter', shift: 'Shift', shiftleft: 'Shift',
  rshift: 'RShift', shiftright: 'RShift',
};

/**
 * The chart key id for a key name or a typed character, or null. Single
 * characters are looked up as typed first (so ';' stays ';' and ':' maps to
 * ';'), names only afterwards; the old lookup lowercased everything into one
 * table, so a name and a character could collide.
 */
export function chartKeyFor(input: string | null | undefined): string | null {
  if (input === null || input === undefined || input === '') return null;
  if (input.length === 1) {
    if (input === ' ') return ' ';
    const lower = input.toLowerCase();
    if (/^[a-z0-9]$/.test(lower) || "`-=[]\\;',./".includes(lower)) return lower;
    return SHIFT_BASE[input] || null;
  }
  const name = input.toLowerCase();
  if (/^key[a-z]$/.test(name)) return name.slice(3);
  if (/^digit[0-9]$/.test(name)) return name.slice(5);
  return NAMED[name] || null;
}

// Mapped finger zones to soft pastel key caps
const fingerStyles: { [key: string]: { bg: string; border: string; text: string } } = {
  pinkyL: { bg: '#fca5a5', border: '#f87171', text: '#7f1d1d' }, // soft red
  ringL: { bg: '#fed7aa', border: '#fb923c', text: '#7c2d12' }, // soft orange
  midL: { bg: '#bbf7d0', border: '#4ade80', text: '#064e3b' }, // soft green
  indexL: { bg: '#bae6fd', border: '#38bdf8', text: '#0369a1' }, // soft light blue
  indexR: { bg: '#c7d2fe', border: '#818cf8', text: '#312e81' }, // soft medium blue
  midR: { bg: '#e0f2fe', border: '#bae6fd', text: '#0369a1' }, // soft very light blue
  ringR: { bg: '#fef9c3', border: '#fde047', text: '#713f12' }, // soft yellow
  pinkyR: { bg: '#d1fae5', border: '#86efac', text: '#064e3b' }, // soft mint green
  thumb: { bg: '#ffffff', border: '#cbd5e1', text: '#334155' }, // white control keys
};

const EMPTY = { text: '', caret: 0, pendingI: false };
const COMBINING = /^[ऀ-ःऺ-ॏ॑-ॗॢॣ]/;

/** What one US key types in a Hindi layout on an empty line ('' when it types itself). */
function hindiCap(layout: HindiLayout, us: string): string {
  const out = applyHindiKey(layout, EMPTY, '', false, us);
  if (!out || !out.text || out.text === us) return '';
  return COMBINING.test(out.text) ? `◌${out.text}` : out.text;
}

const shiftedOf = (key: KeyFingerData) => key.top || (/^[a-z]$/.test(key.char) ? key.char.toUpperCase() : '');

const KeyboardFingerChart: React.FC<KeyboardFingerChartProps> = ({
  highlightedKey,
  shiftSide,
  hindiLayout,
  focusKeys,
  quiet,
  correctKeys = [],
  wrongKeys = [],
  onKeyPress,
}) => {
  const target = quiet ? null : chartKeyFor(highlightedKey);
  const shiftKey = quiet ? null : shiftSide === 'left' ? 'Shift' : shiftSide === 'right' ? 'RShift' : null;
  const focus = useMemo(() => new Set((focusKeys || []).map((k) => chartKeyFor(k)).filter(Boolean) as string[]), [focusKeys]);

  // Hindi caps: base and Shift layer of every character key.
  const hindi = useMemo(() => {
    if (!hindiLayout || hindiLayout === 'system') return null;
    const map: Record<string, { base: string; shift: string }> = {};
    for (const row of rows) for (const key of row) {
      if (key.char.length !== 1 || key.char === ' ') continue;
      const shifted = shiftedOf(key);
      map[key.char] = { base: hindiCap(hindiLayout, key.char), shift: shifted ? hindiCap(hindiLayout, shifted) : '' };
    }
    return map;
  }, [hindiLayout]);

  let label = 'Keyboard';
  if (target) {
    const name = target === ' ' ? 'Space' : target.length === 1 ? target.toUpperCase() : target;
    label = `Keyboard. Next key ${name}${shiftSide ? `, hold ${shiftSide} Shift` : ''}`;
  }

  return (
    <div className={`keyboard-finger-chart-container${quiet ? ' is-quiet' : ''}${hindi ? ' is-hindi' : ''}`}>
      <div className="chart-wrapper">
        <div className="keyboard-chart" role="img" aria-label={label}>
          {rows.map((row, rowIdx) => (
            <div key={rowIdx} className="chart-row">
              {row.map((key) => {
                const isActive = target === key.char || shiftKey === key.char;
                const isCorrect = correctKeys.includes(key.char);
                const isWrong = wrongKeys.includes(key.char);
                const fingerStyle = fingerStyles[key.finger] || fingerStyles.thumb;
                const isBottomModifier = key.finger === 'thumb' && key.char !== ' ';

                // Only bottom modifiers (Ctrl, Alt, Win, etc.) are white. Other keys get their mapped finger color.
                let keyBgColor = fingerStyle.bg;
                let keyBorderColor = fingerStyle.border;
                let keyTextColor = fingerStyle.text;
                if (isBottomModifier) {
                  keyBgColor = '#ffffff';
                  keyBorderColor = '#cbd5e1';
                  keyTextColor = '#334155';
                } else if (key.char === ' ') {
                  keyBgColor = '#c7d2fe'; // lavender space bar
                  keyBorderColor = '#818cf8';
                  keyTextColor = '#312e81';
                }

                const hi = hindi ? hindi[key.char] : undefined;
                let content: React.ReactNode;
                if (hi && (hi.base || hi.shift)) {
                  content = (
                    <>
                      <span className="key-hi-shift">{hi.shift}</span>
                      <span className="key-hi-base">{hi.base || key.label}</span>
                      <span className="key-us">{key.label}</span>
                    </>
                  );
                } else if (key.top) {
                  content = (
                    <>
                      <span className="key-top">{key.top}</span>
                      <span>{key.label}</span>
                    </>
                  );
                } else {
                  content = key.label;
                }

                return (
                  <div
                    key={key.char}
                    className={[
                      'chart-key',
                      isActive ? 'active' : '',
                      shiftKey === key.char ? 'is-shift-hold' : '',
                      isCorrect ? 'correct' : '',
                      isWrong ? 'wrong' : '',
                      focus.has(key.char) ? 'is-focus' : '',
                      key.char === 'f' || key.char === 'j' ? 'has-bump' : '',
                      hi ? 'has-hindi' : '',
                    ].filter(Boolean).join(' ')}
                    data-key={key.char === ' ' ? 'space' : key.char}
                    style={{
                      backgroundColor: keyBgColor,
                      border: `1.5px solid ${keyBorderColor}`,
                      color: keyTextColor,
                      flexGrow: key.width ? key.width * 10 : 10,
                      minWidth: 0,
                    }}
                    title={onKeyPress ? key.char : undefined}
                    role={onKeyPress ? 'button' : undefined}
                    tabIndex={onKeyPress ? 0 : undefined}
                    onClick={onKeyPress ? () => onKeyPress(key.char) : undefined}
                    onKeyDown={onKeyPress ? (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onKeyPress(key.char);
                      }
                    } : undefined}
                  >
                    <div className="key-label">{content}</div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(KeyboardFingerChart);

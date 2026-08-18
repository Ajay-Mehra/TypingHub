import React from 'react';
import DOMPurify from 'dompurify';
import './KeyboardFingerChart.css';

interface KeyFingerData {
  char: string;
  displayChar: string;
  finger: string;
  color: string;
  width?: string;
}

interface KeyboardFingerChartProps {
  showLegend?: boolean;
  highlightedKey?: string | null;
  correctKeys?: string[];
  wrongKeys?: string[];
  onKeyPress?: (key: string) => void;
}

const KeyboardFingerChart: React.FC<KeyboardFingerChartProps> = ({
  showLegend = true,
  highlightedKey,
  correctKeys = [],
  wrongKeys = [],
  onKeyPress,
}) => {
  // Neutral grey/white values for standard professional government exam look
  const FINGER_COLORS = {
    pinkyL: '#cbd5e1',
    ringL: '#cbd5e1',
    midL: '#cbd5e1',
    indexL: '#cbd5e1',
    indexR: '#cbd5e1',
    midR: '#cbd5e1',
    ringR: '#cbd5e1',
    pinkyR: '#cbd5e1',
    thumb: '#cbd5e1',
  };

  // Keyboard rows with finger assignments
  const rows: KeyFingerData[][] = [
    // Number row
    [
      { char: '`', displayChar: '~<br>`', finger: 'pinkyL', color: FINGER_COLORS.pinkyL },
      { char: '1', displayChar: '!<br>1', finger: 'pinkyL', color: FINGER_COLORS.pinkyL },
      { char: '2', displayChar: '@<br>2', finger: 'ringL', color: FINGER_COLORS.ringL },
      { char: '3', displayChar: '#<br>3', finger: 'midL', color: FINGER_COLORS.midL },
      { char: '4', displayChar: '$<br>4', finger: 'indexL', color: FINGER_COLORS.indexL },
      { char: '5', displayChar: '%<br>5', finger: 'indexL', color: FINGER_COLORS.indexL },
      { char: '6', displayChar: '^<br>6', finger: 'indexR', color: FINGER_COLORS.indexR },
      { char: '7', displayChar: '&<br>7', finger: 'indexR', color: FINGER_COLORS.indexR },
      { char: '8', displayChar: '*<br>8', finger: 'midR', color: FINGER_COLORS.midR },
      { char: '9', displayChar: '(<br>9', finger: 'ringR', color: FINGER_COLORS.ringR },
      { char: '0', displayChar: ')<br>0', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: '-', displayChar: '_<br>-', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: '=', displayChar: '+<br>=', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: 'Backspace', displayChar: 'Backspace', finger: 'pinkyR', color: FINGER_COLORS.pinkyR, width: '2.5' },
    ],
    // QWERTY row
    [
      { char: 'Tab', displayChar: 'Tab', finger: 'pinkyL', color: FINGER_COLORS.pinkyL, width: '1.5' },
      { char: 'q', displayChar: 'Q', finger: 'pinkyL', color: FINGER_COLORS.pinkyL },
      { char: 'w', displayChar: 'W', finger: 'ringL', color: FINGER_COLORS.ringL },
      { char: 'e', displayChar: 'E', finger: 'midL', color: FINGER_COLORS.midL },
      { char: 'r', displayChar: 'R', finger: 'indexL', color: FINGER_COLORS.indexL },
      { char: 't', displayChar: 'T', finger: 'indexL', color: FINGER_COLORS.indexL },
      { char: 'y', displayChar: 'Y', finger: 'indexR', color: FINGER_COLORS.indexR },
      { char: 'u', displayChar: 'U', finger: 'indexR', color: FINGER_COLORS.indexR },
      { char: 'i', displayChar: 'I', finger: 'midR', color: FINGER_COLORS.midR },
      { char: 'o', displayChar: 'O', finger: 'ringR', color: FINGER_COLORS.ringR },
      { char: 'p', displayChar: 'P', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: '[', displayChar: '{<br>[', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: ']', displayChar: '}<br>]', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: '\\', displayChar: '|<br>\\', finger: 'pinkyR', color: FINGER_COLORS.pinkyR, width: '1.5' },
    ],
    // Home row (ASDFGHJKL)
    [
      { char: 'Caps', displayChar: 'Caps Lock', finger: 'pinkyL', color: FINGER_COLORS.pinkyL, width: '1.75' },
      { char: 'a', displayChar: 'A', finger: 'pinkyL', color: FINGER_COLORS.pinkyL },
      { char: 's', displayChar: 'S', finger: 'ringL', color: FINGER_COLORS.ringL },
      { char: 'd', displayChar: 'D', finger: 'midL', color: FINGER_COLORS.midL },
      { char: 'f', displayChar: 'F', finger: 'indexL', color: FINGER_COLORS.indexL },
      { char: 'g', displayChar: 'G', finger: 'indexL', color: FINGER_COLORS.indexL },
      { char: 'h', displayChar: 'H', finger: 'indexR', color: FINGER_COLORS.indexR },
      { char: 'j', displayChar: 'J', finger: 'indexR', color: FINGER_COLORS.indexR },
      { char: 'k', displayChar: 'K', finger: 'midR', color: FINGER_COLORS.midR },
      { char: 'l', displayChar: 'L', finger: 'ringR', color: FINGER_COLORS.ringR },
      { char: ';', displayChar: ':<br>;', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: "'", displayChar: '"<br>\'', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: 'Enter', displayChar: 'Enter', finger: 'pinkyR', color: FINGER_COLORS.pinkyR, width: '2.25' },
    ],
    // Bottom letter row
    [
      { char: 'Shift', displayChar: 'Shift', finger: 'pinkyL', color: FINGER_COLORS.pinkyL, width: '2.25' },
      { char: 'z', displayChar: 'Z', finger: 'pinkyL', color: FINGER_COLORS.pinkyL },
      { char: 'x', displayChar: 'X', finger: 'ringL', color: FINGER_COLORS.ringL },
      { char: 'c', displayChar: 'C', finger: 'midL', color: FINGER_COLORS.midL },
      { char: 'v', displayChar: 'V', finger: 'indexL', color: FINGER_COLORS.indexL },
      { char: 'b', displayChar: 'B', finger: 'indexL', color: FINGER_COLORS.indexL },
      { char: 'n', displayChar: 'N', finger: 'indexR', color: FINGER_COLORS.indexR },
      { char: 'm', displayChar: 'M', finger: 'indexR', color: FINGER_COLORS.indexR },
      { char: ',', displayChar: '&lt;<br>,', finger: 'midR', color: FINGER_COLORS.midR },
      { char: '.', displayChar: '&gt;<br>.', finger: 'ringR', color: FINGER_COLORS.ringR },
      { char: '/', displayChar: '?<br>/', finger: 'pinkyR', color: FINGER_COLORS.pinkyR },
      { char: 'RShift', displayChar: 'Shift', finger: 'pinkyR', color: FINGER_COLORS.pinkyR, width: '2.75' },
    ],
    // Space bar row
    [
      { char: 'Ctrl', displayChar: 'Ctrl', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.5' },
      { char: 'Win', displayChar: '⊞', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.25' },
      { char: 'Alt', displayChar: 'Alt', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.5' },
      { char: ' ', displayChar: '', finger: 'thumb', color: '#f1f5f9', width: '6.5' },
      { char: 'RAlt', displayChar: 'Alt', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.5' },
      { char: 'Fn', displayChar: 'Fn', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.25' },
      { char: 'RCtrl', displayChar: 'Ctrl', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.5' },
    ],
  ];

  // Helper to normalize key labels to match data structures
  const getNormalizedKey = (keyId: string | null | undefined): string | null => {
    if (!keyId) return null;
    const map: { [key: string]: string } = {
      'minus': '-',
      'equals': '=',
      'bracket-left': '[',
      'bracket-right': ']',
      'backslash': '\\',
      'semicolon': ';',
      'quote': "'",
      'comma': ',',
      'period': '.',
      'slash': '/',
      'backtick': '`',
      'space': ' '
    };
    return map[keyId.toLowerCase()] || keyId.toLowerCase();
  };

  // Extract active finger for the highlighted key
  const activeFinger = (() => {
    if (!highlightedKey) return null;
    const targetChar = getNormalizedKey(highlightedKey);
    for (const row of rows) {
      const match = row.find(k => k.char.toLowerCase() === targetChar);
      if (match) return match.finger;
    }
    return null;
  })();

  return (
    <div className="keyboard-finger-chart-container">
      <div className="chart-wrapper">
        <div className="keyboard-chart">
          {rows.map((row, rowIdx) => (
            <div key={rowIdx} className="chart-row">
              {row.map((key, keyIdx) => {
                const normalizedTarget = getNormalizedKey(highlightedKey);
                const isActive = normalizedTarget === key.char.toLowerCase();
                const isCorrect = correctKeys.includes(key.char);
                const isWrong = wrongKeys.includes(key.char);

                // Mapped finger zones to premium, soft pastel color caps matching the user's uploaded layout image
                const fingerStyles: { [key: string]: { bg: string, border: string, text: string } } = {
                  pinkyL: { bg: '#fca5a5', border: '#f87171', text: '#7f1d1d' }, // soft red
                  ringL:  { bg: '#fed7aa', border: '#fb923c', text: '#7c2d12' }, // soft orange
                  midL:   { bg: '#bbf7d0', border: '#4ade80', text: '#064e3b' }, // soft green
                  indexL: { bg: '#bae6fd', border: '#38bdf8', text: '#0369a1' }, // soft light blue
                  indexR: { bg: '#c7d2fe', border: '#818cf8', text: '#312e81' }, // soft medium blue
                  midR:   { bg: '#e0f2fe', border: '#bae6fd', text: '#0369a1' }, // soft very light blue
                  ringR:  { bg: '#fef9c3', border: '#fde047', text: '#713f12' }, // soft yellow
                  pinkyR: { bg: '#d1fae5', border: '#86efac', text: '#064e3b' }, // soft mint green
                  thumb:  { bg: '#ffffff', border: '#cbd5e1', text: '#334155' }  // pure white for control keys
                };

                const fingerStyle = fingerStyles[key.finger] || fingerStyles.thumb;
                const isBottomModifier = key.finger === 'thumb' && key.char !== ' ';
                
                // Only bottom modifiers (Ctrl, Alt, Win, etc.) are white. Other keys get their mapped finger color.
                let keyBgColor = fingerStyle.bg;
                let keyBorderColor = fingerStyle.border;
                let keyTextColor = fingerStyle.text;

                if (isBottomModifier) {
                  keyBgColor = '#ffffff'; // White bottom modifier keys
                  keyBorderColor = '#cbd5e1';
                  keyTextColor = '#334155';
                } else if (key.char === ' ') {
                  keyBgColor = '#c7d2fe'; // Lavender space bar matching image
                  keyBorderColor = '#818cf8';
                  keyTextColor = '#312e81';
                }

                return (
                  <div
                    key={`${rowIdx}-${keyIdx}`}
                    className={`chart-key${isActive ? ' active' : ''}${isCorrect ? ' correct' : ''}${isWrong ? ' wrong' : ''}`}
                    style={{
                      backgroundColor: keyBgColor,
                      border: `1.5px solid ${keyBorderColor}`,
                      color: keyTextColor,
                      flexGrow: key.width ? parseFloat(key.width) * 10 : 10,
                      minWidth: 0,
                    }}
                    title={key.char}
                    role={onKeyPress ? 'button' : undefined}
                    tabIndex={onKeyPress ? 0 : undefined}
                    onClick={() => onKeyPress?.(key.char)}
                    onKeyDown={event => {
                      if (onKeyPress && (event.key === 'Enter' || event.key === ' ')) {
                        event.preventDefault();
                        onKeyPress(key.char);
                      }
                    }}
                  >
                    <div className="key-label" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(key.displayChar) }} />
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

export default KeyboardFingerChart;

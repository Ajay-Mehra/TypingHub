import React from 'react';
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
  // Finger color mapping
  const FINGER_COLORS = {
    pinkyL: '#E74C3C',    // Red
    ringL: '#F39C12',     // Orange
    midL: '#F1C40F',      // Yellow
    indexL: '#2ECC71',    // Green
    indexR: '#3498DB',    // Blue
    midR: '#9B59B6',      // Purple
    ringR: '#1ABC9C',     // Teal
    pinkyR: '#E91E63',    // Pink
    thumb: '#B0BEC5',     // Gray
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
      { char: ' ', displayChar: '', finger: 'thumb', color: FINGER_COLORS.thumb, width: '6.5' },
      { char: 'RAlt', displayChar: 'Alt', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.5' },
      { char: 'Fn', displayChar: 'Fn', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.25' },
      { char: 'RCtrl', displayChar: 'Ctrl', finger: 'thumb', color: FINGER_COLORS.thumb, width: '1.5' },
    ],
  ];

  return (
    <div className="keyboard-finger-chart-container">
      <div className="chart-wrapper">
        <div className="keyboard-chart">
          {rows.map((row, rowIdx) => (
            <div key={rowIdx} className="chart-row">
              {row.map((key, keyIdx) => {
                const isActive = highlightedKey === key.char;
                const isCorrect = correctKeys.includes(key.char);
                const isWrong = wrongKeys.includes(key.char);

                return (
                  <div
                    key={`${rowIdx}-${keyIdx}`}
                    className={`chart-key${isActive ? ' active' : ''}${isCorrect ? ' correct' : ''}${isWrong ? ' wrong' : ''}`}
                    style={{
                      backgroundColor: '#f8fafc',
                      border: `1px solid ${key.color}`,
                      color: '#111827',
                      flexGrow: key.width ? parseInt(key.width) * 10 : 10,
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
                    <div className="key-label" dangerouslySetInnerHTML={{ __html: key.displayChar }} />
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

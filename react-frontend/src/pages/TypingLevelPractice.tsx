import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

interface TypingLevel {
  level: number;
  title: string;
  content: string;
}

interface KeyboardKey {
  label: string;
  color: string;
  wide?: boolean;
  extraWide?: boolean;
}

// Keyboard layout and color coding
const keyboardRows: KeyboardKey[][] = [
  [
    { label: '`', color: '#b2ebf2' }, { label: '1', color: '#b2ebf2' }, { label: '2', color: '#b2ebf2' }, { label: '3', color: '#b2ebf2' }, { label: '4', color: '#b2ebf2' }, { label: '5', color: '#ffe082' }, { label: '6', color: '#ffe082' }, { label: '7', color: '#ffccbc' }, { label: '8', color: '#ffccbc' }, { label: '9', color: '#b39ddb' }, { label: '0', color: '#b39ddb' }, { label: '-', color: '#b2ebf2' }, { label: '=', color: '#b2ebf2' }, { label: 'delete', color: '#80deea', wide: true }
  ],
  [
    { label: 'tab', color: '#80deea', wide: true }, { label: 'Q', color: '#b2ebf2' }, { label: 'W', color: '#b2ebf2' }, { label: 'E', color: '#ffe082' }, { label: 'R', color: '#ffe082' }, { label: 'T', color: '#ffe082' }, { label: 'Y', color: '#ffccbc' }, { label: 'U', color: '#ffccbc' }, { label: 'I', color: '#b39ddb' }, { label: 'O', color: '#b39ddb' }, { label: 'P', color: '#b2ebf2' }, { label: '[', color: '#b2ebf2' }, { label: ']', color: '#b2ebf2' }, { label: '\\', color: '#80deea', wide: true }
  ],
  [
    { label: 'caps lock', color: '#80deea', wide: true }, { label: 'A', color: '#b2ebf2' }, { label: 'S', color: '#b2ebf2' }, { label: 'D', color: '#ffe082' }, { label: 'F', color: '#ffe082' }, { label: 'G', color: '#ffe082' }, { label: 'H', color: '#ffccbc' }, { label: 'J', color: '#ffccbc' }, { label: 'K', color: '#b39ddb' }, { label: 'L', color: '#b39ddb' }, { label: ';', color: '#b2ebf2' }, { label: "'", color: '#b2ebf2' }, { label: '', color: '#b2ebf2' }, { label: 'enter', color: '#80deea', wide: true }
  ],
  [
    { label: 'shift', color: '#80deea', wide: true }, { label: 'Z', color: '#b2ebf2' }, { label: 'X', color: '#b2ebf2' }, { label: 'C', color: '#ffe082' }, { label: 'V', color: '#ffe082' }, { label: 'B', color: '#ffe082' }, { label: 'N', color: '#ffccbc' }, { label: 'M', color: '#ffccbc' }, { label: ',', color: '#b39ddb' }, { label: '.', color: '#b39ddb' }, { label: '/', color: '#b2ebf2' }, { label: 'shift', color: '#80deea', wide: true }
  ],
  [
    { label: 'space', color: '#a5d6a7', wide: true, extraWide: true }
  ]
];

const keyStyleBase: React.CSSProperties = {
  padding: '18px 22px',
  borderRadius: 8,
  background: '#f3f3f3',
  border: '1.5px solid #bbb',
  fontSize: 22,
  minWidth: 40,
  textAlign: 'center',
  boxShadow: '0 2px 8px #0001',
  userSelect: 'none',
  margin: 4,
  display: 'inline-block',
  transition: 'background 0.2s, box-shadow 0.2s',
};

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const TypingLevelPractice: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const level: TypingLevel = location.state?.level;
  // Starts EMPTY. Seeding this with `level.content` meant the practice box
  // already contained the full answer before the user pressed a key, so the
  // exercise showed 100% complete and taught nothing.
  const [userInput, setUserInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(60); // 1 min default
  const editableRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Countdown driven by the wall clock rather than a chained setTimeout.
  // Each `setTimeout(..., 1000)` link added its own scheduling latency, so the
  // "1 minute" drill actually ran noticeably long.
  useEffect(() => {
    if (!isRunning || startTime === null) return;

    const tick = () => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, 60 - elapsed);
      setTimeLeft(remaining);
      if (remaining === 0) setIsRunning(false);
    };

    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [isRunning, startTime]);

  useEffect(() => {
    // Reset to an empty box when the level changes — not to the level's text.
    setUserInput('');
    setTimeLeft(60);
    setIsRunning(false);
    setStartTime(null);
  }, [level]);

  if (!level) {
    return <div style={{ padding: 32 }}>No level data found.</div>;
  }

  // Highlight logic rendered as React nodes (no innerHTML injection)
  const getHighlightedChars = () => {
    const chars = level.content.split('');
    const typed = userInput.split('');
    return chars.map((c, i) => {
      let style: React.CSSProperties = { fontSize: 24 };
      if (typed[i] === undefined) {
        style = { ...style, color: '#aaa' };
      } else if (typed[i] === c) {
        style = { ...style, background: '#c8e6c9', color: '#222' };
      } else {
        style = { ...style, background: '#ffcdd2', color: '#b71c1c' };
      }

      return (
        <span
          key={`${c}-${i}`}
          style={{
            ...style,
            whiteSpace: c === ' ' ? 'pre' : 'normal'
          }}
        >
          {c === ' ' ? '\u00A0' : c}
        </span>
      );
    });
  };

  // Handle user typing
  const handleInput = (nextValue: string) => {
    if (!isRunning) return;
    // The box holds only what was typed, capped at the passage length. It used
    // to be padded with spaces to the full length, so after the first key the
    // caret jumped to the end, every later key was cut off, and the untyped
    // rest of the passage was painted as typed (letters red, spaces green).
    setUserInput(nextValue.slice(0, level.content.length));
  };

  // Control handlers
  const handleStart = () => {
    // Clear the box — starting a drill pre-filled with the answer made the
    // exercise pointless and reported instant completion.
    setUserInput('');
    setStartTime(Date.now());
    setIsRunning(true);
    setTimeLeft(60);
    // Keys go to the textarea; focusing the display box above it dropped them.
    setTimeout(() => (inputRef.current || editableRef.current)?.focus(), 100);
  };
  const handlePause = () => setIsRunning(false);
  const handleResume = () => {
    // Shift the start instant forward by the paused duration so the countdown
    // does not silently consume the break.
    setStartTime((prev) => (prev === null ? Date.now() : Date.now() - (60 - timeLeft) * 1000));
    setIsRunning(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };
  const handleRestart = () => {
    setUserInput('');
    setIsRunning(false);
    setTimeLeft(60);
    setStartTime(null);
    setTimeout(() => editableRef.current?.focus(), 100);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', padding: '0 16px', margin: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', boxSizing: 'border-box', zoom: '0.9' }}>
      <Helmet>
        <title>{`Level Practice: ${level.title} — TypingHub`}</title>
        <meta name="description" content={`Practice keyboard typing level: ${level.title}. Step-by-step touch typing interactive guide with key highlights.`} />
        <link rel="canonical" href="https://typinghub.in/typing-level-practice" />
      </Helmet>
      <div style={{ maxWidth: 1100, width: '100%', margin: '32px auto', background: '#fff', borderRadius: 18, boxShadow: '0 4px 32px #0002', padding: 'clamp(16px, 4vw, 40px)', minHeight: 540, display: 'flex', flexDirection: 'column', alignItems: 'center', boxSizing: 'border-box' }}>
        {/* Timer and Progress */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 26, color: '#1976d2', letterSpacing: 1 }}>⏰ {formatTime(timeLeft)}</div>
          <div style={{ width: 220, height: 12, background: '#e3e3e3', borderRadius: 8, overflow: 'hidden', marginLeft: 16 }}>
            <div style={{ width: `${(timeLeft / 60) * 100}%`, height: '100%', background: '#1976d2', transition: 'width 0.3s' }} />
          </div>
        </div>
        {/* ContentEditable Typing Area */}
        <div style={{ position: 'relative', width: '100%', marginBottom: 32 }}>
          <div
            ref={editableRef}
            contentEditable={false}
            suppressContentEditableWarning
            spellCheck={false}
            tabIndex={0}
            style={{
              width: '100%',
              minHeight: 110,
              fontSize: 24,
              padding: 18,
              borderRadius: 12,
              border: '2px solid #b0bec5',
              background: 'transparent',
              color: '#222',
              fontWeight: 500,
              boxShadow: '0 2px 8px #0001',
              outline: isRunning ? '2px solid #1976d2' : 'none',
              cursor: isRunning ? 'text' : 'not-allowed',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              zIndex: 3,
              transition: 'border 0.2s',
            }}
          >
            {getHighlightedChars()}
          </div>
          <textarea
            ref={inputRef}
            value={userInput}
            onChange={(e) => handleInput(e.target.value)}
            disabled={!isRunning}
            spellCheck={false}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              minHeight: 110,
              fontSize: 24,
              padding: 18,
              borderRadius: 12,
              border: '2px solid transparent',
              background: 'transparent',
              color: 'transparent',
              caretColor: '#1976d2',
              resize: 'none',
              outline: 'none',
              zIndex: 4,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}
            onPaste={e => e.preventDefault()}
            onDrop={e => e.preventDefault()}
          />
        </div>
        {/* Virtual Keyboard */}
        <div style={{ width: '100%', background: '#f8f8fa', borderRadius: 14, boxShadow: '0 2px 8px #0001', padding: 18, marginBottom: 28, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontWeight: 600, fontSize: 18, marginBottom: 10, color: '#1976d2', letterSpacing: 1 }}>Virtual Keyboard</div>
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: 4
          }}>
            {keyboardRows.map((row, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 2 }}>
                {row.map((key, j) => (
                  <kbd
                    key={key.label + j}
                    style={{
                      ...keyStyleBase,
                      background: key.color,
                      minWidth: key.extraWide ? 340 : key.wide ? 90 : 44,
                      width: key.extraWide ? 340 : key.wide ? 90 : 44,
                      fontWeight: key.label === 'space' ? 700 : 500,
                      fontSize: key.label.length > 2 ? 16 : 22,
                      textTransform: key.label.length === 1 ? 'uppercase' : 'none',
                      boxShadow: '0 2px 8px #0001',
                    }}
                  >
                    {key.label}
                  </kbd>
                ))}
              </div>
            ))}
          </div>
        </div>
        {/* Control Buttons */}
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginBottom: 8, width: '100%' }}>
          <button onClick={() => navigate(-1)} style={btnStyleBack}>
            &larr; Back
          </button>
          {!isRunning && <button onClick={handleStart} style={btnStylePrimary}>Start</button>}
          {isRunning && <button onClick={handlePause} style={btnStylePrimary}>Pause</button>}
          {!isRunning && startTime && <button onClick={handleResume} style={btnStylePrimary}>Resume</button>}
          {(isRunning || (!isRunning && startTime)) && <button onClick={handleRestart} style={btnStyleSecondary}>Restart</button>}
        </div>
      </div>
      
      {/* Practice Guidelines Card */}
      <div style={{
        maxWidth: 1100,
        width: '100%',
        margin: '0 auto 40px auto',
        background: '#fff',
        borderRadius: 18,
        boxShadow: '0 4px 32px rgba(0,0,0,0.05)',
        padding: 'clamp(20px, 4vw, 40px)',
        boxSizing: 'border-box',
        textAlign: 'left'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b', marginBottom: '14px', borderBottom: '2px solid #1976d2', paddingBottom: '8px', marginTop: 0, textAlign: 'center' }}>
          Touch Typing Guidelines &amp; Muscle Memory Training
        </h2>
        <p style={{ lineHeight: '1.6', color: '#475569', marginBottom: '16px', fontSize: '14px' }}>
          Welcome to the touch typing practice zone. Touch typing is the ability to type without looking at the keyboard, relying entirely on muscle memory. This practice module highlights keys dynamically to guide your fingers to the correct starting positions. Mastering touch typing involves understanding how finger placement dictates typing speed and stability.
        </p>
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '20px 0 10px 0' }}>Finger Placement Rules</h3>
        <ul style={{ paddingLeft: '20px', color: '#475569', lineHeight: '1.6', fontSize: '14px', margin: '0 0 16px 0' }}>
          <li style={{ marginBottom: '8px' }}>
            <strong>The Home Row Anchor:</strong> Always keep your fingers anchored on the middle row (A-S-D-F for the left hand and J-K-L-; for the right hand). Look for the small tactile bumps on the <strong>F</strong> and <strong>J</strong> keys. Your index fingers should feel these bumps to anchor your hands without looking down.
          </li>
          <li style={{ marginBottom: '8px' }}>
            <strong>Keystroke Movement Path:</strong> When reaching for keys on the top row (Q-W-E-R-T-Y-U-I-O-P) or bottom row (Z-X-C-V-B-N-M), slide the corresponding finger up or down along its path and return it immediately to the home row anchor point.
          </li>
          <li style={{ marginBottom: '8px' }}>
            <strong>Thumb Spacebar Actuation:</strong> Use either thumb exclusively for pressing the spacebar. We recommend standardizing on one thumb (usually the dominant hand's thumb) to establish a regular typing rhythm.
          </li>
        </ul>
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '20px 0 10px 0' }}>How to Build Consistency</h3>
        <p style={{ lineHeight: '1.6', color: '#475569', margin: 0, fontSize: '14px' }}>
          During early levels, accuracy is far more important than raw speed. Your brain builds stronger motor connections when you type slowly and accurately than when you type fast with mistakes. Rest your wrists on a comfortable pad, sit straight, and keep your elbows at a 90-degree angle to avoid hand strain and maintain stamina during longer practice sessions.
        </p>
      </div>
    </div>
  );
};

const btnStylePrimary: React.CSSProperties = {
  padding: '12px 32px',
  borderRadius: 8,
  background: 'linear-gradient(90deg, #1976d2 60%, #64b5f6 100%)',
  color: '#fff',
  border: 'none',
  fontWeight: 700,
  fontSize: 18,
  cursor: 'pointer',
  boxShadow: '0 2px 8px #0001',
  transition: 'background 0.2s',
};
const btnStyleSecondary: React.CSSProperties = {
  padding: '12px 32px',
  borderRadius: 8,
  background: 'linear-gradient(90deg, #b0bec5 60%, #90caf9 100%)',
  color: '#222',
  border: 'none',
  fontWeight: 700,
  fontSize: 18,
  cursor: 'pointer',
  boxShadow: '0 2px 8px #0001',
  transition: 'background 0.2s',
};
const btnStyleBack: React.CSSProperties = {
  padding: '12px 32px',
  borderRadius: 8,
  background: '#fff',
  color: '#1976d2',
  border: '2px solid #1976d2',
  fontWeight: 700,
  fontSize: 18,
  cursor: 'pointer',
  boxShadow: '0 2px 8px #0001',
  transition: 'background 0.2s',
};

export default TypingLevelPractice; 
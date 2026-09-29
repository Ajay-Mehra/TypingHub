import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faPause, faKeyboard, faHandPaper, faRedo } from '@fortawesome/free-solid-svg-icons';
import handsOverlayImg from '../../assets/hands-overlay.png';
import './TouchTypingSimulator.css';

const DEMO_TEXT = "Touch typing builds muscle memory. Rest your fingers on the Home Row (ASDF & JKL;), keep your wrists floated, and focus on accuracy over speed. Let's practice now!";

const KEY_FINGER_MAP: { [key: string]: string } = {
  // Left Hand
  'q': 'pinkyL', 'a': 'pinkyL', 'z': 'pinkyL', '1': 'pinkyL', '`': 'pinkyL', '~': 'pinkyL', '!': 'pinkyL',
  'w': 'ringL', 's': 'ringL', 'x': 'ringL', '2': 'ringL', '@': 'ringL',
  'e': 'midL', 'd': 'midL', 'c': 'midL', '3': 'midL', '#': 'midL',
  'r': 'indexL', 'f': 'indexL', 'v': 'indexL', '4': 'indexL', '$': 'indexL',
  't': 'indexL', 'g': 'indexL', 'b': 'indexL', '5': 'indexL', '%': 'indexL',
  // Right Hand
  'y': 'indexR', 'h': 'indexR', 'n': 'indexR', '6': 'indexR', '^': 'indexR',
  'u': 'indexR', 'j': 'indexR', 'm': 'indexR', '7': 'indexR', '&': 'indexR',
  'i': 'midR', 'k': 'midR', ',': 'midR', '8': 'midR', '*': 'midR', '<': 'midR',
  'o': 'ringR', 'l': 'ringR', '.': 'ringR', '9': 'ringR', '(': 'ringR', '>': 'ringR',
  'p': 'pinkyR', ';': 'pinkyR', '/': 'pinkyR', '0': 'pinkyR', ')': 'pinkyR', '-': 'pinkyR', '_': 'pinkyR',
  '=': 'pinkyR', '+': 'pinkyR', '[': 'pinkyR', '{': 'pinkyR', ']': 'pinkyR', '}': 'pinkyR',
  ':': 'pinkyR', "'": 'pinkyR', '"': 'pinkyR', '?': 'pinkyR', '\\': 'pinkyR', '|': 'pinkyR',
  // Space
  ' ': 'thumb'
};

const FINGER_DETAILS: { [key: string]: { name: string; color: string; left: string; top: string } } = {
  pinkyL: { name: 'Left Pinky', color: '#E74C3C', left: '9.3%', top: '27.5%' },
  ringL: { name: 'Left Ring', color: '#F39C12', left: '16.3%', top: '15.5%' },
  midL: { name: 'Left Middle', color: '#F1C40F', left: '23.3%', top: '10.5%' },
  indexL: { name: 'Left Index', color: '#2ECC71', left: '30.3%', top: '12.5%' },
  thumb: { name: 'Thumb', color: '#B0BEC5', left: '35.5%', top: '39.5%' }, // fallback to thumbL position
  indexR: { name: 'Right Index', color: '#3498DB', left: '67.3%', top: '12.5%' },
  midR: { name: 'Right Middle', color: '#9B59B6', left: '74.3%', top: '10.5%' },
  ringR: { name: 'Right Ring', color: '#1ABC9C', left: '81.3%', top: '15.5%' },
  pinkyR: { name: 'Right Pinky', color: '#E91E63', left: '88.3%', top: '27.5%' }
};

const TouchTypingSimulator: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(!document.hidden);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const nextChar = DEMO_TEXT[currentIndex] || '';
  const activeFingerKey = KEY_FINGER_MAP[nextChar.toLowerCase()] || 'thumb';
  
  // Decide which dot to activate
  const activeFingerName = activeFingerKey === 'thumb' ? 'thumb' : activeFingerKey;

  useEffect(() => {
    const onVisibilityChange = () => setIsPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting));
    if (containerRef.current) observer.observe(containerRef.current);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (isPlaying && isVisible && isPageVisible) {
      const delay = nextChar === ' ' || nextChar === '.' || nextChar === ',' ? 500 : 220;
      timerRef.current = setTimeout(() => {
        setTypedText(prev => prev + nextChar);
        setCurrentIndex(prev => {
          if (prev + 1 >= DEMO_TEXT.length) {
            setTypedText('');
            return 0;
          }
          return prev + 1;
        });
      }, delay);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentIndex, isPlaying, nextChar, isVisible, isPageVisible]);

  const handleTogglePlay = () => {
    setIsPlaying(prev => !prev);
  };

  const handleReset = () => {
    setTypedText('');
    setCurrentIndex(0);
    setIsPlaying(true);
  };

  return (
    <div className="typing-simulator-container" ref={containerRef}>
      <div className="simulator-header">
        <div className="simulator-title-group">
          <FontAwesomeIcon icon={faKeyboard} className="simulator-icon" />
          <h3>Interactive Finger Guide Simulator</h3>
        </div>
        <div className="simulator-controls">
          <button className="sim-btn" onClick={handleTogglePlay} title={isPlaying ? 'Pause Demo' : 'Play Demo'}>
            <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} />
          </button>
          <button className="sim-btn" onClick={handleReset} title="Reset Simulation">
            <FontAwesomeIcon icon={faRedo} />
          </button>
        </div>
      </div>

      <div className="simulator-grid">
        {/* Left Side: Live Typing Screen */}
        <div className="simulator-screen">
          <div className="screen-label">Live Practice Visualizer</div>
          <div className="screen-content">
            <span className="text-typed">{typedText}</span>
            <span className="text-cursor">|</span>
            <span className="text-remaining">{DEMO_TEXT.slice(currentIndex)}</span>
          </div>
          <div className="screen-footer">
            {nextChar && (
              <div className="key-hint">
                Next Key: <span className="hint-badge">{nextChar === ' ' ? 'Space' : nextChar}</span>
                Finger: <span className="hint-badge font-accent" style={{ background: FINGER_DETAILS[activeFingerName]?.color + '18', color: FINGER_DETAILS[activeFingerName]?.color }}>
                  {FINGER_DETAILS[activeFingerName]?.name || 'Thumb'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Hand Guide Visual */}
        <div className="simulator-hands-guide">
          <div className="hands-wrapper">
            <img src={handsOverlayImg} className="sim-hands-img" alt="Hands Alignment Guide" width={1224} height={588} loading="lazy" decoding="async" />
            
            {/* Pulsing Dot Indicators */}
            {Object.entries(FINGER_DETAILS).map(([key, details]) => {
              const isActive = (key === activeFingerName) || 
                               (activeFingerName === 'thumb' && (key === 'thumb'));
              
              // Handle thumb specific left/right positioning overlay
              const dotsToRender = [];
              if (key === 'thumb') {
                dotsToRender.push({ id: 'thumbL', left: '35.5%', top: '39.5%' });
                dotsToRender.push({ id: 'thumbR', left: '61.5%', top: '39.5%' });
              } else {
                dotsToRender.push({ id: key, left: details.left, top: details.top });
              }

              return dotsToRender.map(dot => (
                <div
                  key={dot.id}
                  className={`sim-finger-dot ${isActive ? 'active' : ''}`}
                  style={{
                    left: dot.left,
                    top: dot.top,
                    backgroundColor: details.color,
                    boxShadow: isActive ? `0 0 0 10px ${details.color}33` : 'none',
                    '--pulse-color': details.color
                  } as React.CSSProperties}
                />
              ));
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TouchTypingSimulator;

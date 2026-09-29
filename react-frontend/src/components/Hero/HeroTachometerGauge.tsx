import React, { useState, useEffect, useRef, useCallback } from 'react';
import './HeroTachometerGauge.css';

/**
 * HeroTachometerGauge — Interactive Sports-Car Style WPM Tachometer
 * 
 * Features:
 * - 240-degree dial arc with exam qualification zones (SSC, RRB, High Court).
 * - Snappy needle physics with realistic sports-car tachometer revving.
 * - Real-time keyboard listener: typing ANY keys revs the engine!
 * - Clickable "Test Rev" for instant tactile feedback.
 * - 100% compact: zero change to hero section height.
 */

const MAX_WPM = 100;
const START_ANGLE = 150; // degrees
const SWEEP_ANGLE = 240; // degrees
const END_ANGLE = START_ANGLE + SWEEP_ANGLE; // 390 degrees

export const HeroTachometerGauge: React.FC = () => {
  const [wpm, setWpm] = useState<number>(0);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [tierLabel, setTierLabel] = useState<string>('TYPE ANY KEY');
  const [tierColor, setTierColor] = useState<string>('#2563eb');
  
  const keyTimestamps = useRef<number[]>([]);
  const decayTimer = useRef<number | null>(null);
  const decayInterval = useRef<number | null>(null);

  // Convert WPM (0 - 100) to needle rotation angle (degrees)
  const clampWpm = Math.min(Math.max(wpm, 0), MAX_WPM);
  const needleAngle = START_ANGLE + (clampWpm / MAX_WPM) * SWEEP_ANGLE;

  // Calculate tier status based on current WPM
  const updateTier = useCallback((speed: number) => {
    if (speed <= 0) {
      setTierLabel('TYPE ANY KEY');
      setTierColor('#2563eb');
    } else if (speed < 30) {
      setTierLabel(`${speed} WPM • WARMUP`);
      setTierColor('#0ea5e9');
    } else if (speed < 45) {
      setTierLabel(`${speed} WPM • BUILDING SPEED`);
      setTierColor('#16a34a');
    } else if (speed < 65) {
      setTierLabel(`${speed} WPM • STEADY PACE`);
      setTierColor('#d97706');
    } else {
      setTierLabel(`${speed} WPM • APEX TYPIST`);
      setTierColor('#dc2626');
    }
  }, []);

  // Handle typing keystroke event
  useEffect(() => {
    // The gauge is hidden below this breakpoint. Hidden SVGs should not
    // subscribe to typing or keep React updates running on phones.
    const visibleViewport = window.matchMedia('(min-width: 1201px)');
    const clearDecay = () => {
      if (decayTimer.current !== null) window.clearTimeout(decayTimer.current);
      if (decayInterval.current !== null) window.clearInterval(decayInterval.current);
      decayTimer.current = null;
      decayInterval.current = null;
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore modifier keys like Shift, Ctrl, Alt alone, and ignore if user is typing in form inputs
      if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) return;
      
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        // If typing in an actual input elsewhere on page, still rev!
      }

      const now = Date.now();
      keyTimestamps.current.push(now);

      // Keep only keys pressed within the last 2.2 seconds
      keyTimestamps.current = keyTimestamps.current.filter(t => now - t <= 2200);

      // Calculate instantaneous WPM: (keystrokes / 5 chars) / (seconds / 60)
      const count = keyTimestamps.current.length;
      let calculatedWpm = 0;

      if (count >= 2) {
        const spanSec = Math.max((now - keyTimestamps.current[0]) / 1000, 0.4);
        calculatedWpm = Math.round((count / 5) * (60 / spanSec));
      } else {
        calculatedWpm = 25; // initial single key punch
      }

      // Add dynamic rev boost
      calculatedWpm = Math.min(Math.max(calculatedWpm, 15), 110);

      setWpm(calculatedWpm);
      setIsTyping(true);
      updateTier(calculatedWpm);

      // Cancel an active decay too, so fresh keystrokes cannot race an old rev.
      clearDecay();

      // Smooth RPM decay back to 0 when user stops typing
      decayTimer.current = window.setTimeout(() => {
        let current = calculatedWpm;
        decayInterval.current = window.setInterval(() => {
          current = Math.floor(current * 0.75);
          if (current <= 2) {
            clearDecay();
            setWpm(0);
            setIsTyping(false);
            updateTier(0);
          } else {
            setWpm(current);
            updateTier(current);
          }
        }, 80);
      }, 750);
    };

    const syncVisibility = () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearDecay();
      keyTimestamps.current = [];
      setWpm(0);
      setIsTyping(false);
      updateTier(0);
      if (visibleViewport.matches && !document.hidden) {
        window.addEventListener('keydown', handleKeyDown, { passive: true });
      }
    };
    syncVisibility();
    visibleViewport.addEventListener('change', syncVisibility);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      visibleViewport.removeEventListener('change', syncVisibility);
      document.removeEventListener('visibilitychange', syncVisibility);
      clearDecay();
    };
  }, [updateTier]);

  return (
    <div 
      className={`hero-tachometer-card ${isTyping ? 'is-revving' : ''}`}
      title="Press any keyboard key to test your typing RPM live"
      aria-label="Live Typing Speed Tachometer"
    >
      <div className="tachometer-header">
        <span className="tachometer-label">SPEED TACHOMETER</span>
        <span className="tachometer-live-dot" style={{ backgroundColor: tierColor }}></span>
      </div>

      <div className="tachometer-dial-container">
        <svg viewBox="0 0 160 115" className="tachometer-svg">
          <defs>
            {/* Multi-tier speed gradient */}
            <linearGradient id="speedGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="35%" stopColor="#16a34a" />
              <stop offset="70%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>

            {/* Glowing filter for high speed needle */}
            <filter id="needleGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background Track Arc (240 degrees) */}
          <path
            d="M 25 105 A 60 60 0 1 1 135 105"
            fill="none"
            stroke="rgba(30, 58, 138, 0.12)"
            strokeWidth="9"
            strokeLinecap="round"
          />

          {/* Active Speed Colored Arc */}
          <path
            d="M 25 105 A 60 60 0 1 1 135 105"
            fill="none"
            stroke="url(#speedGrad)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray="251"
            strokeDashoffset={251 - (clampWpm / MAX_WPM) * 251}
            className="tachometer-progress-arc"
          />

          {/* Key Exam Markers */}
          {/* 35 WPM SSC Mark */}
          <circle cx="68" cy="46" r="2.5" fill="#16a34a" />
          <text x="64" y="40" className="tachometer-mark-text" fill="#16a34a">35</text>

          {/* 60 WPM Pro Mark */}
          <circle cx="108" cy="56" r="2.5" fill="#f59e0b" />
          <text x="110" y="50" className="tachometer-mark-text" fill="#f59e0b">60</text>

          {/* Center Pivot Bezel */}
          <circle cx="80" cy="98" r="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="80" cy="98" r="3.5" fill={tierColor} />

          {/* Sports Car Needle */}
          <g 
            style={{ 
              transformOrigin: '80px 98px',
              transform: `rotate(${needleAngle - 150 - 120}deg)`,
              transition: 'transform 0.18s cubic-bezier(0.2, 0.9, 0.3, 1.25)'
            }}
          >
            <polygon
              points="78,98 82,98 80.8,42 79.2,42"
              fill={tierColor}
              filter={wpm > 35 ? 'url(#needleGlow)' : undefined}
            />
          </g>
        </svg>

        {/* Digital Speed Number in Dial Center */}
        <div className="tachometer-digital-hub">
          <span className="tachometer-wpm-num" style={{ color: tierColor }}>
            {wpm < 10 ? `0${wpm}` : wpm}
          </span>
          <span className="tachometer-wpm-unit">WPM</span>
        </div>
      </div>

      {/* Dynamic Status / Exam Rating Pill */}
      <div className="tachometer-status-pill" style={{ borderColor: `${tierColor}40`, color: tierColor }}>
        {tierLabel}
      </div>
    </div>
  );
};

export default React.memo(HeroTachometerGauge);

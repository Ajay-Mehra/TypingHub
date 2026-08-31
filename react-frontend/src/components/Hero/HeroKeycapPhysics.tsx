import React, { useEffect, useRef } from 'react';

/**
 * HeroKeycapRain — Gentle, elegant falling keycap rain effect.
 *
 * Keys drift downward softly like snowfall with subtle rotation,
 * fading in at the top and fading out near the bottom.
 * No bounce. No chaos. Just ambient typing atmosphere.
 *
 * Inspired by premium typing platforms (monkeytype, keybr).
 */

const KEY_LABELS = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
  'U', 'V', 'W', 'X', 'Y', 'Z',
  'Ctrl', 'Shift', 'Caps', 'Alt', 'Tab', 'Esc', 'Enter', 'Space', 'Fn',
  '85 WPM', '99%', '0 Err', 'SSC', 'RRB',
];

interface KeyTheme {
  text: string;
  face: [string, string]; // top gradient
  border: string;
  base: string;          // 3D bottom bevel
}

const PALETTES: KeyTheme[] = [
  { text: '#1d4ed8', face: ['#ffffff', '#eef5ff'], border: '#bfdbfe', base: '#93c5fd' },
  { text: '#15803d', face: ['#ffffff', '#f0fcf4'], border: '#bbf7d0', base: '#86efac' },
  { text: '#7e22ce', face: ['#ffffff', '#faf5ff'], border: '#e9d5ff', base: '#d8b4fe' },
  { text: '#c2410c', face: ['#ffffff', '#fff7ed'], border: '#fed7aa', base: '#fdba74' },
  { text: '#4338ca', face: ['#ffffff', '#f5f3ff'], border: '#c7d2fe', base: '#a5b4fc' },
  { text: '#0e7490', face: ['#ffffff', '#ecfeff'], border: '#a5f3fc', base: '#67e8f9' },
  { text: '#334155', face: ['#ffffff', '#f8fafc'], border: '#cbd5e1', base: '#94a3b8' },
];

interface Drop {
  label: string;
  theme: KeyTheme;
  x: number;
  y: number;
  vy: number;            // vertical speed (px/frame)
  w: number;
  h: number;
  rot: number;           // current rotation (radians)
  vRot: number;          // rotation speed
  drift: number;         // horizontal sway amplitude
  driftFreq: number;     // sway frequency
  phase: number;         // sway phase offset
  scale: number;
  peakOpacity: number;   // max opacity this drop ever reaches
}

const HeroKeycapRain: React.FC = () => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 820) {
      return; // Skip completely on mobile/tablet to avoid forced reflows and preserve battery/CPU
    }

    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    let W = 0;
    let H = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      W = parent.clientWidth;
      H = parent.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // Defer initial layout measurement to avoid forced reflow during critical render
    const frameId = requestAnimationFrame(() => {
      resize();
    });
    window.addEventListener('resize', resize, { passive: true });

    // Number of concurrent drops — enough to look alive, not crowded
    const COUNT = W > 1400 ? 10 : W > 1100 ? 7 : 5;

    // Safe zone: keycaps only spawn in left 25% or right 25%
    const safeLeft = () => Math.random() * (W * 0.24) + 8;
    const safeRight = () => W - Math.random() * (W * 0.24) - 50;

    const spawn = (initial: boolean): Drop => {
      const label = KEY_LABELS[Math.floor(Math.random() * KEY_LABELS.length)];
      const theme = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const isLeft = Math.random() < 0.5;
      const w = label.length === 1 ? 30 : label.length > 4 ? 52 : 38;
      const h = 28;

      return {
        label,
        theme,
        x: isLeft ? safeLeft() : safeRight(),
        y: initial ? Math.random() * H * 0.85 : -(h + Math.random() * 40),
        vy: 0.35 + Math.random() * 0.35,  // very slow, peaceful
        w,
        h,
        rot: (Math.random() - 0.5) * 0.12,
        vRot: (Math.random() - 0.5) * 0.003,
        drift: 0.3 + Math.random() * 0.4,
        driftFreq: 0.008 + Math.random() * 0.006,
        phase: Math.random() * Math.PI * 2,
        scale: 0.92 + Math.random() * 0.12,
        peakOpacity: 0.30 + Math.random() * 0.15, // subtle: 0.30 – 0.45
      };
    };

    const drops: Drop[] = Array.from({ length: COUNT }, () => spawn(true));
    let tick = 0;

    // ─── Draw one 3D mechanical keycap ───────────────────────────
    const drawKey = (d: Drop, opacity: number) => {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(d.x + d.w / 2, d.y + d.h / 2);
      ctx.rotate(d.rot);
      ctx.scale(d.scale, d.scale);

      const hw = -d.w / 2;
      const hh = -d.h / 2;
      const r = 4.5;
      const bevel = 3.5;

      // Shadow
      ctx.beginPath();
      ctx.roundRect(hw, hh + bevel + 1, d.w, d.h, r);
      ctx.fillStyle = 'rgba(15,23,42,0.05)';
      ctx.fill();

      // Bottom bevel (3D depth)
      ctx.beginPath();
      ctx.roundRect(hw, hh + bevel, d.w, d.h, r);
      ctx.fillStyle = d.theme.base;
      ctx.fill();
      ctx.strokeStyle = d.theme.border;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Top face with gradient
      const g = ctx.createLinearGradient(0, hh, 0, hh + d.h);
      g.addColorStop(0, d.theme.face[0]);
      g.addColorStop(1, d.theme.face[1]);
      ctx.beginPath();
      ctx.roundRect(hw, hh, d.w, d.h, r);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = d.theme.border;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Inset highlight (top edge shine)
      ctx.beginPath();
      ctx.roundRect(hw + 1, hh + 1, d.w - 2, d.h * 0.38, [r - 1, r - 1, 0, 0]);
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fill();

      // Label text
      ctx.fillStyle = d.theme.text;
      const fs = d.label.length === 1 ? 12 : d.label.length > 4 ? 8.5 : 9.5;
      ctx.font = `700 ${fs}px 'Montserrat',sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.label, 0, 0);

      ctx.restore();
    };

    // ─── Animation loop ──────────────────────────────────────────
    const loop = () => {
      tick++;
      ctx.clearRect(0, 0, W, H);

      // Fade zones: top 15% fade-in, bottom 18% fade-out
      const fadeInEnd = H * 0.15;
      const fadeOutStart = H * 0.82;

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];

        // Move
        d.y += d.vy;
        d.x += Math.sin(tick * d.driftFreq + d.phase) * d.drift;
        d.rot += d.vRot;

        // Compute opacity with fade-in / fade-out ramps
        let alpha = d.peakOpacity;
        if (d.y < fadeInEnd) {
          alpha *= Math.max(0, d.y / fadeInEnd);
        } else if (d.y > fadeOutStart) {
          alpha *= Math.max(0, 1 - (d.y - fadeOutStart) / (H - fadeOutStart));
        }

        // Draw
        if (alpha > 0.01) drawKey(d, alpha);

        // Recycle when fully off-screen bottom
        if (d.y > H + d.h) {
          drops[i] = spawn(false);
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="hero-keycap-canvas"
      aria-hidden="true"
    />
  );
};

export default React.memo(HeroKeycapRain);

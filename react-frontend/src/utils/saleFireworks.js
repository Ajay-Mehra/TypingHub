// Time-based paths keep all of the fireworks continuous when the six second scene loops.
const TAU = 2 * Math.PI,
  period = 6;
function randomStream(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function createScene(card, index) {
  const canvas = card.querySelector('canvas');
  const art = card.querySelector('.sale-art');
  const g = canvas.getContext('2d'),
    r = randomStream(2026 + index);
  const colors = index
    ? ['#74fcff', '#ffc5f9', '#a190ff', '#44eaff', '#ff85ce', '#fff2af']
    : ['#ffc34f', '#fff1a1', '#ff6b79', '#ffba72', '#ffe4ba', '#ff9c33'];
  let w, h, left, unit, mobile, skyHeight;
  function resize() {
    const scale = Math.min(1.5, window.devicePixelRatio || 1);
    w = card.clientWidth;
    h = card.clientHeight;
    mobile = window.innerWidth <= 760;
    left = art.clientWidth;
    skyHeight = mobile ? art.clientHeight : h;
    unit = Math.min(left / 270, h / 232);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    g.setTransform(scale, 0, 0, scale, 0, 0);
  }
  const stars = Array.from({ length: 108 }, () => [r(), r(), r() * 1.4 + 0.45, r() * TAU]);
  const ribbons = Array.from({ length: 46 }, (_, j) => ({
    x: r(),
    y: r(),
    f: r() * TAU,
    s: 3 + r() * 4,
    c: colors[j % 6],
    speed: 1 + Math.round(r()),
  }));
  // Fireworks launch at different angles and fall under gravity as the sparks cool.
  const sets = [
    [0.45, 0.29, 88, -0.32],
    [0.78, 0.35, 55, 0.41],
    [0.21, 0.42, 59, 1.18],
    [0.58, 0.23, 84, 1.92],
    [0.77, 0.41, 56, 2.67],
    [0.29, 0.24, 70, 3.34],
    [0.52, 0.37, 94, 4.04],
    [0.85, 0.25, 48, 4.94],
    [2, 0.24, 69, 0.02],
    [2.5, 0.62, 65, 1.64],
    [2, 0.39, 77, 3],
    [2.5, 0.36, 58, 4.63],
  ];
  const shells = sets.map(([x, y, radius, start], j) => {
    const c = colors[(j * 5 + index) % 6],
      n = radius > 70 ? 78 : 48;
    return {
      x,
      y,
      radius,
      start: start + index * 0.24,
      c,
      angle: (r() - 0.5) * 0.4,
      particles: Array.from({ length: n }, (_, k) => {
        const a = (TAU * (k + r() * 0.42)) / n;
        const speed = (0.72 + r() * 0.38) * (k % 4 === 0 ? 0.55 : 1);
        return {
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 1.12 + r() * 0.58,
          hue: k % 5 === 0 ? '#ffffff' : k % 7 === 0 ? colors[(j + 1) % 6] : c,
          thick: 0.85 + r() * 1.1,
        };
      }),
    };
  });
  function bloom(x, y, size, color, power) {
    const gradient = g.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.3, color + '65');
    gradient.addColorStop(1, color + '00');
    g.globalAlpha = power;
    g.fillStyle = gradient;
    g.fillRect(x - size, y - size, 2 * size, 2 * size);
  }
  function line(x, y, bx, by, width, color, a) {
    g.globalAlpha = a;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(bx, by);
    g.stroke();
  }
  function draw(t) {
    g.clearRect(0, 0, w, h);
    g.lineCap = 'round';
    g.globalCompositeOperation = 'lighter';

    const protect = (x, y) => x > left - 5 && x < w * (mobile ? 0.98 : 0.64) && y > 14 && y < skyHeight - 12;
    for (const [x, y, d, p] of stars) {
      if (protect(x * w, y * h)) continue;
      const alpha = 0.3 + 0.29 * Math.cos((t * TAU) / 3 + p);
      g.fillStyle = '#ffeac2';
      g.globalAlpha = alpha;
      g.fillRect(x * w, y * h, d, d);
      if (d > 1.56) {
        line(x * w - 2, y * h, x * w + 3, y * h, 1, '#fff', alpha);
        line(x * w, y * h - 3, x * w, y * h + 4, 1, '#fff', alpha);
      }
    }
    for (const s of shells) {
      const extra = s.x > 1;
      if (extra && mobile) continue;
      const age = ((t - s.start + period + 0.59) % period) - 0.59;
      if (age > 1.72) continue;
      const x = extra ? w * (s.x === 2 ? 0.673 : 0.963) : left * s.x,
        y = skyHeight * s.y;
      const radius = unit * s.radius;
      g.save();
      g.beginPath();
      if (extra) g.rect(w * 0.63, 0, w * 0.37, h);
      else g.rect(0, 0, left, skyHeight);
      g.clip();
      if (age < 0) {
        const k = -age / 0.59,
          dx = s.angle * skyHeight,
          dy = skyHeight - y;
        const px = x + dx * k,
          py = y + dy * (0.38 * k + 0.62 * k * k);
        for (let j = 0; j < 16; j++) {
          const u = k + j * 0.016,
            v = u + 0.016;
          line(
            x + dx * u,
            y + dy * (0.38 * u + 0.62 * u * u),
            x + dx * v,
            y + dy * (0.38 * v + 0.62 * v * v),
            Math.max(0.6, unit * 1.8),
            s.c,
            1 - j / 16,
          );
        }
        bloom(px, py, 9 * unit, s.c, 0.83);
        g.fillStyle = 'white';
        g.globalAlpha = 1;
        g.beginPath();
        g.arc(px, py, Math.max(1.5, unit * 2.2), 0, TAU);
        g.fill();
      } else {
        bloom(x, y, radius * 0.94, s.c, 0.28 * Math.max(0, 1 - age));
        if (age < 0.25) bloom(x, y, radius * (0.19 + age * 1.32), s.c, 1 - age * 4);
        const gravity = radius * 0.3;
        const dist = (a) => radius * (1 - Math.exp(-3.4 * a));
        const d = dist(age),
          prev = Math.max(0, age - 0.14),
          tail = dist(prev);
        for (const p of s.particles) {
          const f = age / p.life;
          if (f >= 1) continue;
          const a = 1 - f * f,
            px = x + p.vx * d,
            py = y + p.vy * d + gravity * age * age;
          const tx = x + p.vx * tail,
            ty = y + p.vy * tail + gravity * prev * prev;
          line(tx, ty, px, py, Math.max(0.5, unit * p.thick), p.hue, a * 0.85);
          if (f < 0.64) line(tx, ty, px, py, unit * p.thick * 3, p.hue, a * 0.15);
          g.fillStyle = p.hue;
          g.globalAlpha = a * (0.75 + 0.24 * Math.sin(46 * age + p.vx * 13));
          const size = Math.max(1, unit * p.thick * 1.52);
          g.fillRect(px - size / 2, py - size / 2, size, size);
        }
      }
      g.restore();
    }
    g.globalCompositeOperation = 'source-over';
    for (const b of ribbons) {
      const x = b.x * w + Math.sin((t * TAU) / 3 + b.f) * 13,
        y = ((b.y + (t * b.speed) / period) % 1) * (h + 30) - 15;
      if (protect(x, y) || (mobile && y > skyHeight)) continue;
      g.save();
      g.translate(x, y);
      g.rotate((t * TAU) / 3 + b.f);
      g.fillStyle = b.c;
      g.globalAlpha = 0.84;
      g.fillRect(-b.s / 2, -1.3, b.s, Math.cos((t * TAU) / 1.5 + b.f) * 3.4);
      g.restore();
    }
    g.globalAlpha = 1;
  }
  resize();
  return { draw, resize };
}

export function startFireworks(card, night) {
  const scene = createScene(card, night ? 1 : 0);
  let clock = 0.18,
    previous = 0,
    frame,
    visible = false,
    paused = true;
  function animate(now) {
    if (!previous || now - previous >= 1000 / 31) {
      clock = (clock + (previous ? Math.min(100, now - previous) / 1000 : 0)) % period;
      scene.draw(clock);
      previous = now;
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(animate);
  }
  const resize = new ResizeObserver(() => {
    scene.resize();
    scene.draw(clock);
  });
  const view = new IntersectionObserver((entries) => {
    // A quick scroll or resize can queue both exit and re-entry in one batch.
    // Only this ticket is observed. Follow its most recent visibility state.
    visible = entries[entries.length - 1].isIntersecting;
    sync();
  });
  resize.observe(card);
  view.observe(card);
  document.addEventListener('visibilitychange', sync);
  scene.draw(clock);
  return {
    pause(value) {
      paused = value;
      sync();
    },
    destroy() {
      resize.disconnect();
      view.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    },
  };
}

import { startFireworks } from '../saleFireworks';

test.each([false, true])('uses final visibility when an entire scroll happens in one batch (night=%s)', night => {
  const originalView = window.IntersectionObserver;
  const originalResize = window.ResizeObserver;
  const card = document.createElement('aside');
  card.innerHTML = '<canvas></canvas><div class="sale-art"></div>';
  const paint = jest.fn();
  const ctx = new Proxy({
    clearRect: paint,
    createRadialGradient: () => ({ addColorStop() {} }),
  }, { get: (obj, key) => obj[key] ?? (() => {}) });
  card.querySelector('canvas').getContext = () => ctx;
  let notify;
  const disconnect = jest.fn();
  window.IntersectionObserver = class {
    constructor(callback) { notify = callback; }
    observe() {}
    disconnect() { disconnect(); }
  };
  window.ResizeObserver = class { observe() {} disconnect() {} };
  const frames = new Map();
  let id = 0;
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    frames.set(++id, callback);
    return id;
  });
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(key => frames.delete(key));
  const visibility = (...states) => notify(states.map(isIntersecting => ({ target: card, isIntersecting })));
  let motion;
  try {
    motion = startFireworks(card, night);
    motion.pause(false);
    visibility(true);
    visibility(false, true);
    expect(frames.size).toBe(1);
    const [frame] = frames.values();
    frames.clear();
    paint.mockClear();
    frame(100);
    expect(paint).toHaveBeenCalledTimes(1);
    expect(frames.size).toBe(1);
    visibility(true, false);
    expect(frames.size).toBe(0);
    motion.pause(true);
    visibility(false, true);
    expect(frames.size).toBe(0);
    motion.pause(false);
    expect(frames.size).toBe(1);
  } finally {
    motion?.destroy();
    jest.restoreAllMocks();
    window.IntersectionObserver = originalView;
    window.ResizeObserver = originalResize;
  }
  expect(disconnect).toHaveBeenCalledTimes(1);
  expect(frames.size).toBe(0);
});

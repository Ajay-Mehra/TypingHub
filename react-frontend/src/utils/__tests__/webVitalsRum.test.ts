import { onCLS, onINP, onLCP } from 'web-vitals/attribution';
import { GA_MEASUREMENT_ID } from '../analytics';
import { prepareWebVitalsRum, startWebVitalsRum } from '../webVitalsRum';

jest.mock('web-vitals/attribution', () => ({
  onCLS: jest.fn(), onINP: jest.fn(), onLCP: jest.fn(), onTTFB: jest.fn(), onFCP: jest.fn(),
}));

const env = process.env.NODE_ENV;
const originalIdle = window.requestIdleCallback;
const originalObserver = window.PerformanceObserver;
const originalPath = window.location.pathname;
const analyticsOptOut = `ga-disable-${GA_MEASUREMENT_ID}`;
const analyticsWindow = window as unknown as Record<string, unknown>;

beforeEach(() => {
  process.env.NODE_ENV = 'production';
  jest.spyOn(document, 'readyState', 'get').mockReturnValue('complete');
  window.requestIdleCallback = jest.fn(callback => {
    callback({ didTimeout: false, timeRemaining: () => 10 });
    return 1;
  });
  analyticsWindow.gtag = jest.fn();
});

afterEach(() => {
  process.env.NODE_ENV = env;
  window.requestIdleCallback = originalIdle;
  window.PerformanceObserver = originalObserver;
  window.history.replaceState(null, '', originalPath);
  localStorage.removeItem('admin_accessToken');
  delete analyticsWindow.gtag;
  delete analyticsWindow[analyticsOptOut];
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

it('reports actual attribution using fixed labels and the original document path', async () => {
  window.history.replaceState(null, '', '/mp-cpct-test?token=example');
  startWebVitalsRum();
  await Promise.resolve();
  await Promise.resolve();
  const input = document.createElement('textarea');
  input.className = 'typing-area some-user-specific-class';
  input.id = 'example-private-id';
  const pane = document.createElement('div');
  pane.className = 'sample-text-container';
  const passage = pane.appendChild(document.createElement('p'));
  const ad = document.createElement('ins');
  ad.className = 'adsbygoogle';
  window.history.replaceState(null, '', '/typing-test');

  (onINP as jest.Mock).mock.calls[0][0]({ name: 'INP', value: 266, rating: 'needs-improvement', attribution: {
    interactionTargetElement: input, interactionType: 'keyboard', inputDelay: 82, processingDuration: 96, presentationDelay: 88,
  } });
  (onLCP as jest.Mock).mock.calls[0][0]({ name: 'LCP', value: 2800, rating: 'needs-improvement', attribution: {
    lcpEntry: { element: passage }, resourceLoadDuration: 320, elementRenderDelay: 780,
  } });
  (onCLS as jest.Mock).mock.calls[0][0]({ name: 'CLS', value: 0.25, rating: 'poor', attribution: { largestShiftSource: { node: ad } } });

  expect(analyticsWindow.gtag).toHaveBeenNthCalledWith(1, 'event', 'web_vitals', expect.objectContaining({
    page_path: '/mp-cpct-test', inp_target: 'typing_input', metric_value: 250, processing_ms: 100,
  }));
  expect(analyticsWindow.gtag).toHaveBeenNthCalledWith(2, 'event', 'web_vitals', expect.objectContaining({
    page_path: '/mp-cpct-test', lcp_element: 'passage', resource_load_ms: 300, render_delay_ms: 800,
  }));
  expect(analyticsWindow.gtag).toHaveBeenNthCalledWith(3, 'event', 'web_vitals', expect.objectContaining({
    page_path: '/mp-cpct-test', shift_target: 'ad_slot', metric_value: 0.25,
  }));
  expect(JSON.stringify((analyticsWindow.gtag as jest.Mock).mock.calls)).not.toContain('example');
});

it('skips admin, admin sessions, and analytics opt-out documents before loading observers', () => {
  window.history.replaceState(null, '', '/admin/reset-password/example-token');
  startWebVitalsRum();
  window.history.replaceState(null, '', '/typing-test');
  localStorage.setItem('admin_accessToken', 'admin-jwt');
  startWebVitalsRum();
  localStorage.removeItem('admin_accessToken');
  analyticsWindow[analyticsOptOut] = true;
  startWebVitalsRum();
  expect(window.requestIdleCallback).not.toHaveBeenCalled();
});

it('distinguishes Start from Resume and Restart without reading button text', async () => {
  startWebVitalsRum();
  await Promise.resolve(); await Promise.resolve();
  const controls = document.createElement('div');
  controls.className = 'control-buttons';
  controls.innerHTML = '<button class="btn btn-primary"><svg></svg></button><button class="btn btn-primary"></button><button class="btn btn-success"></button>';
  const callback = (onINP as jest.Mock).mock.calls[0][0];
  for (const element of [controls.querySelector('svg'), controls.children[1], controls.children[2]]) {
    callback({ name: 'INP', value: 100, rating: 'good', attribution: { interactionTargetElement: element } });
  }
  const targets = (analyticsWindow.gtag as jest.Mock).mock.calls.map(call => call[2].inp_target);
  expect(targets).toEqual(['start_button', 'test_controls', 'test_controls']);
});

it('retains only the matching snapshot LCP label before deferred observers load', async () => {
  window.history.replaceState(null, '', '/typing-course?token=example');
  jest.spyOn(document, 'readyState', 'get').mockReturnValue('loading');
  let capture!: (list: { getEntries: () => unknown[] }) => void;
  const disconnect = jest.fn();
  window.PerformanceObserver = jest.fn(callback => {
    capture = callback;
    return { observe: jest.fn(), takeRecords: () => [], disconnect };
  }) as unknown as typeof PerformanceObserver;
  const startAfterRender = prepareWebVitalsRum();
  expect(window.requestIdleCallback).not.toHaveBeenCalled();
  const banner = document.createElement('aside');
  banner.className = 'tcl-festive'; banner.id = 'example-private-id';
  banner.textContent = 'example-private-content';
  const image = banner.appendChild(document.createElement('img'));
  document.body.appendChild(banner);
  capture({ getEntries: () => [{ startTime: 1234, element: image }] });
  banner.remove();
  expect(analyticsWindow.gtag).not.toHaveBeenCalled();
  startAfterRender();
  window.dispatchEvent(new Event('load'));
  await Promise.resolve(); await Promise.resolve();
  (onLCP as jest.Mock).mock.calls[0][0]({ name: 'LCP', value: 2800, rating: 'needs-improvement', attribution: {
    lcpEntry: { startTime: 1234, element: null }, elementRenderDelay: 780,
  } });
  expect(analyticsWindow.gtag).toHaveBeenCalledTimes(1);
  expect(analyticsWindow.gtag).toHaveBeenCalledWith('event', 'web_vitals', expect.objectContaining({
    lcp_element: 'course_offer', page_path: '/typing-course', render_delay_ms: 800,
  }));
  expect(disconnect).toHaveBeenCalledTimes(1);
  expect(JSON.stringify((analyticsWindow.gtag as jest.Mock).mock.calls)).not.toContain('example');
});

it('does not attribute a different candidate to an earlier snapshot', async () => {
  window.history.replaceState(null, '', '/typing-course');
  const image = document.createElement('img'); image.className = 'tcl-festive';
  window.PerformanceObserver = jest.fn(() => ({
    observe: jest.fn(), takeRecords: jest.fn().mockReturnValueOnce([{ startTime: 100, element: image }]).mockReturnValue([]), disconnect: jest.fn(),
  })) as unknown as typeof PerformanceObserver;
  startWebVitalsRum();
  await Promise.resolve(); await Promise.resolve();
  (onLCP as jest.Mock).mock.calls[0][0]({ name: 'LCP', value: 500, rating: 'good', attribution: {
    lcpEntry: { startTime: 200, element: null },
  } });
  expect(analyticsWindow.gtag).toHaveBeenCalledWith('event', 'web_vitals', expect.objectContaining({ lcp_element: 'unknown' }));
});

it('does not create a native observer on private or opted-out pages', () => {
  window.PerformanceObserver = jest.fn() as unknown as typeof PerformanceObserver;
  window.history.replaceState(null, '', '/admin/affiliate-business'); startWebVitalsRum();
  window.history.replaceState(null, '', '/typing-test'); analyticsWindow[analyticsOptOut] = true; startWebVitalsRum();
  expect(window.PerformanceObserver).not.toHaveBeenCalled();
});

it('preparation keeps the full library deferred and activation is idempotent', async () => {
  window.history.replaceState(null, '', '/typing-course');
  const startAfterRender = prepareWebVitalsRum();
  expect(window.requestIdleCallback).not.toHaveBeenCalled();
  expect(onLCP).not.toHaveBeenCalled();
  startAfterRender(); startAfterRender();
  await Promise.resolve(); await Promise.resolve();
  expect(window.requestIdleCallback).toHaveBeenCalledTimes(1);
  expect(onLCP).toHaveBeenCalledTimes(1);
  expect(analyticsWindow.gtag).not.toHaveBeenCalled();
});

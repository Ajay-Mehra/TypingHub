import { onCLS, onINP, onLCP } from 'web-vitals/attribution';
import { GA_MEASUREMENT_ID } from '../analytics';
import { startWebVitalsRum } from '../webVitalsRum';

jest.mock('web-vitals/attribution', () => ({
  onCLS: jest.fn(), onINP: jest.fn(), onLCP: jest.fn(), onTTFB: jest.fn(), onFCP: jest.fn(),
}));

const env = process.env.NODE_ENV;
const originalIdle = window.requestIdleCallback;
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
  window.history.replaceState(null, '', originalPath);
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

it('skips admin and analytics opt-out documents before loading observers', () => {
  window.history.replaceState(null, '', '/admin/reset-password/example-token');
  startWebVitalsRum();
  window.history.replaceState(null, '', '/typing-test');
  analyticsWindow[analyticsOptOut] = true;
  startWebVitalsRum();
  expect(window.requestIdleCallback).not.toHaveBeenCalled();
});

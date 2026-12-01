import { trackEvent, currentPagePath, GA_MEASUREMENT_ID } from './analytics';
import type { CLSMetricWithAttribution, INPMetricWithAttribution, LCPMetricWithAttribution, Metric } from 'web-vitals/attribution';

/**
 * Field Core Web Vitals reporting (RUM) for GA4.
 *
 * GSC/CrUX only gives group numbers; this answers "which element and which
 * phase" for real visits, so mobile INP/LCP work can be attributed (e.g.
 * typing interactions on exam pages vs Home slider dots).
 *
 * Same rules as the funnel events in analytics.ts:
 * - Fixed target labels, buckets and document entry paths only. Element text,
 *   IDs, raw selectors, URL queries and admin paths never reach GA4.
 * - Never blocks or breaks the page: the library loads after the load event
 *   on an idle callback, every send is wrapped by trackEvent's try/catch.
 * - Prerender/regression browsers (navigator.webdriver) and the localhost
 *   opt-out are skipped before any observer is registered.
 * - Values are quantized (LCP/FCP 250 ms, INP 50 ms, CLS 0.05, TTFB 100 ms)
 *   as fixed buckets to keep GA4 parameter cardinality low.
 *
 * web-vitals reports each metric once with its final value (on hide), so a
 * visit adds at most ~5 events.
 */

const targetLabels = [
  ['.adsbygoogle, .google-auto-placed', 'ad_slot'],
  ['.sample-text-container', 'passage'],
  ['.typing-area', 'typing_input'],
  ['.control-buttons .btn-success', 'start_button'],
  ['.control-buttons', 'test_controls'],
  ['.hero-slider-controls', 'hero_controls'],
  ['.hero-slider', 'home_hero'],
  ['.typing-test-container', 'typing_test'],
  ['header', 'header'],
  ['footer', 'footer'],
];

const targetLabel = (node: Node | null | undefined): string => {
  const element = node instanceof Element ? node : node?.parentElement;
  if (!element) return 'unknown';
  return targetLabels.find(([selector]) => element.closest(selector))?.[1] ?? 'other';
};

const quantize = (value: number, step: number): number =>
  Math.max(0, Math.round(value / step) * step);

const sendVital = (metric: Metric, pagePath: string, params: Record<string, string | number | undefined> = {}) => {
  const step = metric.name === 'CLS' ? 0.05 : metric.name === 'INP' ? 50 : metric.name === 'TTFB' ? 100 : 250;
  trackEvent('web_vitals', {
    metric_name: metric.name.toLowerCase(),
    metric_value: quantize(metric.value, step),
    metric_rating: metric.rating,
    page_path: pagePath,
    ...params
  });
};

const sendCLS = (metric: CLSMetricWithAttribution, pagePath: string) => {
  sendVital(metric, pagePath, {
    shift_target: targetLabel(metric.attribution.largestShiftSource?.node)
  });
};

const sendLCP = (metric: LCPMetricWithAttribution, pagePath: string) => {
  const a = metric.attribution;
  sendVital(metric, pagePath, {
    lcp_element: targetLabel(a.lcpEntry?.element),
    ttfb_ms: quantize(a.timeToFirstByte || 0, 100),
    resource_delay_ms: quantize(a.resourceLoadDelay || 0, 100),
    resource_load_ms: quantize(a.resourceLoadDuration || 0, 100),
    render_delay_ms: quantize(a.elementRenderDelay || 0, 100)
  });
};

const sendINP = (metric: INPMetricWithAttribution, pagePath: string) => {
  const a = metric.attribution;
  sendVital(metric, pagePath, {
    inp_target: targetLabel(a.interactionTargetElement),
    interaction_type: a.interactionType,
    load_state: a.loadState,
    input_delay_ms: quantize(a.inputDelay || 0, 50),
    processing_ms: quantize(a.processingDuration || 0, 50),
    presentation_delay_ms: quantize(a.presentationDelay || 0, 50)
  });
};

export const startWebVitalsRum = (): void => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    // Development keeps the existing console-only behaviour in index.tsx.
    if (process.env.NODE_ENV !== 'production') return;
    const w = window as unknown as Record<string, unknown>;
    if (w[`ga-disable-${GA_MEASUREMENT_ID}`] === true) return;
    if (typeof navigator !== 'undefined' && navigator.webdriver) return;

    // These observers measure the whole document. Hold its entry path when
    // the user navigates in-app before the final callback fires.
    const pagePath = currentPagePath();
    if (/^\/admin(?:[./-]|$)/i.test(pagePath)) return;

    const begin = () => {
      try {
        const observe = () => {
          import('web-vitals/attribution')
            .then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
              onCLS(metric => sendCLS(metric, pagePath));
              onFCP(metric => sendVital(metric, pagePath));
              onINP(metric => sendINP(metric, pagePath));
              onLCP(metric => sendLCP(metric, pagePath));
              onTTFB(metric => sendVital(metric, pagePath));
            })
            .catch(() => { /* never break the page */ });
        };
        if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(observe, { timeout: 2000 });
        else setTimeout(observe, 900);
      } catch { /* never break the page */ }
    };

    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin, { once: true });
  } catch { /* never break the page */ }
};

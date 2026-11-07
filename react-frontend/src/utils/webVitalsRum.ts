import { trackEvent, currentPagePath, GA_MEASUREMENT_ID } from './analytics';

/**
 * Field Core Web Vitals reporting (RUM) for GA4.
 *
 * GSC/CrUX only gives group numbers; this answers "which element and which
 * phase" for real visits, so mobile INP/LCP work can be attributed (e.g.
 * typing interactions on exam pages vs Home slider dots).
 *
 * Same rules as the funnel events in analytics.ts:
 * - Fixed labels, buckets and page paths only. Element selectors come from
 *   tag/class names and are scrubbed of anything outside that alphabet, so
 *   neither typed text nor free-form user input can reach GA4.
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

interface VitalAttributionLike {
  element?: unknown;
  interactionTarget?: unknown;
  interactionType?: unknown;
  loadState?: unknown;
  inputDelay?: number;
  processingDuration?: number;
  presentationDelay?: number;
  timeToFirstByte?: number;
  resourceLoadDelay?: number;
  resourceLoadTime?: number;
  elementRenderDelay?: number;
  largestShiftTarget?: unknown;
  largestShiftValue?: number;
}

interface VitalMetricLike {
  name: string;
  value: number;
  rating: string;
  attribution?: VitalAttributionLike;
}

/** Tag + class names only; strip anything class-alphabet-shaped data. */
const scrubTarget = (value: unknown): string =>
  String(value ?? '')
    .replace(/[^\w\-./: [\]#]/g, '')
    .slice(0, 60);

const quantize = (value: number, step: number): number =>
  Math.max(0, Math.round(value / step) * step);

const sendVital = (metric: VitalMetricLike, params: Record<string, string | number | undefined> = {}) => {
  const step = metric.name === 'CLS' ? 0.05 : metric.name === 'INP' ? 50 : metric.name === 'TTFB' ? 100 : 250;
  trackEvent('web_vitals', {
    metric_name: metric.name.toLowerCase(),
    metric_value: quantize(metric.value, step),
    metric_rating: metric.rating,
    page_path: currentPagePath(),
    ...params
  });
};

const sendCLS = (metric: VitalMetricLike) => {
  const a = metric.attribution || {};
  sendVital(metric, {
    shift_target: scrubTarget(a.largestShiftTarget)
  });
};

const sendLCP = (metric: VitalMetricLike) => {
  const a = metric.attribution || {};
  sendVital(metric, {
    lcp_element: scrubTarget(a.element),
    load_state: scrubTarget(a.loadState),
    ttfb_ms: quantize(a.timeToFirstByte || 0, 100),
    resource_delay_ms: quantize(a.resourceLoadDelay || 0, 100),
    resource_load_ms: quantize(a.resourceLoadTime || 0, 100),
    render_delay_ms: quantize(a.elementRenderDelay || 0, 100)
  });
};

const sendINP = (metric: VitalMetricLike) => {
  const a = metric.attribution || {};
  sendVital(metric, {
    inp_target: scrubTarget(a.interactionTarget),
    interaction_type: scrubTarget(a.interactionType),
    load_state: scrubTarget(a.loadState),
    input_delay_ms: quantize(a.inputDelay || 0, 50),
    processing_ms: quantize(a.processingDuration || 0, 50),
    presentation_delay_ms: quantize(a.presentationDelay || 0, 50)
  });
};

const sendSimple = (metric: VitalMetricLike) => sendVital(metric);

export const startWebVitalsRum = (): void => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    // Development keeps the existing console-only behaviour in index.tsx.
    if (process.env.NODE_ENV !== 'production') return;
    const w = window as unknown as Record<string, unknown>;
    if (w[`ga-disable-${GA_MEASUREMENT_ID}`] === true) return;
    if (typeof navigator !== 'undefined' && navigator.webdriver) return;

    const begin = () => {
      try {
        const idle = (typeof w.requestIdleCallback === 'function'
          ? w.requestIdleCallback
          : (cb: () => void) => setTimeout(cb, 900)) as (cb: () => void) => void;
        idle(() => {
          import('web-vitals')
            .then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
              onCLS(sendCLS);
              onFCP(sendSimple);
              onINP(sendINP);
              onLCP(sendLCP);
              onTTFB(sendSimple);
            })
            .catch(() => { /* never break the page */ });
        });
      } catch { /* never break the page */ }
    };

    if (document.readyState === 'complete') begin();
    else window.addEventListener('load', begin, { once: true });
  } catch { /* never break the page */ }
};

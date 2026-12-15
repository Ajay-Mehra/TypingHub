/**
 * Funnel events for GA4 (G-815F7YF0FN). index.html queues gtag before the
 * library loads, so an event sent early is held in dataLayer, not lost.
 *
 * Rules every caller relies on:
 * - No personal data: only fixed labels, page paths, buckets and prices.
 *   Never pass a name, email, phone, typed text or free-form user input.
 * - The local opt-out stands: index.html sets ga-disable-<id> on localhost
 *   and 127.0.0.1, and nothing is queued while it is set. Automated browsers
 *   (prerender, regression runs) are skipped too.
 * - Analytics never breaks the page: every call is wrapped.
 */

export const GA_MEASUREMENT_ID = 'G-815F7YF0FN';

type ParamValue = string | number | boolean | undefined | null | GaItem[];
export type EventParams = Record<string, ParamValue>;

export interface GaItem {
  item_id: string;
  promotion_id?: string;
  creative_slot?: string;
  coupon?: string;
  item_name?: string;
  price?: number;
  quantity?: number;
  item_category?: string;
}

/** GA4 drops parameter values over 100 characters. */
const MAX_VALUE = 100;

/** Current route without query or hash (a query string can carry tokens). */
export const currentPagePath = (): string => {
  try {
    return window.location.pathname || '/';
  } catch {
    return '/';
  }
};

const isAdminPath = (path: string): boolean => /^\/admin(?:[./-]|$)/i.test(path);

const hasAdminSession = (): boolean => {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage?.getItem('admin_accessToken'));
  } catch {
    return false;
  }
};

export const analyticsAllowed = (): boolean => {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  if (w[`ga-disable-${GA_MEASUREMENT_ID}`] === true) return false;
  if (typeof navigator !== 'undefined' && navigator.webdriver) return false;
  if (isAdminPath(currentPagePath()) || hasAdminSession()) return false;
  return typeof w.gtag === 'function';
};

const clean = (params: EventParams) => {
  const out: Record<string, unknown> = {};
  Object.keys(params).forEach((key) => {
    const value = params[key];
    if (value === undefined || value === null) return;
    if (typeof value === 'string') out[key] = value.slice(0, MAX_VALUE);
    else if (typeof value === 'number') { if (Number.isFinite(value)) out[key] = value; }
    else out[key] = value;
  });
  return out;
};

export const trackEvent = (name: string, params: EventParams = {}): void => {
  try {
    if (!analyticsAllowed()) return;
    (window as any).gtag('event', name, { ...clean(params), send_to: GA_MEASUREMENT_ID });
  } catch {
    /* Analytics must never break the page. */
  }
};

/** 10-WPM buckets keep the report coarse: '0-9', '10-19', ... '80+'. */
export const wpmBucket = (wpm: number): string => {
  const value = Math.max(0, Number(wpm) || 0);
  if (value >= 80) return '80+';
  const low = Math.floor(value / 10) * 10;
  return `${low}-${low + 9}`;
};

export const accuracyBucket = (accuracy: number): string => {
  const value = Math.max(0, Number(accuracy) || 0);
  if (value >= 98) return '98-100';
  if (value >= 95) return '95-97';
  if (value >= 90) return '90-94';
  if (value >= 80) return '80-89';
  return '<80';
};

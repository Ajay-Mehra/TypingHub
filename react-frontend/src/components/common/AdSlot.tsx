import React, { useEffect, useRef } from 'react';
import './AdSlot.css';

// Fixed AdSense units placed by hand (owner's plan, 14 Oct 2026), next to
// Auto ads. Placement rules: only between sections or between guide cards,
// never inside the typing test, the result sheet, a card grid or the header.
//
// The wrapper is always rendered, so a prerendered snapshot and the first
// client render match (Home hydrates its snapshot). The <ins> unit is added
// after mount, and only on pages where ads are allowed (index.html's
// AD_FREE list), never on localhost or in automated browsers. Eligible slots
// reserve their space before the request. The reservation lasts for the visit,
// including an unfilled response, so a late response cannot move the reader.

const CLIENT = 'ca-pub-9840881106215536';

export type AdSlotKind = 'display' | 'below-test' | 'top-banner' | 'in-article' | 'multiplex';

const UNITS: Record<AdSlotKind, { slot: string; attrs: Record<string, string> }> = {
  display: { slot: '6234241941', attrs: { 'data-ad-format': 'auto', 'data-full-width-responsive': 'true' } },
  'below-test': { slot: '2170873855', attrs: { 'data-ad-format': 'horizontal', 'data-full-width-responsive': 'true' } },
  // Home, right under the hero ticker. Desktop only, away from phone controls.
  'top-banner': { slot: '2170873855', attrs: { 'data-ad-format': 'horizontal' } },
  'in-article': { slot: '9857792181', attrs: { 'data-ad-layout': 'in-article', 'data-ad-format': 'fluid' } },
  multiplex: { slot: '6972608540', attrs: { 'data-ad-format': 'autorelaxed' } },
};

// Below-test units are desktop only: on phones the test's buttons are right
// above, and an ad there invites accidental taps.
const DESKTOP_MIN = 1024;

type AdsWindow = Window & { adsbygoogle?: unknown[]; thAdsAllowed?: (path: string) => boolean };

const hasAdminSession = (win: AdsWindow): boolean => {
  try {
    return Boolean(win.localStorage?.getItem('admin_accessToken'));
  } catch {
    return false;
  }
};

const adsAllowedHere = (win: AdsWindow): boolean => {
  const host = win.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') return false;
  if (win.navigator.webdriver || hasAdminSession(win)) return false;
  return typeof win.thAdsAllowed === 'function' ? win.thAdsAllowed(win.location.pathname) : false;
};

interface AdSlotProps {
  kind: AdSlotKind;
  className?: string;
}

const canMountAdUnit = (host: HTMLElement, kind: AdSlotKind, win: AdsWindow): boolean => {
  if (host.querySelector('ins.adsbygoogle')) return false;
  if (!adsAllowedHere(win)) return false;
  if ((kind === 'below-test' || kind === 'top-banner') && win.innerWidth < DESKTOP_MIN) return false;
  return true;
};

/** Adds one AdSense unit inside `host` (an empty .th-ad-slot box). Used by
 *  <AdSlot> and by pages that place slots inside HTML they do not render
 *  with React (blog article bodies). Does nothing where ads are not allowed. */
export const mountAdUnit = (host: HTMLElement, kind: AdSlotKind): void => {
  const win = window as AdsWindow;
  if (!canMountAdUnit(host, kind, win)) return;
  const unit = UNITS[kind];
  host.classList.add('th-ad-slot--reserved');

  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle';
  ins.style.display = 'block';
  if (kind === 'in-article') ins.style.textAlign = 'center';
  ins.setAttribute('data-ad-client', CLIENT);
  ins.setAttribute('data-ad-slot', unit.slot);
  Object.entries(unit.attrs).forEach(([k, v]) => ins.setAttribute(k, v));
  host.appendChild(ins);
  try {
    (win.adsbygoogle = win.adsbygoogle || []).push({});
  } catch {
    /* Ads must never break the page. */
  }
};

// Below-test and top-banner sit near the top and load immediately; lower
// section/article/footer slots wait until the reader scrolls within 150px so
// off-screen units do not register unviewed impressions.
const DEFERRED_KINDS: ReadonlySet<AdSlotKind> = new Set<AdSlotKind>(['display', 'in-article', 'multiplex']);
const PENDING_CLASS = 'th-ad-slot--pending';
const VIEWPORT_ROOT_MARGIN = '150px 0px';

/** An empty slot box for HTML built outside React. */
export const createAdSlotBox = (kind: AdSlotKind): HTMLDivElement => {
  const box = document.createElement('div');
  box.className = `th-ad-slot th-ad-slot--${kind}`;
  box.setAttribute('data-ad-label', 'Advertisements');
  return box;
};

/** Mounts a below-the-fold unit once the reader scrolls near it, returning a
 *  cleanup callback. Falls back to immediate mount if IntersectionObserver is
 *  unavailable. */
export const observeAndMountAdUnit = (host: HTMLElement, kind: AdSlotKind): (() => void) => {
  const win = window as AdsWindow;
  if (!canMountAdUnit(host, kind, win)) return () => {};

  if (!DEFERRED_KINDS.has(kind) || typeof IntersectionObserver === 'undefined') {
    mountAdUnit(host, kind);
    return () => {};
  }

  host.classList.add(PENDING_CLASS);
  host.classList.add('th-ad-slot--reserved');
  let active = true;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!active) return;
      if (!entries.some((entry) => entry.isIntersecting)) return;
      active = false;
      observer.disconnect();
      host.classList.remove(PENDING_CLASS);
      mountAdUnit(host, kind);
    },
    { rootMargin: VIEWPORT_ROOT_MARGIN, threshold: 0 },
  );
  observer.observe(host);

  return () => {
    active = false;
    observer.disconnect();
    host.classList.remove(PENDING_CLASS);
  };
};

const AdSlot: React.FC<AdSlotProps> = ({ kind, className }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return undefined;
    if (DEFERRED_KINDS.has(kind)) {
      return observeAndMountAdUnit(host, kind);
    }
    mountAdUnit(host, kind);
    // The top banner keeps its height reserved (AdSlot.css) so the page does
    // not jump when the ad arrives. An unanswered or unfilled request retains
    // its space for this visit, without hiding a filled ad.
    if (kind !== 'top-banner') return undefined;
    if (!host.querySelector('ins.adsbygoogle')) {
      // Local dev never requests an ad, so the reserved band would stay
      // blank. Prerender also runs on 127.0.0.1 but under webdriver, and its
      // snapshot must keep the reservation, so it is left alone.
      const { hostname } = window.location;
      const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
      if ((isLocal || hasAdminSession(window as AdsWindow)) && !window.navigator.webdriver) {
        host.classList.add('is-released');
      }
      return undefined;
    }
    return undefined;
  }, [kind]);

  return (
    <div
      ref={ref}
      className={`th-ad-slot th-ad-slot--${kind}${className ? ` ${className}` : ''}`}
      data-ad-label="Advertisements"
    />
  );
};

export default AdSlot;

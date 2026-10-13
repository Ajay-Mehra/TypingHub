import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { recheckAutoAds, startAdPlacementGuard } from '../../utils/adPlacementGuard';

const GA_MEASUREMENT_ID = 'G-815F7YF0FN';

/**
 * RouteAnalyticsTracker — Reports every view to Google Analytics 4, including
 * the first one, because index.html configures the tag with
 * send_page_view: false. Sending an explicit page_view event rather than
 * repeating the config command keeps one view per navigation; repeating config
 * re-initialised the tag and produced a second view on every page load.
 */
const RouteAnalyticsTracker: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', 'page_view', {
        send_to: GA_MEASUREMENT_ID,
        page_location: window.location.href,
        page_title: document.title
      });
    }
  }, [location]);

  // Ad-free pages (courses, dashboards, product pages: see AD_FREE in
  // index.html). The AdSense script is not loaded on them, and an ad placed on
  // the previous page (an anchor ad survives in-app navigation) is hidden with
  // display:none, which AdSense permits for hiding ad units.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const w = window as any;
    const adFree = typeof w.thAdsAllowed === 'function' && !w.thAdsAllowed(location.pathname);
    document.body.classList.toggle('th-ad-free', adFree);
    if (!adFree && typeof w.thMaybeLoadAds === 'function') w.thMaybeLoadAds();
    // Keep Auto ads out of card grids, the typing test and the header
    // (utils/adPlacementGuard). The new page renders after this effect, so
    // look again once it has painted.
    startAdPlacementGuard();
    const t = window.setTimeout(recheckAutoAds, 600);
    return () => window.clearTimeout(t);
  }, [location.pathname]);

  return null;
};

export default RouteAnalyticsTracker;

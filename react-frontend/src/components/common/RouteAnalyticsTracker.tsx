import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { needsFreshAdPage } from '../../utils/adFreshLoad';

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
    if (typeof window === 'undefined') return;
    // Ads from the previous page must not follow the visitor onto an
    // ad-free page or a typing test, and AdSense does not allow hiding them
    // (utils/adFreshLoad). Load the page afresh; it reports its own view.
    if (needsFreshAdPage(location.pathname)) {
      window.location.reload();
      return;
    }
    if (typeof (window as any).gtag === 'function') {
      (window as any).gtag('event', 'page_view', {
        send_to: GA_MEASUREMENT_ID,
        page_location: window.location.href,
        page_title: document.title
      });
    }
  }, [location]);

  // A visit that started on an ad-free page gets ads once it reaches an
  // ordinary page (index.html checks AD_FREE again before loading).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (needsFreshAdPage(location.pathname)) return; // the page is reloading
    const w = window as any;
    if (typeof w.thMaybeLoadAds === 'function') w.thMaybeLoadAds();
  }, [location.pathname]);

  return null;
};

export default RouteAnalyticsTracker;

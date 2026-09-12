import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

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

  return null;
};

export default RouteAnalyticsTracker;

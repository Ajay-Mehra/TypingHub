import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const GA_MEASUREMENT_ID = 'G-815F7YF0FN';

/**
 * RouteAnalyticsTracker — Automatically captures page views for SPA navigation.
 * Whenever the user navigates between routes in TypingHub, it reports
 * page_path, page_location, and page_title to Google Analytics 4.
 */
const RouteAnalyticsTracker: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      const pagePath = location.pathname + location.search;
      (window as any).gtag('config', GA_MEASUREMENT_ID, {
        page_path: pagePath,
        page_location: window.location.href,
        page_title: document.title
      });
    }
  }, [location]);

  return null;
};

export default RouteAnalyticsTracker;

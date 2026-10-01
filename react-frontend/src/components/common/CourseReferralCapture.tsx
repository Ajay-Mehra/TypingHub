import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { API_CONFIG } from '../../config/api';
import { getCourseSessionId, setCourseRefToken } from '../../utils/courseReferral';

/**
 * Records a course-affiliate visit when a page opens with ?ref=.
 * Refreshing the same page does not inflate click totals; the server dedupes the session.
 */
const CourseReferralCapture = () => {
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    if (!ref) return;
    // Course links are /courses/<courseId>?ref=…; the all-courses link carries ?course=.
    const coursePath = /^\/courses\/([a-z0-9-]+)\/?$/.exec(location.pathname);
    const courseId = coursePath ? coursePath[1] : params.get('course') || '';
    const controller = new AbortController();
    fetch(`${API_CONFIG.BASE_URL}/course-affiliates/click`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        code: ref,
        landingPage: location.pathname,
        courseId,
        campaign: params.get('campaign') || '',
        sessionId: getCourseSessionId(),
        referrer: document.referrer || '',
        utmSource: params.get('utm_source') || '',
        utmMedium: params.get('utm_medium') || '',
        utmCampaign: params.get('utm_campaign') || ''
      })
    })
      .then((response) => response.json().catch(() => ({})))
      .then((data) => {
        if (data && data.token) setCourseRefToken(data.token);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [location.pathname, location.search]);

  return null;
};

export default CourseReferralCapture;

import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ALL_ACCESS_COURSE_ID, MY_COURSES_PATH, formatLongDate } from '../../utils/coursePlans';
import './PurchaseNotice.css';

export interface PurchaseNoticeData {
  /** success: access is active. pending: paid, the server has not confirmed it yet. */
  kind: 'success' | 'pending';
  courseId: string;
  title: string;
  expiresAt: string | null;
}

/**
 * The one message shown after any course purchase (it replaced the alert()
 * dialogs). Non-blocking: a small card at the bottom of the screen with a link
 * to My Courses. A success closes itself after a while; "pending" stays until
 * the purchase list confirms it or the buyer closes it.
 */
const PurchaseNotice: React.FC<{ notice: PurchaseNoticeData; onClose: () => void }> = ({ notice, onClose }) => {
  useEffect(() => {
    if (notice.kind !== 'success') return undefined;
    const timer = window.setTimeout(onClose, 15000);
    return () => window.clearTimeout(timer);
  }, [notice, onClose]);

  const isPass = notice.courseId === ALL_ACCESS_COURSE_ID;
  const until = notice.expiresAt && Number.isFinite(new Date(notice.expiresAt).getTime())
    ? ` until ${formatLongDate(notice.expiresAt)}`
    : '';

  let title: string;
  let text: string;
  if (notice.kind === 'pending') {
    title = 'Payment received';
    text = `Your access to ${notice.title || 'the course'} will appear shortly. You do not need to pay again; this message updates when it is active.`;
  } else if (isPass) {
    title = 'All Courses Access is active';
    text = `Every course is now open${until}: the Complete Typing Course and all exam courses.`;
  } else {
    title = 'Enrollment successful';
    text = `${notice.title || 'Your course'} is open${until}.`;
  }

  return (
    <div className={`purchase-notice is-${notice.kind}`} role="status" aria-live="polite">
      <div className="purchase-notice-copy">
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
      <div className="purchase-notice-actions">
        <Link to={MY_COURSES_PATH} className="purchase-notice-link" onClick={onClose}>Go to My Courses</Link>
        <button type="button" className="purchase-notice-close" onClick={onClose} aria-label="Close message">Close</button>
      </div>
    </div>
  );
};

export default PurchaseNotice;

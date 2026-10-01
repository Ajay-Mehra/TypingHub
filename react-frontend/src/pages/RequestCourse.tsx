import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheckCircle,
  faExclamationCircle,
  faLightbulb,
  faListUl,
  faPaperPlane,
  faSignInAlt,
  faSpinner
} from '@fortawesome/free-solid-svg-icons';
import UserAuthModal from '../components/Auth/UserAuthModal';
import { useAuth } from '../contexts/AuthContext';
import { courseAffiliateApi, formatDate, statusLabel } from '../services/courseAffiliate';
import '../styles/th-system.css';
import '../styles/th-doc.css';
import './courseAffiliate.css';

interface MyRequest {
  id: string;
  requestedTitle: string;
  targetExam: string;
  createdAt: string;
  status: string;
}

const emptyForm = { requestedTitle: '', targetExam: '', description: '', reason: '' };

const RequestCourse: React.FC = () => {
  const { user } = useAuth();
  const [openAuth, setOpenAuth] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [items, setItems] = useState<MyRequest[]>([]);
  const [saving, setSaving] = useState(false);

  const loadMine = () => courseAffiliateApi.myRequests()
    .then((data) => setItems((data.items || []) as unknown as MyRequest[]))
    .catch(() => setItems([]));

  useEffect(() => {
    if (user) loadMine();
  }, [user]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) {
      setOpenAuth(true);
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const result = await courseAffiliateApi.requestCourse(form);
      setMessage(String((result as { message?: string }).message || 'Your request was sent to TypingHub.'));
      setForm(emptyForm);
      loadMine();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the request.');
    } finally {
      setSaving(false);
    }
  };

  const set = (key: keyof typeof emptyForm) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <div id="request-course-page" className="th-scope th-doc">
      <Helmet>
        <title>Request a TypingHub course</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <section className="doc-section doc-head is-centered">
        <h1>Can&apos;t find the course you need?</h1>
        <p className="doc-head-lead">
          Tell TypingHub which course should exist. Requests from many students help decide what gets built next.
        </p>
      </section>

      <div className="doc-split">
        <div className="doc-split-main">
          <section className="doc-section" aria-labelledby="rc-form">
            <h2 className="home-section-heading" id="rc-form">
              <FontAwesomeIcon icon={faLightbulb} className="home-section-icon" aria-hidden="true" />
              Request a course
            </h2>
            <p className="home-section-subtext">A request does not publish a course. TypingHub reviews the demand and decides what to launch.</p>

            {!user ? (
              <div className="doc-callout">
                <p>Sign in to send a request. Your account keeps each request counted once.</p>
                <button className="th-btn th-btn--primary" type="button" onClick={() => setOpenAuth(true)}>
                  <FontAwesomeIcon icon={faSignInAlt} aria-hidden="true" /> Sign in
                </button>
              </div>
            ) : (
              <>
                {error && (
                  <div className="doc-form-error" role="alert">
                    <FontAwesomeIcon icon={faExclamationCircle} aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}
                {message && (
                  <div className="doc-form-note cpr-success" role="status">
                    <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
                    <p>{message}</p>
                  </div>
                )}
                <form onSubmit={submit}>
                  <div className="doc-form-grid">
                    <div className="doc-field doc-field-full">
                      <label htmlFor="rc-title">Course name <span className="doc-required">*</span></label>
                      <input type="text" id="rc-title" value={form.requestedTitle} onChange={set('requestedTitle')} required maxLength={140} placeholder="e.g. SSC CHSL advanced typing course" />
                    </div>
                    <div className="doc-field doc-field-full">
                      <label htmlFor="rc-exam">Target exam or purpose <span className="doc-optional">(Optional)</span></label>
                      <input type="text" id="rc-exam" value={form.targetExam} onChange={set('targetExam')} maxLength={120} />
                    </div>
                    <div className="doc-field doc-field-full">
                      <label htmlFor="rc-desc">Short description <span className="doc-optional">(Optional)</span></label>
                      <textarea id="rc-desc" rows={3} value={form.description} onChange={set('description')} maxLength={1000} />
                    </div>
                    <div className="doc-field doc-field-full">
                      <label htmlFor="rc-why">Why do you need this course? <span className="doc-optional">(Optional)</span></label>
                      <textarea id="rc-why" rows={3} value={form.reason} onChange={set('reason')} maxLength={1000} />
                    </div>
                  </div>
                  <div className="cpr-actions">
                    <button className="th-btn th-btn--primary" disabled={saving} type="submit">
                      <FontAwesomeIcon icon={saving ? faSpinner : faPaperPlane} className={saving ? 'fa-spin' : undefined} aria-hidden="true" />
                      {saving ? 'Sending…' : 'Send request'}
                    </button>
                    <Link className="th-btn th-btn--secondary" to="/typing-course">Back to courses</Link>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>

        <aside className="doc-split-aside">
          <section className="doc-section doc-aside-card" aria-labelledby="rc-mine">
            <div className="doc-aside-head">
              <span className="th-icon blue" aria-hidden="true"><FontAwesomeIcon icon={faListUl} /></span>
              <h2 id="rc-mine">Your requests</h2>
            </div>
            {items.length === 0 ? (
              <p className="cpr-note">{user ? 'You have not requested a course yet.' : 'Sign in to see your requests.'}</p>
            ) : (
              <ul className="cad-request-list">
                {items.map((item) => (
                  <li key={item.id}>
                    <strong>{item.requestedTitle}</strong>
                    <span className={`cad-status is-${item.status}`}>{statusLabel(item.status)}</span>
                    <small>{item.targetExam ? `${item.targetExam} · ` : ''}{formatDate(item.createdAt)}</small>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      <UserAuthModal isOpen={openAuth} onClose={() => setOpenAuth(false)} modalType="login" redirectOnSuccess={false} />
    </div>
  );
};

export default RequestCourse;

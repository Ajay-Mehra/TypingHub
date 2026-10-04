import React, { useState } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle, faExclamationCircle, faPaperPlane, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { API_CONFIG } from '../../config/api';

const EMPTY = { examName: '', expectedDate: '', notificationUrl: '', email: '', website: '' };

/**
 * "Request a live test for your exam". Requests go to the admin panel only;
 * nothing is shown publicly. `website` is a honeypot real users never see.
 */
const LiveExamRequestForm: React.FC = () => {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.examName.trim()) {
      setError('Please enter the exam name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await axios.post(`${API_CONFIG.BASE_URL}/live-exams/requests`, form);
      setDone(true);
      setForm(EMPTY);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not send your request. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="lt-request-note" role="status">
        <FontAwesomeIcon icon={faCheckCircle} aria-hidden="true" />
        <div>
          <p><strong>Request received.</strong> If a live test is scheduled for this exam, it appears on this page and on the Telegram channel.</p>
          <button type="button" className="th-btn th-btn--sm th-btn--secondary" onClick={() => setDone(false)}>
            Request another exam
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="lt-request-form" onSubmit={submit} noValidate>
      {error && (
        <div className="lt-request-error" role="alert">
          <FontAwesomeIcon icon={faExclamationCircle} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      <div className="lt-request-grid">
        <div className="lt-field lt-field-full">
          <label htmlFor="lr-exam">Exam name <span className="lt-required">*</span></label>
          <input id="lr-exam" type="text" value={form.examName} onChange={set('examName')} maxLength={120} required placeholder="e.g. SSC CHSL 2026 skill test" />
        </div>
        <div className="lt-field">
          <label htmlFor="lr-date">Expected typing test date <span className="lt-optional">(optional)</span></label>
          <input id="lr-date" type="date" value={form.expectedDate} onChange={set('expectedDate')} />
        </div>
        <div className="lt-field">
          <label htmlFor="lr-email">Email for a reply <span className="lt-optional">(optional)</span></label>
          <input id="lr-email" type="email" value={form.email} onChange={set('email')} maxLength={254} autoComplete="email" />
        </div>
        <div className="lt-field lt-field-full">
          <label htmlFor="lr-link">Official notification link <span className="lt-optional">(optional)</span></label>
          <input id="lr-link" type="url" value={form.notificationUrl} onChange={set('notificationUrl')} maxLength={500} placeholder="https://" />
        </div>
        <div className="lt-hp" aria-hidden="true">
          <label htmlFor="lr-website">Website</label>
          <input id="lr-website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
        </div>
      </div>
      <div className="lt-request-actions">
        <button className="th-btn th-btn--sm th-btn--primary" type="submit" disabled={saving}>
          <FontAwesomeIcon icon={saving ? faSpinner : faPaperPlane} className={saving ? 'fa-spin' : undefined} aria-hidden="true" />
          {saving ? 'Sending…' : 'Send request'}
        </button>
        <p className="lt-request-fine">Your email is used only to reply about this request.</p>
      </div>
    </form>
  );
};

export default LiveExamRequestForm;

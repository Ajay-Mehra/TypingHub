import React, { useEffect, useState, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faEdit,
  faTrash,
  faBriefcase,
  faBullhorn,
  faThumbtack,
  faEye,
  faEyeSlash
} from '@fortawesome/free-solid-svg-icons';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import { deleteDirectlyOrRequest } from '../../utils/contentDeletion';
import './NoticeManager.css';

interface AdminNotice {
  _id: string;
  type: 'recruitment' | 'announcement';
  title: string;
  body: string;
  roleType: string;
  location: string;
  openings: number;
  applyUrl: string;
  applyEmail: string;
  deadline: string | null;
  isPublished: boolean;
  pinned: boolean;
  order: number;
  internalNote?: string;
}

const ROLE_TYPES = ['', 'Full Time', 'Part Time', 'Internship', 'Volunteer', 'Contract'];

const EMPTY_FORM: Partial<AdminNotice> = {
  type: 'recruitment',
  title: '',
  body: '',
  roleType: 'Full Time',
  location: '',
  openings: 1,
  applyUrl: '',
  applyEmail: '',
  deadline: null,
  isPublished: false,
  pinned: false,
  order: 0,
  internalNote: ''
};

/** yyyy-mm-dd for <input type="date">, or '' when there is no deadline. */
const toDateInput = (value?: string | null): string => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
};

const NoticeManager: React.FC = () => {
  const { user } = useAuth();
  const superAdmin = isSuperAdminUser(user);
  const [notices, setNotices] = useState<AdminNotice[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<AdminNotice>>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const triggerAlert = (type: 'success' | 'error', msg: string) => {
    if (type === 'success') {
      setSuccess(msg);
      setError(null);
      setTimeout(() => setSuccess(null), 3000);
    } else {
      setError(msg);
      setSuccess(null);
      setTimeout(() => setError(null), 4000);
    }
  };

  const fetchNotices = useCallback(async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const res = await fetch(`${API_CONFIG.BASE_URL}/admin-notices`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Failed to fetch notices (${res.status})`);
      }
      const data = await res.json();
      setNotices(Array.isArray(data?.notices) ? data.notices : []);
    } catch (err: any) {
      triggerAlert('error', err.message || 'Could not load notices');
    } finally {
      if (isInitial) setInitialLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotices(true); }, [fetchNotices]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (notice: AdminNotice) => {
    setForm({ ...notice, deadline: toDateInput(notice.deadline) });
    setEditingId(notice._id);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title?.trim() || !form.body?.trim()) {
      triggerAlert('error', 'Title and description are both required');
      return;
    }

    setSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const res = await fetch(
        editingId ? `${API_CONFIG.BASE_URL}/admin-notices/${editingId}` : `${API_CONFIG.BASE_URL}/admin-notices`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form, deadline: form.deadline || null })
        }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Save failed (${res.status})`);
      }

      triggerAlert('success', editingId ? 'Notice updated' : 'Notice created');
      resetForm();
      fetchNotices();
    } catch (err: any) {
      triggerAlert('error', err.message || 'Could not save notice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'notice',
        itemId: id,
        itemName: title,
        confirmMessage: `Delete "${title}"? This cannot be undone.`,
        executeDelete: async () => {
          const token = getAccessToken();
          if (!token) throw new Error('Authentication required');
          const res = await fetch(`${API_CONFIG.BASE_URL}/admin-notices/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
          });
          if (!res.ok) throw new Error(`Delete failed (${res.status})`);
          fetchNotices();
        }
      });
      if (result === 'deleted') triggerAlert('success', 'Notice deleted');
      if (result === 'requested') triggerAlert('success', 'Deletion request sent to Super Admin');
    } catch (err: any) {
      triggerAlert('error', err.message || 'Could not delete notice');
    }
  };

  /** Publish toggle sends the whole record back, since PUT replaces fields. */
  const togglePublished = async (notice: AdminNotice) => {
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const res = await fetch(`${API_CONFIG.BASE_URL}/admin-notices/${notice._id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...notice,
          deadline: toDateInput(notice.deadline) || null,
          isPublished: !notice.isPublished
        })
      });
      if (!res.ok) throw new Error(`Update failed (${res.status})`);

      triggerAlert('success', notice.isPublished ? 'Moved to draft' : 'Published to the login page');
      fetchNotices();
    } catch (err: any) {
      triggerAlert('error', err.message || 'Could not update notice');
    }
  };

  const isRecruitment = form.type === 'recruitment';

  return (
    <div className="notice-mgr">
      <div className="notice-mgr-head">
        <div>
          <h2>Recruitment &amp; Notices</h2>
          <p>Published items appear on the admin login page at <code>/admin-secret-9382xj</code>, which is a public URL.</p>
        </div>
        <button className="nm-btn nm-btn--primary" onClick={() => (showForm ? resetForm() : setShowForm(true))}>
          <FontAwesomeIcon icon={faPlus} /> {showForm ? 'Cancel' : 'New Notice'}
        </button>
      </div>

      {error && <div className="nm-alert nm-alert--error">{error}</div>}
      {success && <div className="nm-alert nm-alert--success">{success}</div>}

      {showForm && (
        <form className="nm-form" onSubmit={handleSubmit}>
          <div className="nm-form-row">
            <label className="nm-field">
              <span>Type</span>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value as AdminNotice['type'] })}
              >
                <option value="recruitment">Recruitment — an open role</option>
                <option value="announcement">Announcement — a team notice</option>
              </select>
            </label>

            <label className="nm-field">
              <span>Title</span>
              <input
                type="text"
                maxLength={140}
                value={form.title || ''}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder={isRecruitment ? 'Content Writer — Typing Passages' : 'Passage review deadline'}
                required
              />
            </label>
          </div>

          <label className="nm-field">
            <span>Description</span>
            <textarea
              rows={4}
              maxLength={1200}
              value={form.body || ''}
              onChange={e => setForm({ ...form, body: e.target.value })}
              placeholder="What the role involves, or what the team needs to know."
              required
            />
            <small>{(form.body || '').length}/1200 — this text is public once published.</small>
          </label>

          {isRecruitment && (
            <>
              <div className="nm-form-row">
                <label className="nm-field">
                  <span>Role type</span>
                  <select value={form.roleType || ''} onChange={e => setForm({ ...form, roleType: e.target.value })}>
                    {ROLE_TYPES.map(rt => <option key={rt} value={rt}>{rt || '— none —'}</option>)}
                  </select>
                </label>

                <label className="nm-field">
                  <span>Location</span>
                  <input
                    type="text"
                    maxLength={80}
                    value={form.location || ''}
                    onChange={e => setForm({ ...form, location: e.target.value })}
                    placeholder="Remote / Delhi / Hybrid"
                  />
                </label>

                <label className="nm-field nm-field--narrow">
                  <span>Openings</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={form.openings ?? 1}
                    onChange={e => setForm({ ...form, openings: Number(e.target.value) })}
                  />
                </label>
              </div>

              <div className="nm-form-row">
                <label className="nm-field">
                  <span>Apply link</span>
                  <input
                    type="url"
                    value={form.applyUrl || ''}
                    onChange={e => setForm({ ...form, applyUrl: e.target.value })}
                    placeholder="https://forms.gle/..."
                  />
                </label>

                <label className="nm-field">
                  <span>Apply email <em>(used if no link)</em></span>
                  <input
                    type="email"
                    value={form.applyEmail || ''}
                    onChange={e => setForm({ ...form, applyEmail: e.target.value })}
                    placeholder="careers@typinghub.in"
                  />
                </label>

                <label className="nm-field">
                  <span>Deadline <em>(optional)</em></span>
                  <input
                    type="date"
                    value={toDateInput(form.deadline)}
                    onChange={e => setForm({ ...form, deadline: e.target.value || null })}
                  />
                </label>
              </div>
            </>
          )}

          <div className="nm-form-row">
            <label className="nm-field nm-field--narrow">
              <span>Order</span>
              <input
                type="number"
                value={form.order ?? 0}
                onChange={e => setForm({ ...form, order: Number(e.target.value) })}
              />
            </label>

            <label className="nm-check">
              <input
                type="checkbox"
                checked={!!form.pinned}
                onChange={e => setForm({ ...form, pinned: e.target.checked })}
              />
              <span>Pin to top</span>
            </label>

            <label className="nm-check">
              <input
                type="checkbox"
                checked={!!form.isPublished}
                onChange={e => setForm({ ...form, isPublished: e.target.checked })}
              />
              <span>Publish to the login page</span>
            </label>
          </div>

          <label className="nm-field">
            <span>Internal note <em>(never shown publicly)</em></span>
            <input
              type="text"
              maxLength={500}
              value={form.internalNote || ''}
              onChange={e => setForm({ ...form, internalNote: e.target.value })}
              placeholder="Who owns this posting, budget approved, etc."
            />
          </label>

          <div className="nm-form-actions">
            <button type="button" className="nm-btn" onClick={resetForm}>Cancel</button>
            <button type="submit" className="nm-btn nm-btn--primary" disabled={submitting}>
              {submitting ? 'Saving…' : editingId ? 'Update Notice' : 'Create Notice'}
            </button>
          </div>
        </form>
      )}

      {initialLoading ? (
        <div className="nm-empty">Loading notices…</div>
      ) : notices.length === 0 ? (
        <div className="nm-empty">
          <span className="nm-empty-icon"><FontAwesomeIcon icon={faBullhorn} /></span>
          <h3>No notices yet</h3>
          <p>Create a recruitment post or an announcement — published items show on the admin login page.</p>
        </div>
      ) : (
        <div className="nm-list">
          {notices.map(notice => (
            <article key={notice._id} className={`nm-item nm-item--${notice.type}${notice.pinned ? ' is-pinned' : ''}`}>
              <span className="nm-item-icon">
                <FontAwesomeIcon icon={notice.type === 'recruitment' ? faBriefcase : faBullhorn} />
              </span>

              <div className="nm-item-body">
                <div className="nm-item-titlerow">
                  <h3>{notice.title}</h3>
                  {notice.pinned && <span className="nm-tag nm-tag--pin"><FontAwesomeIcon icon={faThumbtack} /> Pinned</span>}
                  <span className={`nm-tag ${notice.isPublished ? 'nm-tag--live' : 'nm-tag--draft'}`}>
                    {notice.isPublished ? 'Live' : 'Draft'}
                  </span>
                </div>

                <p className="nm-item-desc">{notice.body}</p>

                <div className="nm-item-meta">
                  {notice.roleType && <span>{notice.roleType}</span>}
                  {notice.location && <span>{notice.location}</span>}
                  {!!notice.openings && <span>{notice.openings} opening{notice.openings === 1 ? '' : 's'}</span>}
                  {notice.deadline && <span>Closes {new Date(notice.deadline).toLocaleDateString('en-IN')}</span>}
                  {notice.internalNote && <span className="nm-item-note">Note: {notice.internalNote}</span>}
                </div>
              </div>

              <div className="nm-item-actions">
                <button className="nm-icon-btn" title={notice.isPublished ? 'Move to draft' : 'Publish'} onClick={() => togglePublished(notice)}>
                  <FontAwesomeIcon icon={notice.isPublished ? faEyeSlash : faEye} />
                </button>
                <button className="nm-icon-btn" title="Edit" onClick={() => handleEdit(notice)}>
                  <FontAwesomeIcon icon={faEdit} />
                </button>
                <button className="nm-icon-btn nm-icon-btn--danger" title="Delete" onClick={() => handleDelete(notice._id, notice.title)}>
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default NoticeManager;

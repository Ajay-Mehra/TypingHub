import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBroadcastTower,
  faCalendarAlt,
  faCheck,
  faCopy,
  faEdit,
  faInbox,
  faMagic,
  faPaperPlane,
  faPlus,
  faSave,
  faStopCircle,
  faTrash,
  faUndo
} from '@fortawesome/free-solid-svg-icons';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import { deleteDirectlyOrRequest } from '../../utils/contentDeletion';
import { ToastType } from '../../../components/Toast/Toast';

export type AdminLiveExamStatus = 'live' | 'later-today' | 'closed-today' | 'upcoming' | 'ended' | 'inactive';

export interface AdminLiveExam {
  _id: string;
  name: string;
  isLive: boolean;
  language?: 'English' | 'Hindi';
  practicePath?: string;
  passage?: string;
  passages?: string[];
  timeLimit: number;
  startTime?: string;
  endTime?: string;
  startDate?: string | null;
  endDate?: string | null;
  announceOnTelegram?: boolean;
  backspaceAllowed?: boolean;
  priority?: number;
  lastAnnouncedOn?: string;
  status?: AdminLiveExamStatus;
  createdAt?: string;
}

interface LiveExamRequestRow {
  _id: string;
  examName: string;
  expectedDate?: string;
  notificationUrl?: string;
  email?: string;
  handled: boolean;
  createdAt: string;
}

interface ExamFormState {
  name: string;
  language: 'English' | 'Hindi';
  timeLimit: string;
  startTime: string;
  endTime: string;
  startDate: string;
  endDate: string;
  passages: string[];
  practicePath: string;
  announceOnTelegram: boolean;
  backspaceAllowed: boolean;
  priority: string;
  isLive: boolean;
}

interface Props {
  exams: AdminLiveExam[];
  loading: boolean;
  telegramConfigured: boolean;
  superAdmin: boolean;
  reload: () => void;
  showToast: (type: ToastType, message: string) => void;
  editExamId: string | null;
  onEditConsumed: () => void;
}

const todayIst = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

const emptyForm = (): ExamFormState => ({
  name: '',
  language: 'English',
  timeLimit: '15',
  startTime: '10:00',
  endTime: '18:00',
  startDate: todayIst(),
  endDate: '',
  passages: [''],
  practicePath: '',
  announceOnTelegram: true,
  backspaceAllowed: true,
  priority: '',
  isLive: true
});

export const STATUS_LABEL: Record<AdminLiveExamStatus, string> = {
  live: 'LIVE NOW',
  'later-today': 'LATER TODAY',
  'closed-today': 'CLOSED TODAY',
  upcoming: 'SCHEDULED',
  ended: 'ENDED',
  inactive: 'OFF'
};

const authHeaders = () => ({
  Authorization: `Bearer ${getAccessToken()}`,
  'Content-Type': 'application/json'
});

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

const formatDay = (value?: string | null) => {
  if (!value) return '—';
  const d = new Date(`${value}T12:00:00+05:30`);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });
};

const LiveExamsPanel: React.FC<Props> = ({
  exams, loading, telegramConfigured, superAdmin, reload, showToast, editExamId, onEditConsumed
}) => {
  const [form, setForm] = useState<ExamFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [requests, setRequests] = useState<LiveExamRequestRow[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [hideHandled, setHideHandled] = useState(false);

  const startEdit = useCallback((exam: AdminLiveExam) => {
    const passages = exam.passages && exam.passages.length ? exam.passages : [exam.passage || ''];
    setForm({
      name: exam.name || '',
      language: exam.language === 'Hindi' ? 'Hindi' : 'English',
      timeLimit: String(exam.timeLimit || ''),
      startTime: exam.startTime && exam.endTime && exam.startTime !== exam.endTime ? exam.startTime : '00:00',
      endTime: exam.startTime && exam.endTime && exam.startTime !== exam.endTime ? exam.endTime : '23:59',
      startDate: exam.startDate || todayIst(),
      endDate: exam.endDate || '',
      passages,
      practicePath: exam.practicePath || '',
      announceOnTelegram: exam.announceOnTelegram !== false,
      backspaceAllowed: exam.backspaceAllowed !== false,
      priority: exam.priority && exam.priority < 999 ? String(exam.priority) : '',
      isLive: exam.isLive
    });
    setEditingId(exam._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Edit requests coming from the overview tab.
  useEffect(() => {
    if (!editExamId) return;
    const exam = exams.find(e => e._id === editExamId);
    if (exam) startEdit(exam);
    onEditConsumed();
  }, [editExamId, exams, startEdit, onEditConsumed]);

  const loadRequests = useCallback(async () => {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/live-exams/requests/admin`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setRequests(Array.isArray(data.requests) ? data.requests : []);
      }
    } catch (err) {
      console.error('Failed to load live exam requests:', err);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => { loadRequests(); }, [loadRequests]);

  const resetForm = () => { setForm(emptyForm()); setEditingId(null); };

  const setField = <K extends keyof ExamFormState>(key: K, value: ExamFormState[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  const setPassage = (index: number, value: string) =>
    setForm(prev => ({ ...prev, passages: prev.passages.map((p, i) => (i === index ? value : p)) }));

  const cleanPassages = () => {
    setForm(prev => ({
      ...prev,
      passages: prev.passages.map(p => p.replace(/[ \t]+/g, ' ').replace(/\n\s+/g, '\n').replace(/\s+\n/g, '\n').trim())
    }));
    showToast('info', 'Passages cleaned');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const passages = form.passages.map(p => p.trim()).filter(Boolean);
    if (!form.name.trim() || !form.endDate || !passages.length) {
      showToast('error', 'Exam name, last day and at least one passage are required.');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(
        editingId ? `${API_CONFIG.BASE_URL}/live-exams/${editingId}` : `${API_CONFIG.BASE_URL}/live-exams`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            ...form,
            name: form.name.trim(),
            timeLimit: Number(form.timeLimit),
            // Blank = no number (listed after the numbered exams).
            priority: form.priority.trim() ? Number(form.priority) : 999,
            passages
          })
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to save live test');
      showToast('success', editingId ? 'Live test updated' : 'Live test scheduled');
      resetForm();
      reload();
    } catch (err: any) {
      showToast('error', err.message || 'Error saving live test');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (exam: AdminLiveExam) => {
    setBusyId(exam._id);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/live-exams/${exam._id}/toggle-live`, { method: 'PATCH', headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to change status');
      showToast('success', `"${exam.name}" is now ${exam.isLive ? 'off' : 'active'}`);
      reload();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to change status');
    } finally {
      setBusyId(null);
    }
  };

  const announce = async (exam: AdminLiveExam) => {
    if (!window.confirm(`Post "${exam.name}" to the Telegram channel now?`)) return;
    setBusyId(exam._id);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/live-exams/${exam._id}/announce`, { method: 'POST', headers: authHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not announce');
      showToast('success', data.message || 'Posted to Telegram');
      reload();
    } catch (err: any) {
      showToast('error', err.message || 'Could not announce');
    } finally {
      setBusyId(null);
    }
  };

  const copyLink = (id: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/live-exam/${id}`);
    showToast('success', 'Candidate link copied');
  };

  const deleteExam = async (exam: AdminLiveExam) => {
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'live_exam',
        itemId: exam._id,
        itemName: exam.name || 'Live test',
        confirmMessage: 'Permanently delete this live test?',
        executeDelete: async () => {
          const res = await fetch(`${API_CONFIG.BASE_URL}/live-exams/${exam._id}`, { method: 'DELETE', headers: authHeaders() });
          if (!res.ok) throw new Error('Failed to delete live test');
          reload();
        }
      });
      if (result === 'deleted') showToast('success', 'Live test deleted');
      if (result === 'requested') showToast('success', 'Deletion request sent to Super Admin');
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete live test');
    }
  };

  const setHandled = async (row: LiveExamRequestRow, handled: boolean) => {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/live-exams/requests/${row._id}`, {
        method: 'PATCH', headers: authHeaders(), body: JSON.stringify({ handled })
      });
      if (!res.ok) throw new Error('Failed to update request');
      setRequests(prev => prev.map(r => (r._id === row._id ? { ...r, handled } : r)));
    } catch (err: any) {
      showToast('error', err.message || 'Failed to update request');
    }
  };

  const deleteRequest = async (row: LiveExamRequestRow) => {
    if (!window.confirm(`Delete the request for "${row.examName}"?`)) return;
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/live-exams/requests/${row._id}`, { method: 'DELETE', headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to delete request');
      setRequests(prev => prev.filter(r => r._id !== row._id));
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete request');
    }
  };

  // Group by exam name (case and spacing ignored); newest group first.
  const requestGroups = useMemo(() => {
    const groups = new Map<string, { name: string; rows: LiveExamRequestRow[]; open: number }>();
    requests.forEach(row => {
      const key = row.examName.trim().toLowerCase().replace(/\s+/g, ' ');
      const group = groups.get(key) || { name: row.examName, rows: [], open: 0 };
      group.rows.push(row);
      if (!row.handled) group.open += 1;
      groups.set(key, group);
    });
    return Array.from(groups.values())
      .map(g => ({ ...g, rows: g.rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }))
      .filter(g => !hideHandled || g.open > 0)
      .sort((a, b) => b.rows[0].createdAt.localeCompare(a.rows[0].createdAt));
  }, [requests, hideHandled]);

  const openRequests = requests.filter(r => !r.handled).length;

  return (
    <div className="passage-overview-view">
      <form onSubmit={handleSave} className="creator-full-editor-card">
        <div className="creator-field-label-row" style={{ paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
          <div className="head-title-group">
            <h3 className="section-subtitle" style={{ fontSize: '15px' }}>
              {editingId ? 'Edit Daily Live Test' : 'Schedule a Daily Live Test'}
            </h3>
            <span className="head-sub">Opens every day in the window below, from the start date to the last day. All times are IST.</span>
          </div>
          {editingId && (
            <button type="button" className="cancel-edit-btn" onClick={resetForm}>Cancel Editing</button>
          )}
        </div>

        <div className="live-exam-form-grid">
          <div className="exam-h-field-item field-name">
            <label className="creator-field-label" htmlFor="le-name">Exam name <span className="req-star">*</span></label>
            <input id="le-name" type="text" maxLength={120} placeholder="e.g. SSC CGL" value={form.name}
              onChange={e => setField('name', e.target.value)} className="creator-text-input" required />
          </div>
          <div className="exam-h-field-item field-timelimit">
            <label className="creator-field-label" htmlFor="le-lang">Language</label>
            <select id="le-lang" value={form.language} onChange={e => setField('language', e.target.value as ExamFormState['language'])} className="creator-text-input">
              <option value="English">English</option>
              <option value="Hindi">Hindi</option>
            </select>
          </div>
          <div className="exam-h-field-item field-timelimit">
            <label className="creator-field-label" htmlFor="le-dur">Duration (min) <span className="req-star">*</span></label>
            <input id="le-dur" type="number" min={1} max={60} value={form.timeLimit}
              onChange={e => setField('timeLimit', e.target.value)} className="creator-text-input" required />
          </div>
          <div className="exam-h-field-item field-timelimit">
            <label className="creator-field-label" htmlFor="le-priority">Page order (1 = first)</label>
            <input id="le-priority" type="number" min={1} max={999} placeholder="—" value={form.priority}
              onChange={e => setField('priority', e.target.value)} className="creator-text-input" />
          </div>
          <div className="exam-h-field-item field-path">
            <label className="creator-field-label" htmlFor="le-practice">Practice page (optional)</label>
            <input id="le-practice" type="text" placeholder="/ssc-cgl-test" value={form.practicePath}
              onChange={e => setField('practicePath', e.target.value)} className="creator-text-input" />
          </div>
        </div>

        <div className="live-exam-form-grid">
          <div className="exam-h-field-item field-date">
            <label className="creator-field-label" htmlFor="le-start-date">Start date (IST) <span className="req-star">*</span></label>
            <input id="le-start-date" type="date" value={form.startDate}
              onChange={e => setField('startDate', e.target.value)} className="creator-text-input" required />
          </div>
          <div className="exam-h-field-item field-date">
            <label className="creator-field-label" htmlFor="le-end-date">Last day (IST) <span className="req-star">*</span></label>
            <input id="le-end-date" type="date" value={form.endDate}
              onChange={e => setField('endDate', e.target.value)} className="creator-text-input" required />
          </div>
          <div className="exam-h-field-item field-time">
            <label className="creator-field-label" htmlFor="le-start-time">Window opens (IST) <span className="req-star">*</span></label>
            <input id="le-start-time" type="time" value={form.startTime}
              onChange={e => setField('startTime', e.target.value)} className="creator-text-input" required />
          </div>
          <div className="exam-h-field-item field-time">
            <label className="creator-field-label" htmlFor="le-end-time">Window closes (IST) <span className="req-star">*</span></label>
            <input id="le-end-time" type="time" value={form.endTime}
              onChange={e => setField('endTime', e.target.value)} className="creator-text-input" required />
          </div>
        </div>

        <div className="live-exam-options-row" role="group" aria-label="Options">
          <span className="creator-field-label">Options</span>
          <label className="live-exam-option">
            <input type="checkbox" checked={form.isLive} onChange={e => setField('isLive', e.target.checked)} /> Active
          </label>
          <label className="live-exam-option">
            <input type="checkbox" checked={form.announceOnTelegram} onChange={e => setField('announceOnTelegram', e.target.checked)} /> Announce on Telegram
          </label>
          <label className="live-exam-option">
            <input type="checkbox" checked={form.backspaceAllowed} onChange={e => setField('backspaceAllowed', e.target.checked)} /> Backspace allowed
          </label>
        </div>

        <div className="creator-field-group">
          <div className="creator-field-label-row">
            <label className="creator-field-label">
              Passages <span className="req-star">*</span>
              <span style={{ fontWeight: 500, color: '#64748b' }}> — one is used per day, rotating by IST date</span>
            </label>
            <div className="editor-quick-tools">
              <button type="button" onClick={cleanPassages} className="quick-tool-btn" title="Remove double spaces and extra line breaks">
                <FontAwesomeIcon icon={faMagic} /> Clean Spaces
              </button>
              {form.passages.length < 150 && (
                <button type="button" onClick={() => setField('passages', [...form.passages, ''])} className="quick-tool-btn">
                  <FontAwesomeIcon icon={faPlus} /> Add Passage
                </button>
              )}
            </div>
          </div>
          {form.passages.map((passage, index) => (
            <div className="creator-textarea-wrap" key={index} style={{ marginBottom: '10px' }}>
              <textarea
                aria-label={`Passage ${index + 1}`}
                value={passage}
                onChange={e => setPassage(index, e.target.value)}
                placeholder={`Passage ${index + 1}`}
                className="creator-textarea"
                rows={5}
              />
              <div className="creator-diagnostics-strip">
                <div className="diag-item"><span className="diag-label">Passage {index + 1}:</span><strong className="diag-val">{words(passage)} words</strong></div>
                <div className="diag-divider" aria-hidden="true"></div>
                <div className="diag-item"><span className="diag-label">Chars:</span><strong className="diag-val">{passage.length}</strong></div>
                <div className="diag-divider" aria-hidden="true"></div>
                <div className="diag-item"><span className="diag-label">5-char words:</span><strong className="diag-val diag-highlight">{Math.round(passage.length / 5)}</strong></div>
                {form.passages.length > 1 && (
                  <>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <button type="button" className="quick-tool-btn"
                      onClick={() => setField('passages', form.passages.filter((_, i) => i !== index))}>
                      <FontAwesomeIcon icon={faTrash} /> Remove
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="creator-actions-row">
          {editingId && (
            <button type="button" onClick={resetForm} className="creator-cancel-btn">Cancel</button>
          )}
          <button type="submit" disabled={saving} className="creator-submit-btn">
            <FontAwesomeIcon icon={editingId ? faSave : faPlus} />
            <span>{saving ? 'Saving…' : editingId ? 'Update Live Test' : 'Schedule Live Test'}</span>
          </button>
        </div>
      </form>

      <div className="recent-passages-card">
        <div className="recent-passages-head">
          <div className="head-title-group">
            <h4>Daily Live Tests ({exams.length})</h4>
            <span className="head-sub">
              Status is computed in IST. {telegramConfigured
                ? 'Telegram posts automatically once a day when a window opens.'
                : 'Telegram is not configured on the server, so nothing is posted.'}
            </span>
          </div>
        </div>
        <div className="passages-table-wrapper">
          <table className="passages-table exam-ops-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th className="col-dates">Dates (IST)</th>
                <th className="col-window">Daily Window</th>
                <th className="col-status">Status</th>
                <th className="col-actions col-actions-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>Loading…</td></tr>
              ) : exams.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>No live tests yet. Use the form above to schedule one.</td></tr>
              ) : exams.map(exam => {
                const status: AdminLiveExamStatus = exam.status || (exam.isLive ? 'upcoming' : 'inactive');
                const passageCount = exam.passages && exam.passages.length ? exam.passages.length : (exam.passage ? 1 : 0);
                return (
                  <tr key={exam._id}>
                    <td className="title-td">
                      <strong className="p-title" title={exam.name}>{exam.name}</strong>
                      <div className="p-meta-tags">
                        <span className="p-word-count">{exam.language || 'English'} · {exam.timeLimit} min</span>
                        <span className="p-word-count">{passageCount} passage{passageCount === 1 ? '' : 's'}</span>
                        <span className="p-word-count">Backspace: {exam.backspaceAllowed === false ? 'Off' : 'On'}</span>
                        {exam.announceOnTelegram === false && <span className="p-word-count">Telegram off</span>}
                        {exam.lastAnnouncedOn && <span className="p-word-count">Posted {formatDay(exam.lastAnnouncedOn)}</span>}
                      </div>
                    </td>
                    <td>
                      <span className="p-word-count"><FontAwesomeIcon icon={faCalendarAlt} /> {formatDay(exam.startDate)} → {formatDay(exam.endDate)}</span>
                    </td>
                    <td>
                      {exam.startTime && exam.endTime && exam.startTime !== exam.endTime
                        ? <span className="exam-timing-badge">{exam.startTime} – {exam.endTime}</span>
                        : <span style={{ color: '#94a3b8', fontSize: '12px' }}>All day</span>}
                    </td>
                    <td>
                      <span className={`exam-status-pill ${status === 'live' ? 'is-live' : 'is-offline'}`}>
                        <span className="status-dot"></span>
                        {STATUS_LABEL[status]}
                      </span>
                    </td>
                    <td className="passage-actions">
                      <div className="quick-actions-row">
                        <button type="button" disabled={busyId === exam._id}
                          className={`exam-live-toggle-btn ${exam.isLive ? 'stop-mode' : 'start-mode'}`}
                          onClick={() => toggleActive(exam)} title={exam.isLive ? 'Switch off' : 'Activate'}>
                          <FontAwesomeIcon icon={exam.isLive ? faStopCircle : faBroadcastTower} />
                          <span>{exam.isLive ? 'Switch off' : 'Activate'}</span>
                        </button>
                        <button type="button" className="directory-edit-btn is-icon" onClick={() => copyLink(exam._id)} title="Copy candidate link" aria-label={`Copy candidate link for ${exam.name}`}>
                          <FontAwesomeIcon icon={faCopy} />
                        </button>
                        <button type="button" className="directory-edit-btn" disabled={busyId === exam._id || !exam.isLive || status === 'ended'}
                          onClick={() => announce(exam)} title="Post to Telegram now">
                          <FontAwesomeIcon icon={faPaperPlane} /><span>Announce now</span>
                        </button>
                        <button type="button" className="directory-edit-btn is-icon" onClick={() => startEdit(exam)} title="Edit" aria-label={`Edit ${exam.name}`}>
                          <FontAwesomeIcon icon={faEdit} />
                        </button>
                        <button type="button" className="directory-edit-btn danger-btn is-icon" onClick={() => deleteExam(exam)} title="Delete" aria-label={`Delete ${exam.name}`}>
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="recent-passages-card">
        <div className="recent-passages-head">
          <div className="head-title-group">
            <h4><FontAwesomeIcon icon={faInbox} /> Student Requests ({openRequests} open / {requests.length} total)</h4>
            <span className="head-sub">Requests from the public form on /live-typing-test, grouped by exam name, newest first. Never shown publicly.</span>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px' }}>
            <input type="checkbox" checked={hideHandled} onChange={e => setHideHandled(e.target.checked)} /> Hide handled
          </label>
        </div>
        <div className="passages-table-wrapper">
          <table className="passages-table exam-ops-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th className="col-date">Expected date</th>
                <th className="col-contact">Notification / email</th>
                <th className="col-date">Received</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loadingRequests ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>Loading…</td></tr>
              ) : requestGroups.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>No requests.</td></tr>
              ) : requestGroups.map(group => (
                <React.Fragment key={group.name.toLowerCase()}>
                  <tr>
                    <td colSpan={5} style={{ background: '#f8fafc' }}>
                      <strong>{group.name}</strong>{' '}
                      <span className="exam-timing-badge">{group.rows.length} request{group.rows.length === 1 ? '' : 's'}{group.open ? ` · ${group.open} open` : ''}</span>
                    </td>
                  </tr>
                  {group.rows.filter(row => !hideHandled || !row.handled).map(row => (
                    <tr key={row._id} style={row.handled ? { opacity: 0.55 } : undefined}>
                      <td>{row.examName}</td>
                      <td>{formatDay(row.expectedDate)}</td>
                      <td className="contact-td">
                        {row.notificationUrl && (
                          <div><a href={row.notificationUrl} target="_blank" rel="noopener noreferrer nofollow" title={row.notificationUrl}>{row.notificationUrl}</a></div>
                        )}
                        {row.email && <div title={row.email}>{row.email}</div>}
                        {!row.notificationUrl && !row.email && '—'}
                      </td>
                      <td>{new Date(row.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}</td>
                      <td className="passage-actions">
                        <div className="quick-actions-row">
                          <button type="button" className="directory-edit-btn" onClick={() => setHandled(row, !row.handled)}>
                            <FontAwesomeIcon icon={row.handled ? faUndo : faCheck} /><span>{row.handled ? 'Reopen' : 'Mark handled'}</span>
                          </button>
                          {superAdmin && (
                            <button type="button" className="directory-edit-btn danger-btn is-icon" onClick={() => deleteRequest(row)} title="Delete request" aria-label="Delete request">
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LiveExamsPanel;

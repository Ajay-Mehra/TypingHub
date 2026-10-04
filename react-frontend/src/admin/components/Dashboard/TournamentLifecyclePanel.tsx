import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faPlus, faStopCircle, faFilePdf, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../../../contexts/CompetitionContext';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import { ToastType } from '../../../components/Toast/Toast';

/**
 * Tournament details (title, duration, IST schedule) plus the lifecycle
 * actions: start a new competition (archives the current one, keeping its
 * registrations and results) and cancel-with-refunds. Also lists past
 * competitions with their PDF results.
 */

interface HistoryRow {
  _id: string;
  title: string;
  createdAt: string;
  archivedAt: string | null;
  cancelledAt: string | null;
  status: string;
  entryFee: number;
  totalRegistrations: number;
  totalParticipants: number;
  resultsPublished: boolean;
}

interface Props {
  superAdmin: boolean;
  showToast: (type: ToastType, message: string) => void;
  /** Reload registrations/results in the parent after a lifecycle change. */
  onChanged: () => void;
}

const IST_OFFSET_MS = 330 * 60 * 1000;

/** ISO instant → value for <input type="datetime-local"> shown in IST. */
const toIstInput = (iso?: string | null) => {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  if (!Number.isFinite(t)) return '';
  return new Date(t + IST_OFFSET_MS).toISOString().slice(0, 16);
};

/** datetime-local value entered in IST → ISO instant (or null when blank). */
const fromIstInput = (value: string) => (value ? new Date(`${value}:00+05:30`).toISOString() : null);

const authHeaders = () => ({ Authorization: `Bearer ${getAccessToken() || ''}` });

const TournamentLifecyclePanel: React.FC<Props> = ({ superAdmin, showToast, onChanged }) => {
  const { competitionStatus, updateCompetitionSettings, fetchCompetitionStatus } = useCompetition();
  const [title, setTitle] = useState('');
  const [minutes, setMinutes] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<HistoryRow[]>([]);

  useEffect(() => {
    if (!competitionStatus) return;
    setTitle(competitionStatus.title || '');
    setMinutes(competitionStatus.durationSeconds ? String(Math.round(competitionStatus.durationSeconds / 60)) : '');
    setStartAt(toIstInput(competitionStatus.startDate));
    setEndAt(toIstInput(competitionStatus.endDate));
  }, [competitionStatus]);

  const loadHistory = useCallback(async () => {
    try {
      const res = await axios.get(`${API_CONFIG.BASE_URL}/competition/admin/history`, { headers: authHeaders() });
      if (res.data?.success && Array.isArray(res.data.data)) setHistory(res.data.data);
    } catch {
      // History is informational; the rest of the panel still works.
    }
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const handleSaveDetails = async () => {
    const mins = parseInt(minutes, 10);
    if (!Number.isInteger(mins) || mins < 1 || mins > 120) {
      showToast('error', 'Duration must be between 1 and 120 minutes.');
      return;
    }
    setSaving(true);
    const result = await updateCompetitionSettings({
      title: title.trim(),
      durationSeconds: mins * 60,
      startDate: fromIstInput(startAt),
      endDate: fromIstInput(endAt)
    });
    setSaving(false);
    if (result.success) {
      showToast('success', 'Competition details saved');
      loadHistory();
    } else {
      showToast('error', result.message || 'Failed to save details');
    }
  };

  const handleStartNew = async () => {
    if (!window.confirm('Start a new competition? The current one is archived (its registrations and results stay available below) and a new, closed competition is created with the same fee and prizes. You then set its passage and open registration.')) return;
    setBusy(true);
    try {
      const res = await axios.post(`${API_CONFIG.BASE_URL}/competition/admin/new`, {}, { headers: authHeaders() });
      showToast('success', res.data?.message || 'New competition created');
      await fetchCompetitionStatus();
      onChanged();
      loadHistory();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Could not start a new competition');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel this competition and refund every paid entry fee through Razorpay? Registration and the test are closed immediately. This cannot be undone.')) return;
    setBusy(true);
    try {
      const res = await axios.post(`${API_CONFIG.BASE_URL}/competition/admin/cancel`, {}, { headers: authHeaders() });
      showToast(res.data?.data?.failed ? 'error' : 'success', res.data?.message || 'Competition cancelled');
      await fetchCompetitionStatus();
      onChanged();
      loadHistory();
    } catch (err: any) {
      showToast('error', err.response?.data?.message || 'Could not cancel the competition');
    } finally {
      setBusy(false);
    }
  };

  const downloadPdf = async (row: HistoryRow) => {
    try {
      const res = await axios.get(`${API_CONFIG.BASE_URL}/competition/admin/download-results`, {
        headers: authHeaders(),
        params: { competitionId: row._id },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `competition-results-${row._id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      showToast('error', 'No results to download for that competition');
    }
  };

  const cancelled = competitionStatus?.status === 'cancelled';
  const passageMissing = competitionStatus?.hasUsablePassage === false;

  return (
    <div className="creator-full-editor-card">
      <div className="creator-field-label-row" style={{ paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
        <div className="head-title-group">
          <h3 className="section-subtitle" style={{ fontSize: '15px' }}>Competition Details &amp; Lifecycle</h3>
        </div>
      </div>

      {(passageMissing || cancelled) && (
        <p className="toggle-desc" style={{ color: '#b45309', margin: '10px 0 0' }}>
          <FontAwesomeIcon icon={faExclamationTriangle} />{' '}
          {cancelled
            ? 'This competition is cancelled. Start a new competition to run another one.'
            : 'No passage is set yet. The live test cannot be switched on until you save a passage of at least 50 characters.'}
        </p>
      )}

      <div className="exam-horizontal-fields-row">
        <div className="exam-h-field-item field-name">
          <label className="creator-field-label" htmlFor="tournament-title">Title</label>
          <input id="tournament-title" type="text" className="creator-text-input" value={title} maxLength={120}
            onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="exam-h-field-item field-timelimit">
          <label className="creator-field-label" htmlFor="tournament-minutes">Duration (minutes)</label>
          <input id="tournament-minutes" type="text" inputMode="numeric" className="creator-text-input" value={minutes}
            onChange={(e) => { if (/^\d*$/.test(e.target.value)) setMinutes(e.target.value); }} />
        </div>
        <div className="exam-h-field-item field-date">
          <label className="creator-field-label" htmlFor="tournament-start">Starts (IST)</label>
          <input id="tournament-start" type="datetime-local" className="creator-text-input" value={startAt}
            onChange={(e) => setStartAt(e.target.value)} />
        </div>
        <div className="exam-h-field-item field-date">
          <label className="creator-field-label" htmlFor="tournament-end">Ends (IST)</label>
          <input id="tournament-end" type="datetime-local" className="creator-text-input" value={endAt}
            onChange={(e) => setEndAt(e.target.value)} />
        </div>
      </div>
      <p className="toggle-desc" style={{ margin: '6px 0 0' }}>
        Start and end times are shown to entrants for information. Registration and the test still open and close only with the switches above.
      </p>

      <div className="creator-actions-row" style={{ gap: '10px', flexWrap: 'wrap' }}>
        <button type="button" className="creator-submit-btn" onClick={handleSaveDetails} disabled={saving || cancelled}>
          <FontAwesomeIcon icon={faSave} />
          <span>{saving ? 'Saving...' : 'Save Details'}</span>
        </button>
        <button type="button" className="pdf-download-btn" onClick={handleStartNew} disabled={busy}>
          <FontAwesomeIcon icon={faPlus} />
          <span>Start New Competition</span>
        </button>
        {superAdmin && !cancelled && competitionStatus?.exists !== false && (
          <button type="button" className="danger-action-pill-btn" onClick={handleCancel} disabled={busy}>
            <FontAwesomeIcon icon={faStopCircle} />
            <span>Cancel &amp; Refund Entry Fees</span>
          </button>
        )}
      </div>

      {history.length > 0 && (
        <div className="passages-table-wrapper" style={{ marginTop: '16px' }}>
          <table className="passages-table">
            <thead>
              <tr>
                <th style={{ width: '32%' }}>Competition</th>
                <th style={{ width: '16%' }}>Status</th>
                <th style={{ width: '18%' }}>Registered / Attempted</th>
                <th style={{ width: '16%' }}>Created</th>
                <th style={{ width: '18%' }}>Results</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row, index) => (
                <tr key={row._id}>
                  <td className="title-td">
                    <strong className="p-title">{row.title || 'Competition'}</strong>
                    <div className="p-meta-tags">
                      <span className="p-word-count">{index === 0 ? 'Current' : 'Archived'}</span>
                      <span className="p-word-count">{row.entryFee > 0 ? `₹${row.entryFee} entry` : 'Free entry'}</span>
                    </div>
                  </td>
                  <td>{row.status.toUpperCase()}</td>
                  <td>{`${row.totalRegistrations} / ${row.totalParticipants}`}</td>
                  <td>{row.createdAt ? new Date(row.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                  <td>
                    {row.totalParticipants > 0 ? (
                      <button type="button" className="quick-tool-btn" onClick={() => downloadPdf(row)}>
                        <FontAwesomeIcon icon={faFilePdf} /> PDF
                      </button>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TournamentLifecyclePanel;

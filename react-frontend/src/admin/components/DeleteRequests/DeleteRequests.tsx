import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { API_CONFIG } from '../../../config/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck, faTimes, faSpinner, faTrash,
  faExclamationTriangle, faLock, faSearch, faSyncAlt,
  faFileAlt, faKeyboard, faQuestionCircle, faCalendarAlt, faUserTie
} from '@fortawesome/free-solid-svg-icons';
import './DeleteRequests.css';
import { getAccessToken } from '../../../utils/authToken';

interface DeleteRequest {
  _id: string;
  type: 'passage' | 'test' | 'question' | 'live_exam' | 'blog' | 'product' | 'order' | 'course' | 'coupon' | 'hero_slide' | 'notice';
  itemId: string;
  itemName: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedBy: { id: string; email: string };
  createdAt: string;
}

const DeleteRequests: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [requests, setRequests] = useState<DeleteRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchText, setSearchText] = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const res = await fetch(`${API_CONFIG.BASE_URL}/delete-requests`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Failed to load delete requests (${res.status})`);
      }
      setRequests(await res.json());
    } catch (err: any) {
      setError(err.message || 'Failed to load delete requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchRequests(); 
  }, []);

  const handleApprove = async (id: string) => {
    if (!window.confirm('Approve this deletion request? The item and associated records will be permanently removed.')) return;
    setActionLoadingId(id);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/delete-requests/${id}/approve`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to approve delete request');
      }
      setRequests(prev => prev.map(r => r._id === id ? { ...r, status: 'approved' } : r));
      fetchRequests();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!window.confirm('Reject this item deletion request?')) return;
    setActionLoadingId(id);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/delete-requests/${id}/reject`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to reject delete request');
      }
      setRequests(prev => prev.map(r => r._id === id ? { ...r, status: 'rejected' } : r));
      fetchRequests();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  if (user && user.role !== 'super_admin') {
    return (
      <div style={{ textAlign: 'center', padding: '40px 20px', background: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <FontAwesomeIcon icon={faLock} size="3x" style={{ color: '#dc2626', marginBottom: '14px' }} />
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Access Denied</h2>
        <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px 0' }}>Only Super Administrators have clearance to approve item deletion requests.</p>
        <button onClick={() => navigate('/admin/dashboard')} className="cc-primary-btn">Back to Dashboard</button>
      </div>
    );
  }

  const filtered = requests
    .filter(r => filter === 'all' || r.status === filter)
    .filter(r => 
      !searchText ||
      r.itemName.toLowerCase().includes(searchText.toLowerCase()) ||
      r.type.toLowerCase().includes(searchText.toLowerCase()) ||
      (r.requestedBy?.email && r.requestedBy.email.toLowerCase().includes(searchText.toLowerCase())) ||
      r.itemId.toLowerCase().includes(searchText.toLowerCase())
    );

  const counts = {
    all: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'passage': return faFileAlt;
      case 'test': return faKeyboard;
      case 'question': return faQuestionCircle;
      default: return faTrash;
    }
  };

  return (
    <div className="delete-requests-container">
      {/* Top Filter Bar */}
      <div className="dr-fixed-topbar">
        <div className="dr-filter-pills-group">
          {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
            <button
              key={f}
              type="button"
              className={`dr-filter-pill ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              <span>{f.charAt(0).toUpperCase() + f.slice(1)}</span>
              <span className="dr-count-badge">{counts[f]}</span>
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="cc-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input 
              type="text" 
              placeholder="Search by title, type, or requester..." 
              className="cc-search-input"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ minWidth: '240px' }}
            />
          </div>

          <button 
            type="button" 
            className="cc-secondary-btn"
            title="Refresh List"
            onClick={fetchRequests}
            disabled={loading}
          >
            <FontAwesomeIcon icon={loading ? faSpinner : faSyncAlt} spin={loading} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="admin-alert alert-error" style={{ marginBottom: '14px' }}>
          <FontAwesomeIcon icon={faExclamationTriangle} style={{ marginRight: '6px' }} />
          {error}
        </div>
      )}

      {/* Main Table Card */}
      <div className="dr-table-card">
        <div className="ar-table-header-title">
          <h3>
            <FontAwesomeIcon icon={faTrash} style={{ color: '#ea580c' }} />
            <span>Content Deletion Approval Queue ({filtered.length})</span>
          </h3>
          <span style={{ fontSize: '11.5px', color: '#64748b' }}>
            Permanent database deletion authorization
          </span>
        </div>

        <div className="dr-table-wrap">
          <table className="dr-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Target Item Details</th>
                <th>Requested By</th>
                <th>Request Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Authorization Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(req => {
                const isProcessing = actionLoadingId === req._id;
                return (
                  <tr key={req._id}>
                    <td>
                      <span className={`dr-type-badge ${req.type}`}>
                        <FontAwesomeIcon icon={getTypeIcon(req.type)} />
                        {req.type}
                      </span>
                    </td>
                    <td>
                      <div className="dr-item-cell">
                        <span className="dr-item-title">{req.itemName}</span>
                        <span className="dr-item-id">ID: {req.itemId}</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', color: '#334155', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <FontAwesomeIcon icon={faUserTie} style={{ color: '#94a3b8', fontSize: '10px' }} />
                        {req.requestedBy?.email || 'Sub-Admin'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '11.5px', color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <FontAwesomeIcon icon={faCalendarAlt} style={{ color: '#94a3b8', fontSize: '10px' }} />
                        {new Date(req.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <span className={`dr-status-badge ${req.status}`}>
                        {req.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div className="dr-actions">
                        {isProcessing ? (
                          <FontAwesomeIcon icon={faSpinner} spin style={{ color: '#1e3a8a' }} />
                        ) : req.status === 'pending' ? (
                          <>
                            <button
                              type="button"
                              className="ar-btn approve"
                              onClick={() => handleApprove(req._id)}
                              title="Approve Permanent Deletion"
                            >
                              <FontAwesomeIcon icon={faCheck} />
                              <span>Approve Deletion</span>
                            </button>
                            <button
                              type="button"
                              className="ar-btn reject"
                              onClick={() => handleReject(req._id)}
                              title="Reject Deletion Request"
                            >
                              <FontAwesomeIcon icon={faTimes} />
                              <span>Reject</span>
                            </button>
                          </>
                        ) : (
                          <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                            {req.status === 'approved' ? 'Deleted' : 'Rejected'}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                    {loading ? 'Fetching deletion requests...' : 'No deletion requests found matching your filter.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DeleteRequests;

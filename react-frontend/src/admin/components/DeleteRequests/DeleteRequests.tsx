import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { API_CONFIG } from '../../../config/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck, faTimes, faSpinner, faTrash,
  faExclamationTriangle, faLock
} from '@fortawesome/free-solid-svg-icons';
import './DeleteRequests.css';
import { getAccessToken } from '../../../utils/authToken';

interface DeleteRequest {
  _id: string;
  type: 'passage' | 'test' | 'question';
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
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const res = await fetch(`${API_CONFIG.BASE_URL}/delete-requests`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || `Failed (${res.status})`);
      setRequests(await res.json());
    } catch (err: any) {
      setError(err.message || 'Failed to load delete requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleApprove = async (id: string) => {
    if (!window.confirm('Approve this delete request?')) return;
    setLoading(true);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/delete-requests/${id}/approve`, {
        method: 'PUT', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Failed');
      fetchRequests();
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleReject = async (id: string) => {
    if (!window.confirm('Reject this delete request?')) return;
    setLoading(true);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/delete-requests/${id}/reject`, {
        method: 'PUT', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Failed');
      fetchRequests();
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  if (user && user.role !== 'super_admin') {
    return (
      <div className="access-denied">
        <FontAwesomeIcon icon={faLock} size="3x" />
        <h2>Access Denied</h2>
        <p>Only super administrators can access delete requests.</p>
        <button onClick={() => navigate('/admin/dashboard')} className="back-btn">Back to Dashboard</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="delete-requests-loading">
        <FontAwesomeIcon icon={faSpinner} spin size="2x" />
        <p>Loading delete requests...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="delete-requests-error">
        <FontAwesomeIcon icon={faExclamationTriangle} size="2x" />
        <p>{error}</p>
        <button onClick={fetchRequests} className="retry-btn">Retry</button>
      </div>
    );
  }

  const filtered = requests.filter(r => filter === 'all' || r.status === filter);
  const counts = {
    all: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  return (
    <div className="delete-requests-container">

      {/* Fixed header */}
      <div className="delete-requests-fixed-header">
        <div className="dr-page-header">
          <h2>Delete Requests</h2>
          <p>Review and approve or reject deletion requests from sub-admins</p>
        </div>

        <div className="dr-filter-bar">
          {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
            <button
              key={f}
              className={`dr-filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable content */}
      <div className="dr-scrollable">
        {filtered.length === 0 ? (
          <div className="dr-empty">
            <FontAwesomeIcon icon={faTrash} size="2x" />
            <p>No {filter === 'all' ? '' : filter} delete requests found</p>
          </div>
        ) : (
          <div className="dr-table-card">
            <div className="dr-table-wrap">
              <table className="dr-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Item Name</th>
                    <th>Requested By</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(req => (
                    <tr key={req._id}>
                      <td>
                        <span className="dr-type-badge">{req.type}</span>
                      </td>
                      <td>{req.itemName}</td>
                      <td>{req.requestedBy.email}</td>
                      <td>{new Date(req.createdAt).toLocaleDateString('en-IN')}</td>
                      <td>
                        <span className={`dr-status-badge ${req.status}`}>
                          {req.status}
                        </span>
                      </td>
                      <td>
                        {req.status === 'pending' ? (
                          <div className="dr-actions">
                            <button className="dr-btn approve" onClick={() => handleApprove(req._id)} title="Approve">
                              <FontAwesomeIcon icon={faCheck} />
                            </button>
                            <button className="dr-btn reject" onClick={() => handleReject(req._id)} title="Reject">
                              <FontAwesomeIcon icon={faTimes} />
                            </button>
                          </div>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeleteRequests;

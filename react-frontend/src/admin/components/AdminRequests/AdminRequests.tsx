import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck, faTimes, faTrash, faSpinner,
  faExclamationTriangle, faUserCheck, faUserClock, faEye, faLock
} from '@fortawesome/free-solid-svg-icons';
import './AdminRequests.css';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';

interface Admin {
  _id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  aadharNumber: string;
  aadharImage: string;
  isApproved: boolean;
  registrationDate: string;
  role: 'super_admin' | 'sub_admin';
}

const STATIC_FILE_BASE_URL = API_CONFIG.STATIC_URL;

const AdminRequests: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pendingAdmins, setPendingAdmins] = useState<Admin[]>([]);
  const [approvedAdmins, setApprovedAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showApproved, setShowApproved] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'super_admin') {
      navigate('/admin/dashboard');
      return;
    }
    fetchAdminRequests();
  }, [user, navigate]);

  const fetchAdminRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const response = await fetch(`${API_CONFIG.BASE_URL}/admin/requests`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || `Failed to fetch admin requests (${response.status})`);
      }
      const data = await response.json();
      setPendingAdmins(data.pendingAdmins || []);
      setApprovedAdmins(data.approvedAdmins || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin requests');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    if (!window.confirm('Approve this admin?')) return;
    setLoading(true);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/approve/${id}`, {
        method: 'PUT', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Failed');
      fetchAdminRequests();
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleReject = async (id: string) => {
    if (!window.confirm('Reject this admin?')) return;
    setLoading(true);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/reject/${id}`, {
        method: 'PUT', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Failed');
      fetchAdminRequests();
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleRemove = async (id: string) => {
    if (!window.confirm('Remove this admin?')) return;
    setLoading(true);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/remove/${id}`, {
        method: 'DELETE', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'Failed');
      fetchAdminRequests();
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  if (user && user.role !== 'super_admin') {
    return (
      <div className="access-denied">
        <FontAwesomeIcon icon={faLock} size="3x" />
        <h2>Access Denied</h2>
        <p>Only super administrators can access admin requests.</p>
        <button onClick={() => navigate('/admin/dashboard')} className="back-btn">Back to Dashboard</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="admin-requests-loading">
        <FontAwesomeIcon icon={faSpinner} spin size="2x" />
        <p>Loading admin requests...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-requests-error">
        <FontAwesomeIcon icon={faExclamationTriangle} size="2x" />
        <p>{error}</p>
        <button onClick={fetchAdminRequests} className="retry-btn">Retry</button>
      </div>
    );
  }

  const currentList = showApproved ? approvedAdmins : pendingAdmins;

  return (
    <div className="admin-requests-container">

      {/* Fixed header */}
      <div className="admin-requests-fixed-header">
        <div className="ar-page-header">
          <h2>Admin Requests Management</h2>
          <p>Approve, reject or remove sub-administrator accounts</p>
        </div>

        <div className="ar-tabs">
          <button
            className={`ar-tab-btn ${!showApproved ? 'active' : ''}`}
            onClick={() => setShowApproved(false)}
          >
            <FontAwesomeIcon icon={faUserClock} />
            Pending ({pendingAdmins.length})
          </button>
          <button
            className={`ar-tab-btn ${showApproved ? 'active' : ''}`}
            onClick={() => setShowApproved(true)}
          >
            <FontAwesomeIcon icon={faUserCheck} />
            Approved ({approvedAdmins.length})
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="ar-scrollable">
        {currentList.length === 0 ? (
          <div className="ar-empty">
            <FontAwesomeIcon icon={showApproved ? faUserCheck : faUserClock} size="2x" />
            <p>{showApproved ? 'No approved admins found' : 'No pending admin requests'}</p>
          </div>
        ) : (
          <div className="ar-table-card">
            <div className="ar-table-card-header">
              <h3>{showApproved ? 'Approved Admins' : 'Pending Requests'}</h3>
            </div>
            <div className="ar-table-wrap">
              <table className="ar-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Aadhar No.</th>
                    <th>Aadhar Image</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentList.map(admin => {
                    const aadharFilename = admin.aadharImage
                      ? admin.aadharImage.replace(/^[\\/]?uploads[\\/]/, '')
                      : null;
                    return (
                      <tr key={admin._id} className={showApproved ? 'approved-row' : 'pending-row'}>
                        <td>{admin.name}</td>
                        <td>{admin.email}</td>
                        <td>{admin.phone}</td>
                        <td>{admin.address}</td>
                        <td>{admin.aadharNumber}</td>
                        <td>
                          {aadharFilename ? (
                            <a
                              href={`${STATIC_FILE_BASE_URL}/${aadharFilename}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ar-aadhar-link"
                            >
                              <FontAwesomeIcon icon={faEye} /> View
                            </a>
                          ) : 'N/A'}
                        </td>
                        <td>{new Date(admin.registrationDate).toLocaleDateString('en-IN')}</td>
                        <td>
                          <div className="ar-actions">
                            {showApproved ? (
                              <button className="ar-btn remove" onClick={() => handleRemove(admin._id)} title="Remove">
                                <FontAwesomeIcon icon={faTrash} />
                              </button>
                            ) : (
                              <>
                                <button className="ar-btn approve" onClick={() => handleApprove(admin._id)} title="Approve">
                                  <FontAwesomeIcon icon={faCheck} />
                                </button>
                                <button className="ar-btn reject" onClick={() => handleReject(admin._id)} title="Reject">
                                  <FontAwesomeIcon icon={faTimes} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminRequests;

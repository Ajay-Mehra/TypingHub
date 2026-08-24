import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck, faTimes, faTrash, faSpinner,
  faExclamationTriangle, faUserCheck, faUserClock, faEye, faLock,
  faDownload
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

const AdminRequests: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pendingAdmins, setPendingAdmins] = useState<Admin[]>([]);
  const [approvedAdmins, setApprovedAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showApproved, setShowApproved] = useState(false);
  
  // Modal for Viewing Secure Aadhar Card
  const [viewingAadhar, setViewingAadhar] = useState<{ name: string; url: string } | null>(null);
  const [aadharLoading, setAadharLoading] = useState(false);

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
    if (!window.confirm('Approve this admin request?')) return;
    setActionLoadingId(id);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/requests/approve/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to approve admin');
      }
      // Optimistically update list
      const approvedAdmin = pendingAdmins.find(a => a._id === id);
      if (approvedAdmin) {
        setPendingAdmins(prev => prev.filter(a => a._id !== id));
        setApprovedAdmins(prev => [{ ...approvedAdmin, isApproved: true }, ...prev]);
      }
      fetchAdminRequests();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!window.confirm('Reject and delete this admin request?')) return;
    setActionLoadingId(id);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/requests/reject/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to reject admin');
      }
      // Optimistically remove from pending
      setPendingAdmins(prev => prev.filter(a => a._id !== id));
      fetchAdminRequests();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRemove = async (id: string) => {
    if (!window.confirm('Permanently remove this approved administrator?')) return;
    setActionLoadingId(id);
    try {
      const token = getAccessToken();
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/requests/remove/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Failed to remove admin');
      }
      // Optimistically remove from approved list
      setApprovedAdmins(prev => prev.filter(a => a._id !== id));
      fetchAdminRequests();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Securely Fetch and View Aadhar Card
  const handleViewAadhar = async (admin: Admin) => {
    if (!admin.aadharImage) {
      alert('No Aadhar image uploaded for this applicant.');
      return;
    }
    const filename = admin.aadharImage.replace(/^[\\/]?uploads[\\/]/, '');
    const token = getAccessToken();
    setAadharLoading(true);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/auth/aadhar/${filename}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Could not securely load Aadhar image');
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      setViewingAadhar({ name: admin.name, url: objectUrl });
    } catch (err: any) {
      alert(err.message || 'Failed to open Aadhar image');
    } finally {
      setAadharLoading(false);
    }
  };

  const closeAadharModal = () => {
    if (viewingAadhar?.url) {
      URL.revokeObjectURL(viewingAadhar.url);
    }
    setViewingAadhar(null);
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

  if (loading && !actionLoadingId) {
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
                    <th>Aadhar Document</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentList.map(admin => {
                    const isProcessing = actionLoadingId === admin._id;
                    return (
                      <tr key={admin._id} className={showApproved ? 'approved-row' : 'pending-row'}>
                        <td><strong>{admin.name}</strong></td>
                        <td>{admin.email}</td>
                        <td>{admin.phone}</td>
                        <td>{admin.address}</td>
                        <td>{admin.aadharNumber}</td>
                        <td>
                          {admin.aadharImage ? (
                            <button
                              type="button"
                              onClick={() => handleViewAadhar(admin)}
                              className="ar-aadhar-btn"
                              disabled={aadharLoading}
                            >
                              <FontAwesomeIcon icon={faEye} /> View Document
                            </button>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>N/A</span>
                          )}
                        </td>
                        <td>{admin.registrationDate}</td>
                        <td>
                          <div className="ar-actions">
                            {isProcessing ? (
                              <FontAwesomeIcon icon={faSpinner} spin style={{ color: '#1e3a8a' }} />
                            ) : showApproved ? (
                              <button 
                                className="ar-btn remove" 
                                onClick={() => handleRemove(admin._id)} 
                                title="Remove Administrator"
                              >
                                <FontAwesomeIcon icon={faTrash} /> Remove
                              </button>
                            ) : (
                              <>
                                <button 
                                  className="ar-btn approve" 
                                  onClick={() => handleApprove(admin._id)} 
                                  title="Approve Admin"
                                >
                                  <FontAwesomeIcon icon={faCheck} /> Approve
                                </button>
                                <button 
                                  className="ar-btn reject" 
                                  onClick={() => handleReject(admin._id)} 
                                  title="Reject Admin"
                                >
                                  <FontAwesomeIcon icon={faTimes} /> Reject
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

      {/* Secure Aadhar Viewer Modal */}
      {viewingAadhar && (
        <div className="ar-modal-overlay" onClick={closeAadharModal}>
          <div className="ar-modal-content" onClick={e => e.stopPropagation()}>
            <div className="ar-modal-header">
              <h3>Aadhaar Document — {viewingAadhar.name}</h3>
              <button className="ar-modal-close" onClick={closeAadharModal}>
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
            <div className="ar-modal-body">
              <img src={viewingAadhar.url} alt="Aadhaar Document" className="ar-modal-img" />
            </div>
            <div className="ar-modal-footer">
              <a href={viewingAadhar.url} download={`aadhar-${viewingAadhar.name}.jpg`} className="ar-modal-download">
                <FontAwesomeIcon icon={faDownload} /> Download Copy
              </a>
              <button className="ar-modal-close-btn" onClick={closeAadharModal}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRequests;

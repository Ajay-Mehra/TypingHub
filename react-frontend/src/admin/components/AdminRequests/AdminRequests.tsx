import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck, faTimes, faTrash, faSpinner,
  faExclamationTriangle, faUserCheck, faUserClock, faEye, faLock,
  faDownload, faSearch, faSyncAlt, faShieldAlt, faIdCard, faEnvelope, faPhone, faMapMarkerAlt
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
  const [searchText, setSearchText] = useState('');
  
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
    if (!window.confirm('Approve this sub-admin application? They will be granted backoffice permissions.')) return;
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
    if (!window.confirm('Reject and delete this admin application?')) return;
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
      setPendingAdmins(prev => prev.filter(a => a._id !== id));
      fetchAdminRequests();
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRemove = async (id: string) => {
    if (!window.confirm('Permanently revoke access and remove this sub-administrator?')) return;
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
      <div style={{ textAlign: 'center', padding: '40px 20px', background: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <FontAwesomeIcon icon={faLock} size="3x" style={{ color: '#dc2626', marginBottom: '14px' }} />
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>Access Denied</h2>
        <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px 0' }}>Only Super Administrators have clearance to review admin authorizations.</p>
        <button onClick={() => navigate('/admin/dashboard')} className="cc-primary-btn">Back to Dashboard</button>
      </div>
    );
  }

  const rawList = showApproved ? approvedAdmins : pendingAdmins;
  const currentList = rawList.filter(a => 
    !searchText ||
    a.name.toLowerCase().includes(searchText.toLowerCase()) ||
    a.email.toLowerCase().includes(searchText.toLowerCase()) ||
    (a.phone && a.phone.includes(searchText)) ||
    (a.aadharNumber && a.aadharNumber.includes(searchText))
  );

  return (
    <div className="admin-requests-container">
      {/* Top Filter Bar with Sub-Tabs */}
      <div className="ar-fixed-topbar">
        <div className="ar-subtabs-group">
          <button
            type="button"
            className={`ar-tab-pill ${!showApproved ? 'active' : ''}`}
            onClick={() => setShowApproved(false)}
          >
            <FontAwesomeIcon icon={faUserClock} />
            <span>Pending Authorizations</span>
            <span className="ar-count-badge">{pendingAdmins.length}</span>
          </button>

          <button
            type="button"
            className={`ar-tab-pill ${showApproved ? 'active' : ''}`}
            onClick={() => setShowApproved(true)}
          >
            <FontAwesomeIcon icon={faUserCheck} />
            <span>Approved Administrators</span>
            <span className="ar-count-badge">{approvedAdmins.length}</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="cc-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input 
              type="text" 
              placeholder="Search by name, email, or phone..." 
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
            onClick={fetchAdminRequests}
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
      <div className="ar-table-card">
        <div className="ar-table-header-title">
          <h3>
            <FontAwesomeIcon icon={showApproved ? faUserCheck : faUserClock} style={{ color: showApproved ? '#16a34a' : '#1e3a8a' }} />
            <span>{showApproved ? `Active Sub-Administrators (${currentList.length})` : `Pending Sub-Admin Applications (${currentList.length})`}</span>
          </h3>
          <span style={{ fontSize: '11.5px', color: '#64748b' }}>
            Encrypted Aadhaar identity verification required
          </span>
        </div>

        <div className="ar-table-wrap">
          <table className="ar-table">
            <thead>
              <tr>
                <th>Administrator</th>
                <th>Contact Info</th>
                <th>Address</th>
                <th>Aadhaar Number</th>
                <th>Identity Document</th>
                <th>Registration Date</th>
                <th style={{ textAlign: 'right' }}>Authorization Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentList.map(admin => {
                const isProcessing = actionLoadingId === admin._id;
                const initials = admin.name ? admin.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'AD';
                return (
                  <tr key={admin._id}>
                    <td>
                      <div className="ar-user-cell">
                        <div className="ar-user-avatar">{initials}</div>
                        <div className="ar-user-info">
                          <span className="ar-user-name">{admin.name}</span>
                          <span className="ar-user-email">
                            <FontAwesomeIcon icon={faEnvelope} style={{ marginRight: '4px', fontSize: '10px' }} />
                            {admin.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', color: '#334155', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <FontAwesomeIcon icon={faPhone} style={{ fontSize: '10px', color: '#94a3b8' }} />
                        {admin.phone || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '11.5px', color: '#475569', maxWidth: '180px', display: 'inline-block' }}>
                        <FontAwesomeIcon icon={faMapMarkerAlt} style={{ fontSize: '10px', color: '#94a3b8', marginRight: '4px' }} />
                        {admin.address || 'Not Provided'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 700, color: '#1e3a8a', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>
                        <FontAwesomeIcon icon={faIdCard} style={{ marginRight: '4px' }} />
                        {admin.aadharNumber ? `${admin.aadharNumber.slice(0, 4)} XXXX ${admin.aadharNumber.slice(-4)}` : 'N/A'}
                      </span>
                    </td>
                    <td>
                      {admin.aadharImage ? (
                        <button
                          type="button"
                          onClick={() => handleViewAadhar(admin)}
                          className="ar-aadhar-btn"
                          disabled={aadharLoading}
                        >
                          <FontAwesomeIcon icon={faEye} />
                          <span>View Aadhaar</span>
                        </button>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: '11.5px' }}>Not Uploaded</span>
                      )}
                    </td>
                    <td>
                      <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                        {admin.registrationDate || 'Recent'}
                      </span>
                    </td>
                    <td>
                      <div className="ar-actions">
                        {isProcessing ? (
                          <FontAwesomeIcon icon={faSpinner} spin style={{ color: '#1e3a8a' }} />
                        ) : showApproved ? (
                          <button 
                            type="button"
                            className="ar-btn remove" 
                            onClick={() => handleRemove(admin._id)} 
                            title="Revoke Admin Access"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                            <span>Revoke Access</span>
                          </button>
                        ) : (
                          <>
                            <button 
                              type="button"
                              className="ar-btn approve" 
                              onClick={() => handleApprove(admin._id)} 
                              title="Approve Administrator"
                            >
                              <FontAwesomeIcon icon={faCheck} />
                              <span>Approve</span>
                            </button>
                            <button 
                              type="button"
                              className="ar-btn reject" 
                              onClick={() => handleReject(admin._id)} 
                              title="Reject Application"
                            >
                              <FontAwesomeIcon icon={faTimes} />
                              <span>Reject</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {currentList.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                    {loading ? 'Fetching authorization records...' : showApproved ? 'No approved sub-administrators found.' : 'No pending admin authorization requests.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Secure Aadhaar Viewer Modal */}
      {viewingAadhar && (
        <div className="ar-modal-overlay" onClick={closeAadharModal}>
          <div className="ar-modal-content" onClick={e => e.stopPropagation()}>
            <div className="ar-modal-header">
              <h3>
                <FontAwesomeIcon icon={faShieldAlt} style={{ marginRight: '8px' }} />
                Encrypted Aadhaar Identity — {viewingAadhar.name}
              </h3>
              <button type="button" className="ar-modal-close" onClick={closeAadharModal}>
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
            <div className="ar-modal-body">
              <img src={viewingAadhar.url} alt="Aadhaar Document" className="ar-modal-img" />
            </div>
            <div className="ar-modal-footer">
              <a href={viewingAadhar.url} download={`aadhar-${viewingAadhar.name}.jpg`} className="ar-modal-download">
                <FontAwesomeIcon icon={faDownload} /> Download Verified Copy
              </a>
              <button type="button" className="ar-modal-close-btn" onClick={closeAadharModal}>Close Viewer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRequests;

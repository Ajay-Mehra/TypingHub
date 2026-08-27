import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faUserPlus,
  faTrash,
  faChartPie,
  faShieldAlt,
  faUserClock,
  faUserCheck,
  faCheckCircle,
  faExclamationTriangle,
  faLock,
  faEnvelope,
  faIdCard,
  faFileAlt,
  faEye
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import AdminRequests from '../AdminRequests/AdminRequests';
import DeleteRequests from '../DeleteRequests/DeleteRequests';
import './DepartmentPages.css';

const AdminControl: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'admins' | 'deletions'>('overview');

  // Overview stats states
  const [pendingAdminsCount, setPendingAdminsCount] = useState(0);
  const [approvedAdminsCount, setApprovedAdminsCount] = useState(0);
  const [recentPendingAdmins, setRecentPendingAdmins] = useState<any[]>([]);
  const [pendingDeletionsCount, setPendingDeletionsCount] = useState(0);
  const [recentDeletions, setRecentDeletions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOverviewStats = async () => {
    setLoading(true);
    try {
      const token = getAccessToken();
      if (!token) return;

      // 1. Fetch admin requests stats
      const adminRes = await fetch(`${API_CONFIG.BASE_URL}/admin/requests`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (adminRes.ok) {
        const adminData = await adminRes.json();
        setPendingAdminsCount(adminData.pendingAdmins?.length || 0);
        setApprovedAdminsCount(adminData.approvedAdmins?.length || 0);
        setRecentPendingAdmins((adminData.pendingAdmins || []).slice(0, 5));
      }

      // 2. Fetch delete requests stats
      const delRes = await fetch(`${API_CONFIG.BASE_URL}/delete-requests`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (delRes.ok) {
        const delData = await delRes.json();
        const pending = (delData || []).filter((r: any) => r.status === 'pending');
        setPendingDeletionsCount(pending.length);
        setRecentDeletions(pending.slice(0, 5));
      }
    } catch (err) {
      console.error('Failed to fetch admin security overview stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverviewStats();
  }, []);

  if (user && user.role !== 'super_admin') {
    return (
      <div className="department-page">
        <div className="dept-page-master-shell" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <FontAwesomeIcon icon={faLock} size="3x" style={{ color: '#dc2626', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0' }}>Security Clearance Required</h2>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: '0 0 20px 0' }}>
            Only Super Administrators possess authorization credentials to access the Admin &amp; Security Control Department.
          </p>
          <button onClick={() => navigate('/admin/dashboard')} className="cc-primary-btn">
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="department-page">
      <div className="dept-page-master-shell">

        {/* Top Department Header */}
        <header className="dept-subpage-header">
          <div className="dept-subpage-info">
            <div className="dept-breadcrumb-row">
              <span className="breadcrumb-link" onClick={() => navigate('/admin/dashboard')}>Operations Console</span>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">Admin &amp; Security Department</span>
            </div>
            <h1 className="dept-subpage-title">Admin Authorizations &amp; Access Control</h1>
            <p className="dept-subpage-desc">
              Review sub-administrator applications, inspect encrypted Aadhaar identity proofs, configure permissions, and process cascade deletion requests.
            </p>
          </div>

          <div className="dept-subpage-actions">
            <button onClick={() => navigate('/admin/dashboard')} className="th-back-btn">
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="dept-navigation-tabbar" aria-label="Admin security navigation">
          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
            onClick={() => { setActiveTab('overview'); fetchOverviewStats(); }}
          >
            <FontAwesomeIcon icon={faChartPie} />
            <span>1. Overview &amp; Security Metrics</span>
          </button>

          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'admins' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('admins')}
          >
            <FontAwesomeIcon icon={faUserPlus} />
            <span>2. Admin Authorization Requests</span>
            {pendingAdminsCount > 0 && <span className="tab-pill-count">{pendingAdminsCount}</span>}
          </button>

          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'deletions' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('deletions')}
          >
            <FontAwesomeIcon icon={faTrash} />
            <span>3. Content Deletion Approvals</span>
            {pendingDeletionsCount > 0 && <span className="tab-pill-count">{pendingDeletionsCount}</span>}
          </button>
        </nav>

        {/* TAB 1: OVERVIEW & METRICS */}
        {activeTab === 'overview' && (
          <div className="course-coupon-dept-container">
            <div className="cc-metrics-grid">
              <div className="cc-metric-card">
                <div className="cc-metric-icon blue">
                  <FontAwesomeIcon icon={faUserClock} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Pending Admin Requests</span>
                  <span className="m-value">{pendingAdminsCount}</span>
                  <span className="m-sub">Awaiting Identity Verification</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon green">
                  <FontAwesomeIcon icon={faUserCheck} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Active Administrators</span>
                  <span className="m-value">{approvedAdminsCount}</span>
                  <span className="m-sub">Authorized Backoffice Users</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon orange">
                  <FontAwesomeIcon icon={faTrash} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Pending Item Deletions</span>
                  <span className="m-value">{pendingDeletionsCount}</span>
                  <span className="m-sub">Cascade Removal Requests</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon purple">
                  <FontAwesomeIcon icon={faShieldAlt} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Clearance Level</span>
                  <span className="m-value" style={{ fontSize: '15px', color: '#9333ea', paddingTop: '4px' }}>SUPER ADMIN</span>
                  <span className="m-sub">Full System Permissions</span>
                </div>
              </div>
            </div>

            {/* Quick Preview 1: Pending Admin Applications */}
            <div className="cc-content-card" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 750, color: '#0f172a' }}>
                  <FontAwesomeIcon icon={faUserPlus} style={{ marginRight: '6px', color: '#1e3a8a' }} />
                  Pending Sub-Admin Applications ({pendingAdminsCount})
                </h3>
                <button 
                  type="button" 
                  className="cc-primary-btn" 
                  onClick={() => setActiveTab('admins')}
                >
                  <FontAwesomeIcon icon={faUserPlus} />
                  <span>Review All Applications</span>
                </button>
              </div>

              <div className="cc-table-wrap">
                <table className="cc-data-table">
                  <thead>
                    <tr>
                      <th>Applicant Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Aadhaar Number</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPendingAdmins.map(admin => (
                      <tr key={admin._id}>
                        <td><strong>{admin.name}</strong></td>
                        <td>
                          <span style={{ fontSize: '12px', color: '#475569' }}>
                            <FontAwesomeIcon icon={faEnvelope} style={{ marginRight: '4px', color: '#94a3b8' }} />
                            {admin.email}
                          </span>
                        </td>
                        <td>{admin.phone || 'N/A'}</td>
                        <td>
                          <code style={{ fontSize: '11px', background: '#eff6ff', color: '#1e3a8a', padding: '2px 6px', borderRadius: '4px' }}>
                            {admin.aadharNumber ? `${admin.aadharNumber.slice(0, 4)} XXXX ${admin.aadharNumber.slice(-4)}` : 'N/A'}
                          </code>
                        </td>
                        <td>
                          <span className="cc-status-pill inactive" style={{ background: '#fff7ed', color: '#c2410c' }}>
                            Pending Review
                          </span>
                        </td>
                      </tr>
                    ))}
                    {recentPendingAdmins.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', marginRight: '6px' }} />
                          All sub-admin registration requests are up to date!
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Preview 2: Pending Item Deletion Requests */}
            <div className="cc-content-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 750, color: '#0f172a' }}>
                  <FontAwesomeIcon icon={faTrash} style={{ marginRight: '6px', color: '#ea580c' }} />
                  Pending Content Deletion Requests ({pendingDeletionsCount})
                </h3>
                <button 
                  type="button" 
                  className="cc-primary-btn" 
                  onClick={() => setActiveTab('deletions')}
                >
                  <FontAwesomeIcon icon={faTrash} />
                  <span>Review Deletion Queue</span>
                </button>
              </div>

              <div className="cc-table-wrap">
                <table className="cc-data-table">
                  <thead>
                    <tr>
                      <th>Item Type</th>
                      <th>Item Name / Title</th>
                      <th>Requested By</th>
                      <th>Request Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentDeletions.map((del: any) => (
                      <tr key={del._id}>
                        <td>
                          <span className={`dr-type-badge ${del.type}`}>
                            <FontAwesomeIcon icon={faFileAlt} style={{ marginRight: '4px' }} />
                            {del.type}
                          </span>
                        </td>
                        <td><strong>{del.itemName}</strong></td>
                        <td>{del.requestedBy?.email || 'Sub-Admin'}</td>
                        <td>{new Date(del.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className="cc-status-pill inactive" style={{ background: '#fef2f2', color: '#dc2626' }}>
                            Awaiting Super Admin
                          </span>
                        </td>
                      </tr>
                    ))}
                    {recentDeletions.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', marginRight: '6px' }} />
                          No pending content deletion requests.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ADMIN AUTHORIZATION REQUESTS */}
        {activeTab === 'admins' && (
          <div className="course-coupon-dept-container">
            <AdminRequests />
          </div>
        )}

        {/* TAB 3: CONTENT DELETION APPROVALS */}
        {activeTab === 'deletions' && (
          <div className="course-coupon-dept-container">
            <DeleteRequests />
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminControl;

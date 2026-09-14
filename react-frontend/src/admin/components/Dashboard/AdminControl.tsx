import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faUserPlus,
  faTrash,
  faChartPie,
  faShieldAlt,
  faUserCheck,
  faCheckCircle,
  faLock,
  faEnvelope,
  faFileAlt,
  faKey,
  faCircle,
  faUsers
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import DeleteRequests from '../DeleteRequests/DeleteRequests';
import {
  ASSIGNABLE_DEPARTMENTS,
  DEPARTMENT_LABELS,
  generateOperatorPassword,
  isSuperAdminUser
} from '../../constants/departments';
import './DepartmentPages.css';
import './CourseCouponDepartment.css';
import '../../styles/admin-theme.css';
import './AdminControl.css';

interface OperatorRow {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  department: string | null;
  departments?: string[];
  isApproved: boolean;
  isOnline: boolean;
  lastLogin: string | null;
  lastSeenAt: string | null;
  registrationDate?: string | null;
}

const AdminControl: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'staff' | 'deletions'>('overview');
  const [operators, setOperators] = useState<OperatorRow[]>([]);
  const [pendingDeletionsCount, setPendingDeletionsCount] = useState(0);
  const [recentDeletions, setRecentDeletions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [createdCreds, setCreatedCreds] = useState<{ email: string; password: string } | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department: ASSIGNABLE_DEPARTMENTS[0].id
  });

  const fetchOverviewStats = async () => {
    setLoading(true);
    try {
      const token = getAccessToken();
      if (!token) return;

      const adminRes = await fetch(`${API_CONFIG.BASE_URL}/admin/requests`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      if (adminRes.ok) {
        const adminData = await adminRes.json();
        setOperators(adminData.operators || []);
      }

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

  const tokenHeaders = () => ({
    Authorization: `Bearer ${getAccessToken()}`,
    'Content-Type': 'application/json'
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (form.password.length < 10) {
      setFormError('Password must be at least 10 characters.');
      return;
    }
    setActionId('create');
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/requests/operators`, {
        method: 'POST',
        headers: tokenHeaders(),
        body: JSON.stringify(form)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not create operator');
      setCreatedCreds({ email: form.email, password: form.password });
      setForm({ name: '', email: '', password: '', department: ASSIGNABLE_DEPARTMENTS[0].id });
      fetchOverviewStats();
    } catch (err: any) {
      setFormError(err.message || 'Could not create operator');
    } finally {
      setActionId(null);
    }
  };

  const handleDisable = async (id: string, email: string) => {
    if (!window.confirm(`Remove ${email} from the operator post? They cannot log in until you restore access.`)) return;
    setActionId(id);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/requests/operators/${id}/disable`, {
        method: 'PUT',
        headers: tokenHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not disable operator');
      fetchOverviewStats();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  const handleEnable = async (op: OperatorRow) => {
    if (!op.department) {
      alert('Assign a department in this row, then Restore.');
      return;
    }
    setActionId(op._id);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/requests/operators/${op._id}/enable`, {
        method: 'PUT',
        headers: tokenHeaders(),
        body: JSON.stringify({ department: op.department })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not restore operator');
      fetchOverviewStats();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  const handleDepartmentChange = async (id: string, department: string) => {
    if (!department) return;
    setActionId(id);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/requests/operators/${id}`, {
        method: 'PUT',
        headers: tokenHeaders(),
        body: JSON.stringify({ department })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not update department');
      fetchOverviewStats();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  const handleResetPassword = async (id: string, email: string) => {
    const password = window.prompt(`New password for ${email} (min 10 characters)`);
    if (!password) return;
    if (password.length < 10) {
      alert('Password must be at least 10 characters.');
      return;
    }
    setActionId(id);
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/requests/operators/${id}/password`, {
        method: 'PUT',
        headers: tokenHeaders(),
        body: JSON.stringify({ password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Could not reset password');
      alert('Password updated. Share it with the operator; they were signed out.');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  if (user && !isSuperAdminUser(user)) {
    return (
      <div className="department-page">
        <div className="dept-page-master-shell" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <FontAwesomeIcon icon={faLock} size="3x" style={{ color: '#dc2626', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 8px 0' }}>Security Clearance Required</h2>
          <p style={{ fontSize: '13.5px', color: '#64748b', margin: '0 0 20px 0' }}>
            Only Super Administrators can open Admin &amp; Security.
          </p>
          <button onClick={() => navigate('/admin/dashboard')} className="cc-primary-btn">
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>
    );
  }

  const activeCount = operators.filter((op) => op.isApproved).length;
  const onlineOperators = operators.filter((op) => op.isOnline);
  const formatWhen = (value?: string | null) => {
    if (!value) return 'Never';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      <Helmet>
        <title>Admin &amp; Security — TypingHub Admin</title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
      </Helmet>

      <div className="department-page">
        <div className="dept-page-master-shell">
          <header className="dept-subpage-header">
            <div className="dept-subpage-info">
              <div className="dept-breadcrumb-row">
                <span className="breadcrumb-link" onClick={() => navigate('/admin/dashboard')}>Operations Console</span>
                <span className="breadcrumb-sep">/</span>
                <span className="breadcrumb-current">Admin &amp; Security Department</span>
              </div>
              <h1 className="dept-subpage-title">Staff Access &amp; Deletion Approvals</h1>
              <p className="dept-subpage-desc">
                Create operator logins, assign one department, see who is currently signed in, remove someone from post (they cannot log in until you restore access), and approve deletion requests.
              </p>
            </div>
            <div className="dept-subpage-actions">
              <button type="button" onClick={() => navigate('/admin/dashboard')} className="th-back-btn">
                <FontAwesomeIcon icon={faArrowLeft} />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </header>

          <nav className="dept-navigation-tabbar" aria-label="Admin security navigation">
            <button
              type="button"
              className={`dept-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
              onClick={() => { setActiveTab('overview'); fetchOverviewStats(); }}
            >
              <FontAwesomeIcon icon={faChartPie} />
              <span>1. Overview &amp; Access Metrics</span>
            </button>
            <button
              type="button"
              className={`dept-tab-btn ${activeTab === 'staff' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('staff')}
            >
              <FontAwesomeIcon icon={faUsers} />
              <span>2. Operators</span>
              {activeCount > 0 && <span className="tab-pill-count">{activeCount}</span>}
            </button>
            <button
              type="button"
              className={`dept-tab-btn ${activeTab === 'deletions' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('deletions')}
            >
              <FontAwesomeIcon icon={faTrash} />
              <span>3. Deletion Approvals</span>
              {pendingDeletionsCount > 0 && <span className="tab-pill-count">{pendingDeletionsCount}</span>}
            </button>
          </nav>

          <div className="dept-tab-body">
            {activeTab === 'overview' && (
              <div className="course-coupon-dept-container ac-stack">
                <div className="cc-metrics-grid">
                  <div className="cc-metric-card">
                    <div className="cc-metric-icon green">
                      <FontAwesomeIcon icon={faUserCheck} />
                    </div>
                    <div className="cc-metric-data">
                      <span className="m-label">Active Operators</span>
                      <span className="m-value">{loading ? '—' : activeCount}</span>
                      <span className="m-sub">Can log in to one department</span>
                    </div>
                  </div>
                  <div className="cc-metric-card">
                    <div className="cc-metric-icon blue">
                      <FontAwesomeIcon icon={faCircle} />
                    </div>
                    <div className="cc-metric-data">
                      <span className="m-label">Currently Signed In</span>
                      <span className="m-value">{loading ? '—' : onlineOperators.length}</span>
                      <span className="m-sub">Last seen within 10 minutes</span>
                    </div>
                  </div>
                  <div className="cc-metric-card">
                    <div className="cc-metric-icon orange">
                      <FontAwesomeIcon icon={faTrash} />
                    </div>
                    <div className="cc-metric-data">
                      <span className="m-label">Pending Deletions</span>
                      <span className="m-value">{loading ? '—' : pendingDeletionsCount}</span>
                      <span className="m-sub">Operator requests waiting on you</span>
                    </div>
                  </div>
                  <div className="cc-metric-card">
                    <div className="cc-metric-icon purple">
                      <FontAwesomeIcon icon={faShieldAlt} />
                    </div>
                    <div className="cc-metric-data">
                      <span className="m-label">Your role</span>
                      <span className="m-value">Super Admin</span>
                      <span className="m-sub">Create, disable, restore, approve deletes</span>
                    </div>
                  </div>
                </div>

                <div className="cc-content-card">
                  <div className="ac-card-head">
                    <h3>
                      <FontAwesomeIcon icon={faCircle} className="ac-head-icon" />
                      Currently signed in
                    </h3>
                  </div>
                  <div className="cc-table-wrap">
                    <table className="cc-data-table">
                      <thead>
                        <tr>
                          <th>Operator</th>
                          <th>Department</th>
                          <th>Last seen</th>
                        </tr>
                      </thead>
                      <tbody>
                        {onlineOperators.map((op) => (
                          <tr key={op._id}>
                            <td>
                              <div className="ac-operator-cell">
                                <span className="ac-operator-avatar">{(op.name || 'O').slice(0, 2).toUpperCase()}</span>
                                <span className="ac-operator-text">
                                  <span className="ac-operator-name">{op.name}</span>
                                  <span className="ac-operator-email">{op.email}</span>
                                </span>
                              </div>
                            </td>
                            <td>{op.department ? DEPARTMENT_LABELS[op.department] : 'Unassigned'}</td>
                            <td className="ac-muted">{formatWhen(op.lastSeenAt)}</td>
                          </tr>
                        ))}
                        {onlineOperators.length === 0 && (
                          <tr>
                            <td colSpan={3} className="ac-empty">
                              No sub-admins are signed in right now.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="cc-content-card">
                  <div className="ac-card-head">
                    <h3>
                      <FontAwesomeIcon icon={faTrash} className="ac-head-icon" />
                      Pending deletion requests ({pendingDeletionsCount})
                    </h3>
                    <button type="button" className="cc-primary-btn" onClick={() => setActiveTab('deletions')}>
                      <FontAwesomeIcon icon={faTrash} />
                      <span>Review queue</span>
                    </button>
                  </div>
                  <div className="cc-table-wrap">
                    <table className="cc-data-table">
                      <thead>
                        <tr>
                          <th>Item Type</th>
                          <th>Title</th>
                          <th>Requested By</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentDeletions.map((del: any) => (
                          <tr key={del._id}>
                            <td>
                              <span className="cc-category-badge">
                                <FontAwesomeIcon icon={faFileAlt} />
                                {del.type}
                              </span>
                            </td>
                            <td><strong>{del.itemName}</strong></td>
                            <td>{del.requestedBy?.email || 'Operator'}</td>
                            <td className="ac-muted">{del.createdAt ? new Date(del.createdAt).toLocaleDateString('en-IN') : '—'}</td>
                          </tr>
                        ))}
                        {recentDeletions.length === 0 && (
                          <tr>
                            <td colSpan={4} className="ac-empty">
                              <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a', marginRight: '6px' }} />
                              No pending deletion requests.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'staff' && (
              <div className="course-coupon-dept-container ac-stack">
                <div className="cc-content-card">
                  <div className="ac-card-head">
                    <h3>
                      <FontAwesomeIcon icon={faUserPlus} className="ac-head-icon" />
                      Create operator login
                    </h3>
                  </div>
                  <p className="ac-card-sub">
                    They sign in with this email and password. Other department cards stay locked. Courses assigned here include price and coupon access. Deletes still come to you for approval.
                  </p>
                  {createdCreds && (
                    <div className="ac-alert is-success">
                      <span>
                        Give these credentials to the operator: <strong>{createdCreds.email}</strong> / <strong>{createdCreds.password}</strong>
                      </span>
                      <button type="button" className="cc-secondary-btn" onClick={() => setCreatedCreds(null)}>Dismiss</button>
                    </div>
                  )}
                  {formError && (
                    <div className="ac-alert is-error">{formError}</div>
                  )}
                  <form onSubmit={handleCreate}>
                    <div className="cc-form-grid ac-create-grid">
                      <div className="cc-form-group">
                        <label htmlFor="operator-name">Name</label>
                        <input
                          id="operator-name"
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                      </div>
                      <div className="cc-form-group">
                        <label htmlFor="operator-email">Email</label>
                        <input
                          id="operator-email"
                          required
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                      </div>
                      <div className="cc-form-group">
                        <label htmlFor="operator-password">Password</label>
                        <div className="ac-password-row">
                          <input
                            id="operator-password"
                            required
                            type="text"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                          />
                          <button
                            type="button"
                            className="cc-secondary-btn"
                            title="Generate password"
                            onClick={() => setForm((prev) => ({ ...prev, password: generateOperatorPassword() }))}
                          >
                            <FontAwesomeIcon icon={faKey} />
                            <span>Generate</span>
                          </button>
                        </div>
                      </div>
                      <div className="cc-form-group">
                        <label htmlFor="operator-department">Department</label>
                        <select
                          id="operator-department"
                          value={form.department}
                          onChange={(e) => setForm({ ...form, department: e.target.value as typeof form.department })}
                        >
                          {ASSIGNABLE_DEPARTMENTS.map((dept) => (
                            <option key={dept.id} value={dept.id}>{dept.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="cc-form-actions">
                      <button type="submit" className="cc-primary-btn" disabled={actionId === 'create' || loading}>
                        <FontAwesomeIcon icon={faUserPlus} />
                        <span>{actionId === 'create' ? 'Creating…' : 'Create & activate'}</span>
                      </button>
                    </div>
                  </form>
                </div>

                <div className="cc-content-card">
                  <div className="ac-card-head">
                    <h3>
                      <FontAwesomeIcon icon={faUsers} className="ac-head-icon" />
                      All operators ({operators.length})
                    </h3>
                  </div>
                  <div className="cc-table-wrap">
                    <table className="cc-data-table">
                      <thead>
                        <tr>
                          <th>Operator</th>
                          <th>Department</th>
                          <th>Status</th>
                          <th>Session</th>
                          <th>Last login</th>
                          <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {operators.map((op) => (
                          <tr key={op._id}>
                            <td>
                              <div className="ac-operator-cell">
                                <span className="ac-operator-avatar">{(op.name || 'O').slice(0, 2).toUpperCase()}</span>
                                <span className="ac-operator-text">
                                  <span className="ac-operator-name">{op.name}</span>
                                  <span className="ac-operator-email">
                                    <FontAwesomeIcon icon={faEnvelope} />
                                    {op.email}
                                  </span>
                                </span>
                              </div>
                            </td>
                            <td>
                              <select
                                value={op.department || ''}
                                disabled={actionId === op._id}
                                onChange={(e) => handleDepartmentChange(op._id, e.target.value)}
                                className="ac-dept-select"
                              >
                                <option value="">Unassigned</option>
                                {ASSIGNABLE_DEPARTMENTS.map((dept) => (
                                  <option key={dept.id} value={dept.id}>{dept.label}</option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <span className={`cc-status-pill ${op.isApproved ? 'active' : 'inactive'}`}>
                                {op.isApproved ? 'Active' : 'Removed from post'}
                              </span>
                            </td>
                            <td>
                              <span className={`ac-session ${op.isOnline ? 'is-online' : 'is-offline'}`}>
                                <FontAwesomeIcon icon={faCircle} className="ac-session-dot" />
                                {op.isOnline ? 'Online' : 'Offline'}
                              </span>
                            </td>
                            <td className="ac-muted">{formatWhen(op.lastLogin)}</td>
                            <td>
                              <div className="ac-actions">
                                {op.isApproved ? (
                                  <button type="button" className="cc-delete-btn" disabled={actionId === op._id} onClick={() => handleDisable(op._id, op.email)}>
                                    Remove
                                  </button>
                                ) : (
                                  <button type="button" className="cc-primary-btn" disabled={actionId === op._id} onClick={() => handleEnable(op)}>
                                    Restore
                                  </button>
                                )}
                                <button type="button" className="cc-secondary-btn" disabled={actionId === op._id} onClick={() => handleResetPassword(op._id, op.email)}>
                                  Password
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {operators.length === 0 && (
                          <tr>
                            <td colSpan={6} className="ac-empty">
                              {loading ? 'Loading operators…' : 'No operators yet. Create the first login above.'}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'deletions' && (
              <div className="course-coupon-dept-container">
                <DeleteRequests />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminControl;

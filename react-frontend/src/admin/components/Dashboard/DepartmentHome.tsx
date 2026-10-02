import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faKeyboard, 
  faTrophy, 
  faNewspaper, 
  faGraduationCap, 
  faBoxes, 
  faUserShield, 
  faBullhorn, 
  faUsers, 
  faHistory, 
  faInfoCircle, 
  faSignOutAlt, 
  faServer,
  faFileAlt,
  faLock,
  faHandshake
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { API_CONFIG } from '../../../config/api';
import { canAccessDepartment, isSuperAdminUser } from '../../constants/departments';
import '../../../pages/AboutUs.css'; // shared unscoped KPI card rules
import './DepartmentHome.css';
import '../../styles/admin-theme.css';

interface Department {
  id: string;
  title: string;
  description: string;
  icon: any;
  btnIcon: any;
  accentColor: string;
  tag: string;
  route: string;
}

const DepartmentHome: React.FC = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const [stats, setStats] = useState({
    totalUsers: 0,
    activePassages: 0,
    liveCompetitions: 0,
    productsListed: 0
  });
  const [admins, setAdmins] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await fetch(`${API_CONFIG.BASE_URL}/admin/auth/dashboard-stats`);
        const data = await response.json();
        if (data.success) {
          setStats(data.stats || {
            totalUsers: 0,
            activePassages: 0,
            liveCompetitions: 0,
            productsListed: 0
          });
          setAdmins(data.admins || []);
          setActivities(data.activities || []);
        }
      } catch (error) {
        console.error('Failed to fetch admin stats:', error);
      } finally {
        setLoadingStats(false);
      }
    };
    fetchDashboardStats();
  }, []);

  const departments: Department[] = [
    {
      id: 'passage-management',
      title: 'Passage Management',
      description: 'Add new typing tests, browse directories, and manage unassigned content.',
      icon: faKeyboard,
      btnIcon: faFileAlt,
      accentColor: '#1976d2',
      tag: 'CONTENT',
      route: '/admin/department/passage-management'
    },
    {
      id: 'exam-competition',
      title: 'Exam & Competition',
      description: 'Schedule live exam slots, conduct tournaments, and monitor leaderboards.',
      icon: faTrophy,
      btnIcon: faTrophy,
      accentColor: '#c2410c',
      tag: 'EXAMS',
      route: '/admin/department/exam-competition'
    },
    {
      id: 'content-products',
      title: 'Content & Products',
      description: 'Publish blog articles, manage store merchandise, cards, and courier orders.',
      icon: faNewspaper,
      btnIcon: faBoxes,
      accentColor: '#2e7d32',
      tag: 'STORE & MEDIA',
      route: '/admin/department/content-products'
    },
    {
      id: 'courses-coupons',
      title: 'Courses & Coupons',
      description: 'Configure structured typing courses, validity packages, and promo vouchers.',
      icon: faGraduationCap,
      btnIcon: faGraduationCap,
      accentColor: '#0d9488',
      tag: 'COURSES',
      route: '/admin/department/courses-coupons'
    },
    {
      id: 'ads-news',
      title: 'News & Announcements',
      description: 'Manage homepage hero promotional sliders, tickers, and candidate advisories.',
      icon: faBullhorn,
      btnIcon: faBullhorn,
      accentColor: '#e11d48',
      tag: 'MARKETING',
      route: '/admin/department/ads-news'
    },
    {
      id: 'admin-control',
      title: 'Admin & Security',
                  description: 'Create operator logins, assign one department, see who is online, and restore or remove access.',
      icon: faUserShield,
      btnIcon: faUserShield,
      accentColor: '#8e24aa',
      tag: 'SECURITY',
      route: '/admin/department/admin-control'
    }
  ];

  const handleDepartmentClick = (route: string, locked: boolean) => {
    if (locked) return;
    navigate(route);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/admin-secret-9382xj');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Dashboard — TypingHub</title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
      </Helmet>
      
      <div className="department-home">
        {/* Single Unified Master Container */}
        <div className="admin-master-shell">
          
          {/* 1. Master Header Row */}
          <header className="master-header-row">
            <div className="master-header-left">
              <h1 className="master-page-title">Admin Dashboard</h1>
              <p className="master-page-subtitle">Select a department to manage platform operations</p>
            </div>

            <div className="master-header-right">
              <button onClick={handleLogout} className="th-admin-logout-btn" title="Logout from Admin Dashboard">
                <FontAwesomeIcon icon={faSignOutAlt} />
                <span>Logout</span>
              </button>
            </div>
          </header>

          {/* 2. KPI Metrics Strip */}
          <section className="master-kpi-grid">
            <div className="kpi-card kpi-blue">
              <div className="kpi-icon-tile">
                <FontAwesomeIcon icon={faUsers} />
              </div>
              <div className="kpi-body">
                <span className="kpi-label">Registered Candidates</span>
                <div className="kpi-value">{loadingStats ? '—' : Number(stats.totalUsers || 0).toLocaleString()}</div>
              </div>
            </div>

            <div className="kpi-card kpi-green">
              <div className="kpi-icon-tile">
                <FontAwesomeIcon icon={faKeyboard} />
              </div>
              <div className="kpi-body">
                <span className="kpi-label">Exam &amp; Practice Passages</span>
                <div className="kpi-value">{loadingStats ? '—' : Number(stats.activePassages || 0).toLocaleString()}</div>
              </div>
            </div>

            <div className="kpi-card kpi-orange">
              <div className="kpi-icon-tile">
                <FontAwesomeIcon icon={faTrophy} />
              </div>
              <div className="kpi-body">
                <span className="kpi-label">Live Exams &amp; Tournaments</span>
                <div className="kpi-value">{loadingStats ? '—' : Number(stats.liveCompetitions || 0).toLocaleString()}</div>
              </div>
            </div>

            <div className="kpi-card kpi-purple">
              <div className="kpi-icon-tile">
                <FontAwesomeIcon icon={faBoxes} />
              </div>
              <div className="kpi-body">
                <span className="kpi-label">Store Inventory &amp; Items</span>
                <div className="kpi-value">{loadingStats ? '—' : Number(stats.productsListed || 0).toLocaleString()}</div>
              </div>
            </div>
          </section>

          {/* 3. Department Cards Section with Interconnected Lines */}
          <section className="master-dept-section">
            <div className="master-section-head">
              <h2>Operational Departments</h2>
              <span className="master-count-badge">6 Interconnected Divisions</span>
            </div>

            <div className="departments-network-container">
              {/* Interconnected Horizontal & Vertical Colored Circuit Lines */}
              <div className="network-rail-h rail-row-1" aria-hidden="true"></div>
              <div className="network-rail-h rail-row-2" aria-hidden="true"></div>
              <div className="network-rail-v rail-col-1" aria-hidden="true"></div>
              <div className="network-rail-v rail-col-2" aria-hidden="true"></div>
              <div className="network-junction junction-1" aria-hidden="true"></div>
              <div className="network-junction junction-2" aria-hidden="true"></div>

              <div className="master-departments-grid">
                {departments.map((dept, idx) => {
                  const locked = !canAccessDepartment(user, dept.id);
                  return (
                  <div key={dept.id} className={`dept-wrapper-column dept-item-${idx + 1}`}>
                    <div 
                      className={`th-card dept-panel-card${locked ? ' is-locked' : ''}`}
                      style={{ '--accent': dept.accentColor } as React.CSSProperties}
                      onClick={() => handleDepartmentClick(dept.route, locked)}
                      title={locked ? 'Locked — Super Admin has not assigned this department' : undefined}
                      aria-disabled={locked}
                    >
                      {locked && (
                        <span className="dept-lock-overlay" aria-hidden="true">
                          <FontAwesomeIcon icon={faLock} />
                        </span>
                      )}
                      <div className="dept-panel-icon-wrapper">
                        <FontAwesomeIcon icon={dept.icon} className="dept-panel-icon" aria-hidden="true" />
                      </div>
                      
                      <h3 className="dept-panel-title">
                        {locked ? dept.title : <Link to={dept.route}>{dept.title}</Link>}
                      </h3>
                      
                      <p className="dept-panel-desc">{dept.description}</p>
                      
                      <div className="dept-panel-footer">
                        <span className="dept-panel-tag">{dept.tag}</span>
                        {!locked && (
                          <button 
                            type="button" 
                            onClick={(e) => { e.stopPropagation(); handleDepartmentClick(dept.route, false); }}
                            className="th-btn th-btn--sm dept-panel-btn"
                          >
                            <FontAwesomeIcon icon={dept.btnIcon} aria-hidden="true" />
                            Open
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          </section>

          {isSuperAdminUser(user) && (
            <section className="master-dept-section">
              <div className="master-section-head">
                <h2>Owner Tools</h2>
                <span className="master-count-badge">Super Admin only</span>
              </div>
              <div className="master-departments-grid">
                <div className="dept-wrapper-column">
                  <div
                    className="th-card dept-panel-card"
                    style={{ '--accent': '#7e22ce' } as React.CSSProperties}
                    onClick={() => navigate('/admin/affiliate-business')}
                  >
                    <div className="dept-panel-icon-wrapper">
                      <FontAwesomeIcon icon={faHandshake} className="dept-panel-icon" aria-hidden="true" />
                    </div>
                    <h3 className="dept-panel-title">
                      <Link to="/admin/affiliate-business">Affiliate Business</Link>
                    </h3>
                    <p className="dept-panel-desc">Course partners, verified sales, commission, payouts, and course demand.</p>
                    <div className="dept-panel-footer">
                      <span className="dept-panel-tag">OWNER</span>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); navigate('/admin/affiliate-business'); }}
                        className="th-btn th-btn--sm dept-panel-btn"
                      >
                        <FontAwesomeIcon icon={faHandshake} aria-hidden="true" />
                        Open
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* 4. Secondary Split Section: Audit Feed & Staff Directory */}
          <section className="master-split-grid">
            
            {/* Realtime Activity Feed */}
            <div className="master-panel-block">
              <div className="panel-block-header">
                <div className="panel-header-left">
                  <div className="panel-header-icon blue-icon">
                    <FontAwesomeIcon icon={faHistory} />
                  </div>
                  <div>
                    <h4>Recent Platform Activity</h4>
                    <span className="panel-subtext">Latest operational actions logged across departments</span>
                  </div>
                </div>
                <span className="panel-status-tag">Live Log</span>
              </div>

              <div className="exec-timeline-feed">
                {loadingStats ? (
                  <div className="panel-loading-state">
                    <span className="loading-spinner-dot"></span> Loading audit feed...
                  </div>
                ) : activities.length > 0 ? (
                  activities.map((act, i) => (
                    <div key={act.id || i} className="exec-timeline-row">
                      <div className="exec-timeline-indicator">
                        <span className="exec-timeline-dot"></span>
                        {i !== activities.length - 1 && <span className="exec-timeline-line"></span>}
                      </div>
                      <div className="exec-timeline-info">
                        <p className="exec-activity-msg">{act.text}</p>
                        <span className="exec-activity-time">
                          <FontAwesomeIcon icon={faServer} />{' '}
                          {new Date(act.timestamp).toLocaleDateString(undefined, { 
                            month: 'short', 
                            day: 'numeric', 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="panel-empty-state">
                    <FontAwesomeIcon icon={faInfoCircle} /> No recent operational logs found.
                  </div>
                )}
              </div>
            </div>

            {/* Admin Staff Directory */}
            <div className="master-panel-block">
              <div className="panel-block-header">
                <div className="panel-header-left">
                  <div className="panel-header-icon green-icon">
                    <FontAwesomeIcon icon={faUserShield} />
                  </div>
                  <div>
                    <h4>Admin Team Directory</h4>
                    <span className="panel-subtext">Verified personnel with operational permissions</span>
                  </div>
                </div>
                <span className="panel-status-tag green-tag">Verified</span>
              </div>

              <div className="exec-staff-list">
                {loadingStats ? (
                  <div className="panel-loading-state">
                    <span className="loading-spinner-dot"></span> Loading officer list...
                  </div>
                ) : admins.length > 0 ? (
                  admins.map((adm) => (
                    <div key={adm._id || adm.email} className="exec-staff-row">
                      <div className="staff-avatar-circle">
                        {(adm.name || 'A').charAt(0).toUpperCase()}
                      </div>
                      <div className="staff-identity">
                        <strong className="staff-name">{adm.name}</strong>
                        <span className="staff-email">{adm.email}</span>
                      </div>
                      <span className={`staff-role-badge role-${(adm.role || 'sub_admin').toLowerCase()}`}>
                        {(adm.role || 'sub_admin').replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="panel-empty-state">
                    <FontAwesomeIcon icon={faInfoCircle} /> No admin personnel found.
                  </div>
                )}
              </div>
            </div>

          </section>

          {/* 5. Security & Governance Notice Card */}
          <section className="admin-security-banner-card">
            <div className="security-banner-left">
              <div className="security-icon-badge">
                <FontAwesomeIcon icon={faUserShield} />
              </div>
              <div className="security-banner-content">
                <div className="security-banner-headline">
                  <span className="security-tag-pill">CONFIDENTIAL &amp; PROTECTED</span>
                  <h3 className="security-banner-title">
                    🛡️ TypingHub Admin Portal — Authorized Access Only
                  </h3>
                </div>
                <p className="security-banner-desc">
                  This management portal provides administrative control over exam passages, candidate records, competitions, and platform configuration. All actions, logins, and modifications are continuously logged for security and compliance audits.
                </p>
              </div>
            </div>

            <div className="security-banner-badges">
              <span className="sec-pill"><span className="sec-check">✓</span> TLS 256-Bit Encrypted</span>
              <span className="sec-pill"><span className="sec-check">✓</span> Live Audit Logging</span>
              <span className="sec-pill"><span className="sec-check">✓</span> Role-Based Authorization</span>
            </div>
          </section>

        </div>
      </div>
    </>
  );
};

export default DepartmentHome;

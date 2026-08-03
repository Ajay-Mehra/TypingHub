import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFileAlt, 
  faTrophy, 
  faShoppingCart, 
  faUserShield,
  faSignOutAlt,
  faBullhorn,
  faGraduationCap,
  faUsers,
  faList,
  faGlobe,
  faBoxes,
  faHistory,
  faUserCircle,
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../../contexts/AuthContext';
import { API_CONFIG } from '../../../config/api';
import './DepartmentHome.css';

interface Department {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  route: string;
  itemCount: number;
}

const DepartmentHome: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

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
          setStats(data.stats);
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
      description: 'Manage typing passages, assignments and content',
      icon: faFileAlt,
      color: 'blue',
      route: '/admin/department/passage-management',
      itemCount: 4
    },
    {
      id: 'exam-competition',
      title: 'Exam & Competition',
      description: 'Handle live exams and competition events',
      icon: faTrophy,
      color: 'orange',
      route: '/admin/department/exam-competition',
      itemCount: 2
    },
    {
      id: 'content-products',
      title: 'Content & Products',
      description: 'Manage blogs, cards, coupons and products',
      icon: faShoppingCart,
      color: 'green',
      route: '/admin/department/content-products',
      itemCount: 4
    },
    {
      id: 'admin-control',
      title: 'Admin & User Control',
      description: 'Handle admin and user deletion requests',
      icon: faUserShield,
      color: 'purple',
      route: '/admin/department/admin-control',
      itemCount: 2
    },
    {
      id: 'ads-news',
      title: 'Ads and News',
      description: 'Manage custom news and slides for hero section',
      icon: faBullhorn,
      color: 'red',
      route: '/admin/department/ads-news',
      itemCount: 1
    },
    {
      id: 'courses-coupons',
      title: 'Course & Coupon Manager',
      description: 'Manage typing courses, validity, prices, and coupons discount codes',
      icon: faGraduationCap,
      color: 'teal',
      route: '/admin/department/courses-coupons',
      itemCount: 2
    }
  ];

  const handleDepartmentClick = (route: string) => {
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

  const quotes = [
    "Great admins don't just manage systems — they empower communities.",
    "Every passage you add helps someone crack their dream exam.",
    "Consistency in operations leads to excellence in students' results.",
    "Security and speed are the pillars of a successful exam platform.",
    "Accuracy in admin operations is the foundation of student success.",
    "Your dedication behind the scenes drives the typing speeds of tomorrow."
  ];
  const dailyQuote = quotes[new Date().getDate() % quotes.length];

  return (
    <div className="department-home">
      <div className="admin-master-container">
        {/* Header */}
        <div className="department-header">
          <div className="header-content">
            <h1 className="department-main-title">Admin Dashboard</h1>
            <p className="department-subtitle">Select a department to manage platform operations</p>
          </div>
          <button onClick={handleLogout} className="logout-button">
            <FontAwesomeIcon icon={faSignOutAlt} />
            <span>Logout</span>
          </button>
        </div>

        {/* Department Cards Grid */}
        <div className="departments-container">
          {departments.map((dept) => (
            <div key={dept.id} className={`department-card ${dept.color}`} onClick={() => handleDepartmentClick(dept.route)}>
              <span className="department-label">{dept.title} Department</span>
              <div className="department-icon-circle">
                <FontAwesomeIcon icon={dept.icon} className="department-icon" />
              </div>
              <h3 className="department-title">{dept.title}</h3>
              <p className="department-description">{dept.description}</p>
            </div>
          ))}
        </div>

        {/* Quick Stats Grid */}
        <div className="admin-stats-grid">
          <div className="stat-card">
            <div className="stat-icon-wrapper blue-stat">
              <FontAwesomeIcon icon={faUsers} />
            </div>
            <div className="stat-details">
              <span className="stat-label">Total Users</span>
              <h3 className="stat-value">{loadingStats ? '...' : stats.totalUsers}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper teal-stat">
              <FontAwesomeIcon icon={faList} />
            </div>
            <div className="stat-details">
              <span className="stat-label">Active Passages</span>
              <h3 className="stat-value">{loadingStats ? '...' : stats.activePassages}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper orange-stat">
              <FontAwesomeIcon icon={faGlobe} />
            </div>
            <div className="stat-details">
              <span className="stat-label">Live Exams</span>
              <h3 className="stat-value">{loadingStats ? '...' : stats.liveCompetitions}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper green-stat">
              <FontAwesomeIcon icon={faBoxes} />
            </div>
            <div className="stat-details">
              <span className="stat-label">Products Listed</span>
              <h3 className="stat-value">{loadingStats ? '...' : stats.productsListed}</h3>
            </div>
          </div>
        </div>

        {/* Dashboard Secondary Grid */}
        <div className="dashboard-secondary-grid">
          {/* Recent Activity Timeline */}
          <div className="dashboard-section-block">
            <div className="section-block-header">
              <FontAwesomeIcon icon={faHistory} className="section-block-icon" />
              <h4>Recent Platform Activity</h4>
            </div>
            <div className="activity-timeline">
              {loadingStats ? (
                <div className="loading-placeholder">Loading activities...</div>
              ) : activities.length > 0 ? (
                activities.map((act, i) => (
                  <div key={act.id || i} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <p className="activity-text">{act.text}</p>
                      <span className="activity-time">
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
                <div className="empty-placeholder">No recent activity logged.</div>
              )}
            </div>
          </div>

          {/* Authorized Team Directory */}
          <div className="dashboard-section-block">
            <div className="section-block-header">
              <FontAwesomeIcon icon={faUserCircle} className="section-block-icon" />
              <h4>Admin Team Directory</h4>
            </div>
            <div className="team-directory-list">
              {loadingStats ? (
                <div className="loading-placeholder">Loading team...</div>
              ) : admins.length > 0 ? (
                admins.map((adm) => (
                  <div key={adm._id || adm.email} className="team-member-item">
                    <div className="member-info">
                      <strong className="member-name">{adm.name}</strong>
                      <span className="member-email">{adm.email}</span>
                    </div>
                    <span className={`member-role-badge badge-${adm.role || 'sub_admin'}`}>
                      {(adm.role || 'sub_admin').replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                ))
              ) : (
                <div className="empty-placeholder">No admin team data available.</div>
              )}
            </div>
          </div>
        </div>

        {/* Motivation Card */}
        <div className="daily-motivation-card">
          <div className="motivation-icon">
            <FontAwesomeIcon icon={faInfoCircle} />
          </div>
          <div className="motivation-content">
            <strong>Daily Admin Motivation:</strong>
            <p>"{dailyQuote}"</p>
          </div>
        </div>

        {/* Footer */}
        <div className="department-footer">
          <p>🛡️ <strong>Secure Admin Portal</strong> — Authorized access only</p>
        </div>
      </div>
    </div>
  );
};

export default DepartmentHome;

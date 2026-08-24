import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBookOpen,
  faUsers,
  faTrophy,
  faBox,
  faPlus,
  faTruck,
  faNewspaper,
  faUserClock,
  faSync,
  faArrowRight
} from '@fortawesome/free-solid-svg-icons';
import { getAccessToken } from '../../../utils/authToken';
import { API_CONFIG } from '../../../config/api';
import './Welcome.css';

interface WelcomeProps {
  onNavigate?: (section: string) => void;
}

interface StatsData {
  totalUsers: number;
  activePassages: number;
  liveCompetitions: number;
  productsListed: number;
}

const Welcome: React.FC<WelcomeProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<StatsData>({
    totalUsers: 0,
    activePassages: 0,
    liveCompetitions: 0,
    productsListed: 0
  });
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = getAccessToken();
      if (!token) return;
      const res = await fetch(`${API_CONFIG.BASE_URL}/admin/auth/dashboard-stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.stats) {
          setStats(data.stats);
          setActivities(data.activities || []);
        }
      }
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleQuickAction = (section: string) => {
    if (onNavigate) {
      onNavigate(section);
    }
  };

  return (
    <div className="welcome-section">
      {/* Header */}
      <div className="welcome-header">
        <div>
          <h2>TypingHub Admin Portal</h2>
          <p className="welcome-subtitle">Platform overview, system metrics, and quick administration actions</p>
        </div>
        <button className="refresh-stats-btn" onClick={fetchStats} disabled={loading} title="Refresh Stats">
          <FontAwesomeIcon icon={faSync} spin={loading} /> Refresh
        </button>
      </div>

      <div className="welcome-content">
        {/* Live Metrics Grid */}
        <div className="metrics-grid">
          <div className="metric-card blue" onClick={() => handleQuickAction('view-passages')}>
            <div className="metric-icon-wrap">
              <FontAwesomeIcon icon={faBookOpen} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Active Passages</span>
              <h3 className="metric-value">{loading ? '...' : stats.activePassages}</h3>
            </div>
            <FontAwesomeIcon icon={faArrowRight} className="metric-arrow" />
          </div>

          <div className="metric-card green">
            <div className="metric-icon-wrap">
              <FontAwesomeIcon icon={faUsers} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Registered Candidates</span>
              <h3 className="metric-value">{loading ? '...' : stats.totalUsers}</h3>
            </div>
          </div>

          <div className="metric-card orange" onClick={() => handleQuickAction('competition-manager')}>
            <div className="metric-icon-wrap">
              <FontAwesomeIcon icon={faTrophy} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Live Contests</span>
              <h3 className="metric-value">{loading ? '...' : stats.liveCompetitions}</h3>
            </div>
            <FontAwesomeIcon icon={faArrowRight} className="metric-arrow" />
          </div>

          <div className="metric-card purple" onClick={() => handleQuickAction('product-manager')}>
            <div className="metric-icon-wrap">
              <FontAwesomeIcon icon={faBox} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Store Products</span>
              <h3 className="metric-value">{loading ? '...' : stats.productsListed}</h3>
            </div>
            <FontAwesomeIcon icon={faArrowRight} className="metric-arrow" />
          </div>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="quick-actions-card">
          <h3>⚡ Quick Administration Actions</h3>
          <div className="quick-actions-grid">
            <button className="qa-btn" onClick={() => handleQuickAction('add-passage')}>
              <FontAwesomeIcon icon={faPlus} />
              <span>Add New Passage</span>
            </button>
            <button className="qa-btn" onClick={() => handleQuickAction('order-manager')}>
              <FontAwesomeIcon icon={faTruck} />
              <span>Orders &amp; Shipping</span>
            </button>
            <button className="qa-btn" onClick={() => handleQuickAction('blog-manager')}>
              <FontAwesomeIcon icon={faNewspaper} />
              <span>Manage Blog Articles</span>
            </button>
            <button className="qa-btn" onClick={() => handleQuickAction('admin-requests')}>
              <FontAwesomeIcon icon={faUserClock} />
              <span>Admin Approvals</span>
            </button>
          </div>
        </div>

        {/* Recent Activity Feed */}
        {activities.length > 0 && (
          <div className="activity-card">
            <h3>Recent Store Activity</h3>
            <ul className="activity-list">
              {activities.map((act, idx) => (
                <li key={idx} className="activity-item">
                  <span className="activity-bullet" />
                  <span className="activity-text">{act.text}</span>
                  <span className="activity-time">
                    {new Date(act.timestamp).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Informational Guidance Box */}
        <div className="motivational-box">
          <p>
            <strong>Official Mission:</strong> TypingHub is committed to standardizing government typing test simulations for SSC CGL, CHSL, RRB NTPC, and High Court exams with accuracy and fairness.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;

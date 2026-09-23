import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faNewspaper,
  faBullhorn,
  faBriefcase,
  faChartPie,
  faBroadcastTower,
  faThumbtack,
  faCalendarAlt,
  faPlus,
  faExternalLinkAlt,
  faCheckCircle,
  faStopCircle
} from '@fortawesome/free-solid-svg-icons';
import HeroSlideManager from './HeroSlideManager';
import NoticeManager from './NoticeManager';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import './DepartmentPages.css';
import './HeroSlideManager.css';
import './CourseCouponDepartment.css';

const AdsAndNews: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'slides' | 'notices'>('overview');
  const [slidesCount, setSlidesCount] = useState(0);
  const [activeSlidesCount, setActiveSlidesCount] = useState(0);
  const [noticesCount, setNoticesCount] = useState(0);
  const [publishedNoticesCount, setPublishedNoticesCount] = useState(0);
  const [recentSlides, setRecentSlides] = useState<any[]>([]);
  const [recentNotices, setRecentNotices] = useState<any[]>([]);

  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        const token = getAccessToken();
        if (!token) return;

        // 1. Fetch Hero Slides
        const slidesRes = await fetch(`${API_CONFIG.BASE_URL}/hero-slides`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (slidesRes.ok) {
          const slidesData = await slidesRes.json();
          setSlidesCount(slidesData.length);
          setActiveSlidesCount(slidesData.filter((s: any) => s.isActive).length);
          setRecentSlides(slidesData.slice(0, 5));
        }

        // 2. Fetch Admin Notices
        const noticesRes = await fetch(`${API_CONFIG.BASE_URL}/admin-notices`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (noticesRes.ok) {
          const noticesData = await noticesRes.json();
          setNoticesCount(noticesData.length);
          setPublishedNoticesCount(noticesData.filter((n: any) => n.isPublished).length);
          setRecentNotices(noticesData.slice(0, 5));
        }
      } catch (err) {
        console.error('Error fetching Ads and News stats:', err);
      }
    };

    fetchOverviewData();
  }, [activeTab]);

  return (
    <div className="department-page">
      <div className="dept-page-master-shell">
        
        {/* Top Header */}
        <header className="dept-subpage-header">
          <div className="dept-subpage-info">
            <div className="dept-breadcrumb-row">
              <span className="breadcrumb-link" onClick={() => navigate('/admin/dashboard')}>Operations Console</span>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">Ads &amp; News Department</span>
            </div>
            <h1 className="dept-subpage-title">Ads, Hero Slides &amp; Public Notices</h1>
            <p className="dept-subpage-desc">
              Homepage hero ticker lives here: tab 2 (Hero News &amp; Slides) is the bar under the public homepage heading. Wrap words in double asterisks to color them. Recruitment notices are a separate tab and do not scroll on Home.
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
        <nav className="dept-navigation-tabbar" aria-label="Ads and news navigation">
          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <FontAwesomeIcon icon={faChartPie} />
            <span>1. Overview &amp; Broadcast Metrics</span>
          </button>

          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'slides' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('slides')}
          >
            <FontAwesomeIcon icon={faBroadcastTower} />
            <span>2. Hero News &amp; Slides</span>
            <span className="tab-pill-count">{slidesCount}</span>
          </button>

          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'notices' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('notices')}
          >
            <FontAwesomeIcon icon={faBriefcase} />
            <span>3. Recruitment &amp; Notices</span>
            <span className="tab-pill-count">{noticesCount}</span>
          </button>
        </nav>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="course-coupon-dept-container">
            {/* Metric Cards */}
            <div className="cc-metrics-grid">
              <div className="cc-metric-card">
                <div className="cc-metric-icon blue">
                  <FontAwesomeIcon icon={faNewspaper} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Hero Slides</span>
                  <span className="m-value">{slidesCount}</span>
                  <span className="m-sub">{activeSlidesCount} Broadcasts Active</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon green">
                  <FontAwesomeIcon icon={faBroadcastTower} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Live Broadcasts</span>
                  <span className="m-value">{activeSlidesCount}</span>
                  <span className="m-sub">Rotating on Homepage Ticker</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon purple">
                  <FontAwesomeIcon icon={faBriefcase} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Total Notices</span>
                  <span className="m-value">{noticesCount}</span>
                  <span className="m-sub">{publishedNoticesCount} Public on Login Page</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon orange">
                  <FontAwesomeIcon icon={faBullhorn} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Open Careers</span>
                  <span className="m-value">{recentNotices.filter((n: any) => n.type === 'recruitment' && n.isPublished).length}</span>
                  <span className="m-sub">Active Job Postings</span>
                </div>
              </div>
            </div>

            {/* Quick Hero Slides Preview */}
            <div className="cc-content-card" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                  <FontAwesomeIcon icon={faBroadcastTower} style={{ marginRight: '6px', color: '#1e3a8a' }} />
                  Homepage Hero News Slides ({slidesCount})
                </h3>
                <button className="cc-primary-btn" onClick={() => setActiveTab('slides')}>
                  <FontAwesomeIcon icon={faPlus} /> Manage Slides
                </button>
              </div>

              <div className="cc-table-wrap">
                <table className="cc-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '160px', whiteSpace: 'nowrap' }}>Tag Style</th>
                      <th>Announcement Headline</th>
                      <th>Target Link</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentSlides.map((slide: any) => (
                      <tr key={slide._id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className={`slide-tag-badge ${slide.tagClass || ''}`}>
                            {slide.tag || 'NEWS'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 650, color: '#0f172a' }}>{slide.text}</span>
                        </td>
                        <td>
                          {slide.link ? (
                            <code style={{ fontSize: '11px', color: '#2563eb' }}>{slide.link}</code>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>None</span>
                          )}
                        </td>
                        <td>
                          <span className={`cc-status-pill ${slide.isActive ? 'active' : 'inactive'}`}>
                            {slide.isActive ? 'Broadcasting' : 'Paused'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {recentSlides.length === 0 && (
                      <tr>
                        <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No hero news slides created yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Public Notices Preview */}
            <div className="cc-content-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                  <FontAwesomeIcon icon={faBriefcase} style={{ marginRight: '6px', color: '#9333ea' }} />
                  Recent Notices &amp; Open Roles ({noticesCount})
                </h3>
                <button className="cc-primary-btn" onClick={() => setActiveTab('notices')}>
                  <FontAwesomeIcon icon={faPlus} /> Manage Notices
                </button>
              </div>

              <div className="cc-table-wrap">
                <table className="cc-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '130px' }}>Notice Type</th>
                      <th>Title &amp; Scope</th>
                      <th>Location / Role</th>
                      <th>Deadline</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentNotices.map((notice: any) => (
                      <tr key={notice._id}>
                        <td>
                          <span className="cc-category-badge">
                            {notice.type === 'recruitment' ? 'Recruitment' : 'Announcement'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, color: '#0f172a' }}>{notice.title}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '12px', color: '#475569' }}>
                            {notice.location || notice.roleType || 'General'}
                          </span>
                        </td>
                        <td>
                          {notice.deadline ? (
                            <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                              <FontAwesomeIcon icon={faCalendarAlt} style={{ marginRight: '4px' }} />
                              {new Date(notice.deadline).toLocaleDateString()}
                            </span>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>Open</span>
                          )}
                        </td>
                        <td>
                          <span className={`cc-status-pill ${notice.isPublished ? 'active' : 'inactive'}`}>
                            {notice.isPublished ? 'Published' : 'Draft'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {recentNotices.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No admin notices or recruitment posts created yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HERO NEWS & SLIDES */}
        {activeTab === 'slides' && (
          <HeroSlideManager />
        )}

        {/* TAB 3: RECRUITMENT & NOTICES */}
        {activeTab === 'notices' && (
          <NoticeManager />
        )}

      </div>
    </div>
  );
};

export default AdsAndNews;

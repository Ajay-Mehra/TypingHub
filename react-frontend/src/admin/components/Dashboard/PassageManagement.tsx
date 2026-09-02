import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faPlus,
  faList,
  faLink,
  faKeyboard,
  faLanguage,
  faFileAlt,
  faCheckCircle,
  faEdit,
  faChartPie,
  faInfoCircle,
  faGraduationCap,
  faBullseye,
  faInbox,
  faArrowRight
} from '@fortawesome/free-solid-svg-icons';
import AddPassage from './AddPassage';
import ViewPassages from './ViewPassages';
import UnassignedPassages from './UnassignedPassages';
import { useAdmin } from '../../../contexts/AdminContext';
import { getAccessToken } from '../../../utils/authToken';
import { API_CONFIG } from '../../../config/api';
import './DepartmentPages.css';
import '../../styles/admin-theme.css';

type TabKey = 'overview' | 'add-passage' | 'view-passages' | 'assign-passages';

const PassageManagement: React.FC = () => {
  const navigate = useNavigate();
  const { passages, setPassages } = useAdmin();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [currentEditPassage, setCurrentEditPassage] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch passages on component mount
  const fetchPassages = async () => {
    try {
      setLoading(true);
      const token = getAccessToken();
      if (!token) {
        console.error('No authentication token found');
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/passages`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch passages');
      }
      
      const data = await response.json();
      setPassages(data || []);
    } catch (error) {
      console.error('Error fetching passages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPassages();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Metrics computation
  const totalCount = passages.length;
  const hindiCount = passages.filter((p: any) => p.language === 'hindi' || /[\u0900-\u097F]/.test(p.content || '')).length;
  const englishCount = totalCount - hindiCount;
  
  // Mapped counts
  const unassignedCount = passages.filter((p: any) => !p.testTypes || p.testTypes.length === 0 || p.isUnassigned).length;
  const courseCount = passages.filter((p: any) => p.testTypes && p.testTypes.some((t: string) => t.toLowerCase().includes('course') || t.toLowerCase().includes('lesson'))).length;
  const examMockCount = passages.filter((p: any) => p.testTypes && p.testTypes.some((t: string) => !t.toLowerCase().includes('course') && !t.toLowerCase().includes('lesson'))).length;

  const handleBackToDashboard = () => {
    navigate('/admin/dashboard');
  };

  const handleEditPassage = (passageId: string) => {
    const passage = passages.find(p => p._id === passageId);
    if (!passage) {
      alert('Passage not found');
      return;
    }
    setCurrentEditPassage(passage);
    setIsEditModalOpen(true);
  };

  const handleDeletePassage = async (passageId: string) => {
    const passage = passages.find(p => p._id === passageId);
    if (!passage) {
      alert('Passage not found');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete "${passage.title}"?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/passages/${passageId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete passage');
      }

      setPassages(passages.filter(p => p._id !== passageId));
      alert('Passage deleted successfully!');
    } catch (error) {
      console.error('Error deleting passage:', error);
      alert('Failed to delete passage. Please try again.');
    }
  };

  const handleSaveEdit = async () => {
    if (!currentEditPassage) return;

    try {
      const response = await fetch(`/api/passages/${currentEditPassage._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getAccessToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: currentEditPassage.title,
          content: currentEditPassage.content,
          testTypes: currentEditPassage.testTypes
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update passage');
      }

      const updatedPassage = await response.json();
      setPassages(passages.map(p => p._id === updatedPassage._id ? updatedPassage : p));
      setIsEditModalOpen(false);
      setCurrentEditPassage(null);
      alert('Passage updated successfully!');
    } catch (error) {
      console.error('Error updating passage:', error);
      alert('Failed to update passage. Please try again.');
    }
  };

  return (
    <>
      <Helmet>
        <title>Passage Management — TypingHub Admin</title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
      </Helmet>

      <div className="department-page">
        <div className="dept-page-master-shell">
          
          {/* Top Header */}
          <header className="dept-subpage-header">
            <div className="dept-subpage-info">
              <div className="dept-breadcrumb-row">
                <span className="breadcrumb-link" onClick={handleBackToDashboard}>Operations Console</span>
                <span className="breadcrumb-sep">/</span>
                <span className="breadcrumb-current">Passage Management Department</span>
              </div>
              <h1 className="dept-subpage-title">Passage Management &amp; Content Operations</h1>
              <p className="dept-subpage-desc">
                Central repository for typing tests, examination passages, language classification, and syllabus routing.
              </p>
            </div>

            <div className="dept-subpage-actions">
              <button onClick={handleBackToDashboard} className="th-back-btn">
                <FontAwesomeIcon icon={faArrowLeft} />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </header>

          {/* Department Navigation Tab Bar */}
          <nav className="dept-navigation-tabbar" aria-label="Passage management navigation">
            
            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <FontAwesomeIcon icon={faChartPie} />
              <span>1. Overview &amp; Stats</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'add-passage' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('add-passage')}
            >
              <FontAwesomeIcon icon={faPlus} />
              <span>2. Add New Passage</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'view-passages' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('view-passages')}
            >
              <FontAwesomeIcon icon={faList} />
              <span>3. All Passages Directory</span>
              <span className="tab-pill-count">{totalCount}</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'assign-passages' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('assign-passages')}
            >
              <FontAwesomeIcon icon={faLink} />
              <span>4. Unassigned Passages</span>
              {unassignedCount > 0 && <span className="tab-pill-alert">{unassignedCount}</span>}
            </button>

          </nav>

          {/* Tab Content Display Area */}
          <div className="dept-tab-body">
            
            {/* OVERVIEW DASHBOARD TAB */}
            {activeTab === 'overview' && (
              <div className="passage-overview-view">
                
                {/* 1. Interconnected 4-Stage Content Pipeline */}
                <div className="passage-pipeline-section">
                  <div className="pipeline-head">
                    <h3 className="section-subtitle">Passage Repository &amp; Distribution Architecture</h3>
                    <span className="pipeline-badge">4 Operational Modules</span>
                  </div>

                  <div className="pipeline-cards-container">
                    {/* Horizontal connecting gradient bus */}
                    <div className="pipeline-track-line" aria-hidden="true"></div>

                    <div className="pipeline-grid">
                      
                      {/* Card 1: Master Repository */}
                      <div className="pipeline-card stage-blue" onClick={() => setActiveTab('view-passages')} title="Open All Passages Directory">
                        <div className="pipeline-step-pill">DATABASE TOTAL</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faKeyboard} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Master Repository</span>
                            <div className="pipeline-card-value">{loading ? '—' : totalCount} <span className="val-sub">Passages</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Total verified typing passages in active database archive</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">View All Passages <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 2: Exam Tests */}
                      <div className="pipeline-card stage-orange" onClick={() => setActiveTab('view-passages')} title="Browse Passages Mapped to Exam Tests">
                        <div className="pipeline-step-pill">EXAM SYLLABUS</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faBullseye} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Exam Mock Tests</span>
                            <div className="pipeline-card-value">{loading ? '—' : examMockCount} <span className="val-sub">Assigned</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Passages mapped to SSC, Railway, High Courts &amp; Police tests</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Filter by Exam <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 3: Courses */}
                      <div className="pipeline-card stage-teal" onClick={() => setActiveTab('view-passages')} title="Browse Passages Mapped to Courses">
                        <div className="pipeline-step-pill">COURSE MODULES</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faGraduationCap} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Course Curriculum</span>
                            <div className="pipeline-card-value">{loading ? '—' : courseCount} <span className="val-sub">In Courses</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Passages mapped to typing course modules and practice sets</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Filter by Course <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 4: Unassigned Routing Queue */}
                      <div className="pipeline-card stage-rose" onClick={() => setActiveTab('assign-passages')} title="Open Unassigned Queue to Route Passages">
                        <div className="pipeline-step-pill">ACTION NEEDED</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faInbox} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Unassigned Passages</span>
                            <div className="pipeline-card-value">{loading ? '—' : unassignedCount} <span className="val-sub">Pending</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Raw passages not yet mapped to any exam test or course</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Open Assign Queue <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                {/* 2. Split Section: Language Breakdown & Category Distribution */}
                <div className="passage-stats-split-grid">
                  
                  {/* Language Status */}
                  <div className="passage-stat-block">
                    <div className="stat-block-head">
                      <h4>Language Inventory Status</h4>
                      <span className="badge-tag">Bi-Lingual Engine</span>
                    </div>
                    <div className="lang-stat-bars">
                      <div className="lang-row">
                        <div className="lang-info">
                          <span className="lang-name"><FontAwesomeIcon icon={faLanguage} /> English Passages</span>
                          <span className="lang-count">{englishCount} Passages ({totalCount > 0 ? Math.round((englishCount / totalCount) * 100) : 0}%)</span>
                        </div>
                        <div className="lang-bar-track">
                          <div className="lang-bar-fill blue-fill" style={{ width: `${totalCount > 0 ? (englishCount / totalCount) * 100 : 0}%` }}></div>
                        </div>
                      </div>

                      <div className="lang-row">
                        <div className="lang-info">
                          <span className="lang-name"><FontAwesomeIcon icon={faFileAlt} /> Hindi Passages (Mangal / Krutidev)</span>
                          <span className="lang-count">{hindiCount} Passages ({totalCount > 0 ? Math.round((hindiCount / totalCount) * 100) : 0}%)</span>
                        </div>
                        <div className="lang-bar-track">
                          <div className="lang-bar-fill orange-fill" style={{ width: `${totalCount > 0 ? (hindiCount / totalCount) * 100 : 0}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Operational Quality Standards Advisory */}
                  <div className="passage-stat-block advisory-block">
                    <div className="stat-block-head">
                      <h4>Passage Quality Compliance</h4>
                      <span className="badge-tag green-tag"><FontAwesomeIcon icon={faCheckCircle} /> Standardized</span>
                    </div>
                    <p className="advisory-desc">
                      All government exam typing passages must contain <strong>150–500 words</strong>, standard punctuation, and formal vocabulary without non-standard abbreviations to ensure accurate candidate WPM grading.
                    </p>
                    <div className="advisory-chips">
                      <span className="advisory-chip">✓ Strict Punctuation</span>
                      <span className="advisory-chip">✓ 150-500 Words</span>
                      <span className="advisory-chip">✓ No Typos / Artifacts</span>
                    </div>
                  </div>

                </div>

                {/* 3. Recent Passages Real-time Feed Table */}
                <div className="recent-passages-card">
                  <div className="recent-passages-head">
                    <div className="head-title-group">
                      <h4>Recently Added Passages</h4>
                      <span className="head-sub">Latest 6 typing passages added to the system repository</span>
                    </div>
                    <button type="button" className="view-all-link-btn" onClick={() => setActiveTab('view-passages')}>
                      Open Full Directory ({totalCount}) →
                    </button>
                  </div>

                  <div className="passages-table-wrapper">
                    <table className="passages-table">
                      <thead>
                        <tr>
                          <th style={{ width: '30%' }}>Passage Title &amp; Language</th>
                          <th style={{ width: '58%' }}>Content Preview</th>
                          <th style={{ width: '12%', textAlign: 'center' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {passages.slice(0, 6).map((p: any) => {
                          const isHindi = p.language === 'hindi' || /[\u0900-\u097F]/.test(p.content || '');
                          const wordCount = (p.content || '').trim().split(/\s+/).filter(Boolean).length;
                          return (
                            <tr key={p._id}>
                              <td className="title-td">
                                <div className="passage-title-group">
                                  <strong className="p-title">{p.title || 'Untitled Passage'}</strong>
                                  <div className="p-meta-tags">
                                    <span className={`p-lang-badge ${isHindi ? 'is-hindi' : 'is-english'}`}>
                                      {isHindi ? 'Hindi' : 'English'}
                                    </span>
                                    <span className="p-word-count">{wordCount} words</span>
                                  </div>
                                </div>
                              </td>
                              <td className="content-preview-td">
                                <p className="p-content-snippet" title={p.content}>
                                  {p.content}
                                </p>
                              </td>
                              <td className="passage-actions">
                                <button 
                                  type="button" 
                                  className="directory-edit-btn" 
                                  onClick={() => handleEditPassage(p._id)}
                                  title="Edit Passage"
                                >
                                  <FontAwesomeIcon icon={faEdit} />
                                  <span>Edit</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* ADD PASSAGE TAB */}
            {activeTab === 'add-passage' && (
              <div className="tab-pane-content">
                <AddPassage onPassageAdded={async () => {
                  await fetchPassages();
                  setActiveTab('view-passages');
                }} />
              </div>
            )}

            {/* VIEW PASSAGES DIRECTORY TAB */}
            {activeTab === 'view-passages' && (
              <div className="tab-pane-content">
                <ViewPassages 
                  passages={passages} 
                  onEdit={handleEditPassage} 
                  onDelete={handleDeletePassage} 
                />
              </div>
            )}

            {/* ASSIGN PASSAGES QUEUE TAB */}
            {activeTab === 'assign-passages' && (
              <div className="tab-pane-content">
                <UnassignedPassages onEdit={handleEditPassage} />
              </div>
            )}

          </div>

          {/* Edit Passage Modal */}
          {isEditModalOpen && currentEditPassage && (
            <div className="modal-overlay" onClick={() => setIsEditModalOpen(false)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Edit Passage Content</h2>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveEdit();
                }}>
                  <div className="form-group">
                    <label htmlFor="edit-title">Passage Title:</label>
                    <input
                      type="text"
                      id="edit-title"
                      value={currentEditPassage.title}
                      onChange={(e) => setCurrentEditPassage({
                        ...currentEditPassage,
                        title: e.target.value
                      })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-content">Passage Content:</label>
                    <textarea
                      id="edit-content"
                      value={currentEditPassage.content}
                      onChange={(e) => setCurrentEditPassage({
                        ...currentEditPassage,
                        content: e.target.value
                      })}
                      required
                      rows={10}
                    />
                  </div>
                  <div className="button-group">
                    <button type="submit" className="save-btn">Save Changes</button>
                    <button type="button" className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default PassageManagement;

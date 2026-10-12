import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft,
  faArrowRight,
  faChartPie,
  faBroadcastTower,
  faTrophy,
  faUsers,
  faMedal,
  faEdit,
  faTrash,
  faCopy,
  faCheckCircle,
  faTimes,
  faSearch,
  faFilePdf,
  faSave,
  faMagic,
  faCrown,
  faCalendarAlt,
  faToggleOn,
  faToggleOff,
  faStopCircle,
  faKeyboard,
  faExclamationTriangle,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../../../contexts/CompetitionContext';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import LiveExamsPanel, { AdminLiveExam, STATUS_LABEL as LIVE_STATUS_LABEL } from './LiveExamsPanel';
import TournamentLifecyclePanel from './TournamentLifecyclePanel';
import './DepartmentPages.css';

// Free daily live tests are managed in LiveExamsPanel; this file keeps only
// the list for the overview tab.
type LiveExam = AdminLiveExam;

interface CompetitionSettings {
  isRegistrationActive: boolean;
  isCompetitionActive: boolean;
  entryFee: number;
  maxSlots: number;
  minSlots: number;
  prizes: {
    first: number;
    second: number;
    third: number;
  };
  passage: string;
  status: string;
  forceActivate?: boolean;
  resultsPublished?: boolean;
}

const ExamCompetition: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const superAdmin = isSuperAdminUser(user);
  const [activeTab, setActiveTab] = useState<'overview' | 'live-exams' | 'tournament-config' | 'registrations' | 'leaderboard'>('overview');

  // Competition Context hooks
  const { 
    competitionStatus, 
    fetchCompetitionStatus,
    updateCompetitionSettings, 
    getAllRegistrations, 
    getCompetitionResults,
    deleteAllRegistrations,
    deleteAllResults,
    publishResults,
    unpublishResults,
    downloadResultsPDF
  } = useCompetition();

  // Toast state
  const [toast, setToast] = useState<{ show: boolean; type: ToastType; message: string }>({
    show: false,
    type: 'info',
    message: ''
  });

  const showToast = (type: ToastType, message: string) => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast({ show: false, type: 'info', message: '' }), 4000);
  };

  // --- 1. Live Exams State ---
  const [exams, setExams] = useState<LiveExam[]>([]);
  const [loadingExams, setLoadingExams] = useState(true);
  const [telegramConfigured, setTelegramConfigured] = useState(false);
  const [liveEditId, setLiveEditId] = useState<string | null>(null);

  const fetchExams = async () => {
    try {
      const token = getAccessToken();
      if (!token) return;
      const response = await fetch(`${API_CONFIG.BASE_URL}/live-exams/admin`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const data = await response.json();
        setExams(Array.isArray(data?.exams) ? data.exams : []);
        setTelegramConfigured(Boolean(data?.telegramConfigured));
      }
    } catch (err) {
      console.error('Failed to fetch live exams:', err);
    } finally {
      setLoadingExams(false);
    }
  };

  const loadRegistrationsData = async () => {
    const res = await getAllRegistrations();
    if (res.success && res.data?.registrations) {
      setRegistrations(res.data.registrations);
      setRefunds(Array.isArray(res.data.competition?.refunds) ? res.data.competition.refunds : []);
    }
  };

  const loadResultsData = async () => {
    const res = await getCompetitionResults();
    if (res.success && res.data?.results) {
      setResults(res.data.results);
    }
  };

  useEffect(() => {
    fetchExams();
    fetchCompetitionStatus();
    loadRegistrationsData();
    loadResultsData();
  }, []);

  // Live Exams: the form, list and requests live in LiveExamsPanel. The
  // overview's Edit button hands the exam over through liveEditId.
  const handleEditExam = (exam: LiveExam) => {
    setLiveEditId(exam._id);
    setActiveTab('live-exams');
  };
  const clearLiveEditId = useCallback(() => setLiveEditId(null), []);

  const handleToggleExamLive = async (exam: LiveExam) => {
    const prevLive = exam.isLive;
    setExams(prev => prev.map(e => e._id === exam._id ? { ...e, isLive: !e.isLive } : e));
    try {
      const token = getAccessToken();
      const response = await fetch(`${API_CONFIG.BASE_URL}/live-exams/${exam._id}/toggle-live`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        showToast('success', `"${exam.name}" is now ${!prevLive ? 'active' : 'off'}`);
        fetchExams();
      } else {
        setExams(prev => prev.map(e => e._id === exam._id ? { ...e, isLive: prevLive } : e));
        showToast('error', 'Failed to toggle live status');
      }
    } catch (err: any) {
      setExams(prev => prev.map(e => e._id === exam._id ? { ...e, isLive: prevLive } : e));
      showToast('error', err.message || 'Error toggling live status');
    }
  };

  const copyExamLink = (id: string) => {
    const link = `${window.location.origin}/live-exam/${id}`;
    navigator.clipboard.writeText(link);
    showToast('success', 'Live Exam candidate link copied to clipboard!');
  };

  // --- 2. Tournament / Competition State ---
  // Placeholders only until the server's settings load; saving and the
  // switches stay disabled until then, so these zeros are never written.
  const [compSettings, setCompSettings] = useState<CompetitionSettings>({
    isRegistrationActive: false,
    isCompetitionActive: false,
    entryFee: 0,
    maxSlots: 0,
    minSlots: 0,
    prizes: { first: 0, second: 0, third: 0 },
    passage: '',
    status: 'upcoming',
    forceActivate: false,
    resultsPublished: false
  });

  const [rawInputs, setRawInputs] = useState({
    entryFee: '',
    minSlots: '',
    maxSlots: '',
    prizeFirst: '',
    prizeSecond: '',
    prizeThird: '',
  });

  const [registrations, setRegistrations] = useState<any[]>([]);
  // Automatic refunds recorded on the competition (no seat, cancelled, or
  // registration not completed within 10 minutes of payment).
  const [refunds, setRefunds] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [regSearchTerm, setRegSearchTerm] = useState('');
  const [resultSearchTerm, setResultSearchTerm] = useState('');
  const [sortBy] = useState<'rank' | 'speed' | 'accuracy' | 'score'>('rank');
  const [sortOrder] = useState<'asc' | 'desc'>('asc');
  const [savingComp, setSavingComp] = useState(false);

  useEffect(() => {
    if (competitionStatus) {
      setCompSettings({
        isRegistrationActive: competitionStatus.isRegistrationActive,
        isCompetitionActive: competitionStatus.isCompetitionActive,
        entryFee: competitionStatus.entryFee,
        maxSlots: competitionStatus.maxSlots,
        minSlots: competitionStatus.minSlots,
        prizes: competitionStatus.prizes,
        passage: competitionStatus.passage || '',
        status: competitionStatus.status,
        resultsPublished: competitionStatus.resultsPublished || false,
        forceActivate: false
      });
      setRawInputs({
        entryFee: String(competitionStatus.entryFee ?? 0),
        minSlots: String(competitionStatus.minSlots ?? 10),
        maxSlots: String(competitionStatus.maxSlots ?? 100),
        prizeFirst: String(competitionStatus.prizes?.first ?? 100),
        prizeSecond: String(competitionStatus.prizes?.second ?? 50),
        prizeThird: String(competitionStatus.prizes?.third ?? 25),
      });
    }
  }, [competitionStatus]);

  const handleNumericInput = (field: keyof typeof rawInputs, raw: string) => {
    if (raw !== '' && !/^\d*$/.test(raw)) return;
    setRawInputs(prev => ({ ...prev, [field]: raw }));
  };

  const handleNumericBlur = (field: keyof typeof rawInputs, settingsKey: string, min = 0) => {
    const parsed = parseInt(rawInputs[field], 10);
    const value = isNaN(parsed) ? min : Math.max(min, parsed);
    setRawInputs(prev => ({ ...prev, [field]: String(value) }));
    if (settingsKey.startsWith('prize.')) {
      const prizeKey = settingsKey.split('.')[1] as 'first' | 'second' | 'third';
      setCompSettings(prev => ({ ...prev, prizes: { ...prev.prizes, [prizeKey]: value } }));
    } else {
      setCompSettings(prev => ({ ...prev, [settingsKey]: value }));
    }
  };

  const handleToggleAutoSave = async (key: string, value: boolean) => {
    if (!competitionStatus) {
      showToast('error', 'Tournament settings are still loading.');
      return;
    }
    setCompSettings(prev => ({ ...prev, [key]: value }));
    setSavingComp(true);

    // Send only the switch being flipped, so unsaved edits to fees, prizes
    // or the passage are never saved by accident.
    const updatedSettings: Record<string, unknown> = { [key]: value };

    if (key === 'forceActivate') {
      if (value) {
        delete updatedSettings.forceActivate;
        updatedSettings.isCompetitionActive = true;
        updatedSettings.forceActivate = true;
        setCompSettings(prev => ({ ...prev, isCompetitionActive: true }));
      } else {
        setSavingComp(false);
        showToast('info', 'Force Activate disabled');
        return;
      }
    }

    const result = await updateCompetitionSettings(updatedSettings);
    if (result.success) {
      if (key === 'forceActivate' && value) {
        showToast('success', 'Tournament force activated!');
      } else {
        showToast('success', `${key === 'isRegistrationActive' ? 'Registration' : 'Tournament'} ${value ? 'enabled' : 'disabled'} successfully!`);
      }
      fetchCompetitionStatus();
    } else {
      showToast('error', result.message || 'Failed to update setting');
      // Re-sync every switch from the server rather than guessing.
      fetchCompetitionStatus();
    }
    setSavingComp(false);
  };

  const handleSaveCompSettings = async () => {
    if (!competitionStatus) {
      showToast('error', 'Tournament settings are still loading.');
      return;
    }
    setSavingComp(true);
    const result = await updateCompetitionSettings(compSettings);
    if (result.success) {
      showToast('success', 'Tournament settings saved successfully!');
      fetchCompetitionStatus();
    } else {
      showToast('error', result.message || 'Failed to update settings');
    }
    setSavingComp(false);
  };

  const handleCleanPassageSpaces = () => {
    if (!compSettings.passage) return;
    const cleaned = compSettings.passage
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s+/g, '\n')
      .replace(/\s+\n/g, '\n')
      .trim();
    setCompSettings(prev => ({ ...prev, passage: cleaned }));
    showToast('info', 'Passage text cleaned and normalized');
  };

  // Bulk actions
  const handleDeleteAllRegistrations = async () => {
    if (!superAdmin) {
      showToast('error', 'Wiping all registrations is Super Admin only.');
      return;
    }
    if (window.confirm('⚠️ DANGER: Delete ALL registered candidates? This action CANNOT be undone!')) {
      const res = await deleteAllRegistrations();
      if (res.success) {
        setRegistrations([]);
        setResults([]);
        fetchCompetitionStatus();
        showToast('success', 'All candidate registrations deleted');
      } else {
        showToast('error', res.message || 'Failed to delete registrations');
      }
    }
  };

  const handleDeleteAllResults = async () => {
    if (!superAdmin) {
      showToast('error', 'Wiping all results is Super Admin only.');
      return;
    }
    if (window.confirm('⚠️ DANGER: Delete ALL tournament results and scores? This action CANNOT be undone!')) {
      const res = await deleteAllResults();
      if (res.success) {
        setResults([]);
        fetchCompetitionStatus();
        showToast('success', 'All tournament results deleted');
      } else {
        showToast('error', res.message || 'Failed to delete results');
      }
    }
  };

  const handlePublishResults = async () => {
    const res = await publishResults();
    if (res.success) {
      setCompSettings(prev => ({ ...prev, resultsPublished: true }));
      showToast('success', 'Tournament results published to public leaderboard!');
      fetchCompetitionStatus();
    } else {
      showToast('error', res.message || 'Failed to publish results');
    }
  };

  const handleUnpublishResults = async () => {
    if (window.confirm('Unpublish results? Public users will no longer see rankings.')) {
      const res = await unpublishResults();
      if (res.success) {
        setCompSettings(prev => ({ ...prev, resultsPublished: false }));
        showToast('success', 'Results unpublished successfully');
        fetchCompetitionStatus();
      } else {
        showToast('error', res.message || 'Failed to unpublish results');
      }
    }
  };

  const handleDownloadPDF = async () => {
    const res = await downloadResultsPDF();
    if (res.success) {
      showToast('success', 'PDF leaderboard downloaded!');
    } else {
      showToast('error', res.message || 'Failed to download PDF');
    }
  };

  // Calculations for Overview Metrics
  // "Live" means the IST window is open right now, not just switched on.
  const activeLiveExamsCount = exams.filter(e => e.isLive).length;
  const openNowLiveExamsCount = exams.filter(e => e.status === 'live').length;
  const totalPrizePool = (compSettings.prizes.first || 0) + (compSettings.prizes.second || 0) + (compSettings.prizes.third || 0);

  const getCompStatusBadge = () => {
    if (compSettings.isCompetitionActive) return { text: 'TOURNAMENT LIVE', class: 'status-live' };
    if (compSettings.isRegistrationActive) return { text: 'REGISTRATION OPEN', class: 'status-open' };
    return { text: 'INACTIVE / DRAFT', class: 'status-draft' };
  };

  // Filtered & Sorted Registrations
  const filteredRegistrations = useMemo(() => {
    if (!regSearchTerm.trim()) return registrations;
    const term = regSearchTerm.toLowerCase();
    return registrations.filter(r => 
      (r.name && r.name.toLowerCase().includes(term)) ||
      (r.mobile && r.mobile.includes(term)) ||
      (r.secretId && r.secretId.toLowerCase().includes(term)) ||
      (r.paymentId && r.paymentId.toLowerCase().includes(term))
    );
  }, [registrations, regSearchTerm]);

  // Filtered & Sorted Results
  const filteredAndSortedResults = useMemo(() => {
    let list = results;
    if (resultSearchTerm.trim()) {
      const term = resultSearchTerm.toLowerCase();
      list = list.filter(r => 
        (r.name && r.name.toLowerCase().includes(term)) ||
        (r.mobile && r.mobile.includes(term)) ||
        (r.secretId && r.secretId.toLowerCase().includes(term))
      );
    }

    return [...list].sort((a, b) => {
      let aVal = a[sortBy] ?? a.testResult?.[sortBy] ?? 0;
      let bVal = b[sortBy] ?? b.testResult?.[sortBy] ?? 0;

      if (sortBy === 'speed') {
        aVal = a.netSpeed ?? a.speed ?? a.testResult?.netSpeed ?? 0;
        bVal = b.netSpeed ?? b.speed ?? b.testResult?.netSpeed ?? 0;
      } else if (sortBy === 'accuracy') {
        aVal = a.accuracy ?? a.testResult?.accuracy ?? 0;
        bVal = b.accuracy ?? b.testResult?.accuracy ?? 0;
      } else if (sortBy === 'score') {
        aVal = a.finalScore ?? a.testResult?.finalScore ?? 0;
        bVal = b.finalScore ?? b.testResult?.finalScore ?? 0;
      }

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
  }, [results, resultSearchTerm, sortBy, sortOrder]);

  // Real-time Text Diagnostics for Tournament
  const compPassageText = compSettings.passage || '';
  const compWords = useMemo(() => compPassageText.trim().split(/\s+/).filter(Boolean).length, [compPassageText]);
  const compCharsWithSpaces = compPassageText.length;
  const compCharsNoSpaces = useMemo(() => compPassageText.replace(/\s+/g, '').length, [compPassageText]);
  const compStandardWords = useMemo(() => Math.round(compCharsWithSpaces / 5), [compCharsWithSpaces]);
  const compEstimatedTime = useMemo(() => compWords > 0 ? (compWords / 35).toFixed(1) : '0.0', [compWords]);

  return (
    <>
      <Helmet>
        <title>Exam &amp; Competition — TypingHub Admin</title>
        <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
      </Helmet>

      <div className="department-page">
        <div className="dept-page-master-shell">
          
          {/* Toast Notification Container */}
          {toast.show && (
            <Toast 
              type={toast.type} 
              message={toast.message} 
              onClose={() => setToast({ show: false, type: 'info', message: '' })} 
            />
          )}

          {/* 1. Top Subpage Header (Exact 1:1 match with PassageManagement) */}
          <header className="dept-subpage-header">
            <div className="dept-subpage-info">
              <div className="dept-breadcrumb-row">
                <span className="breadcrumb-link" onClick={() => navigate('/admin/dashboard')}>Operations Console</span>
                <span className="breadcrumb-sep">/</span>
                <span className="breadcrumb-current">Exam &amp; Competition Department</span>
              </div>
              <h1 className="dept-subpage-title">Exam &amp; Competition Operations</h1>
              <p className="dept-subpage-desc">
                Schedule live exam slots, conduct tournaments, manage candidate enrollments, and monitor real-time leaderboards.
              </p>
            </div>

            <div className="dept-subpage-actions">
              <button onClick={() => navigate('/admin/dashboard')} className="th-back-btn">
                <FontAwesomeIcon icon={faArrowLeft} />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </header>

          {/* 2. Top Navigation Tab Bar */}
          <nav className="dept-navigation-tabbar" aria-label="Exam and Competition navigation">
            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              <FontAwesomeIcon icon={faChartPie} />
              <span>1. Overview &amp; Radar</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'live-exams' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('live-exams')}
            >
              <FontAwesomeIcon icon={faBroadcastTower} />
              <span>2. Live Exams Scheduler</span>
              <span className="tab-pill-count">{exams.length}</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'tournament-config' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('tournament-config')}
            >
              <FontAwesomeIcon icon={faTrophy} />
              <span>3. Tournament Config</span>
              <span className={`tab-pill-count ${compSettings.isCompetitionActive ? 'tab-pill-alert' : ''}`}>
                {compSettings.isCompetitionActive ? 'LIVE' : compSettings.isRegistrationActive ? 'OPEN' : 'DRAFT'}
              </span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'registrations' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('registrations')}
            >
              <FontAwesomeIcon icon={faUsers} />
              <span>4. Candidate Registrations</span>
              <span className="tab-pill-count">{registrations.length}</span>
            </button>

            <button 
              type="button" 
              className={`dept-tab-btn ${activeTab === 'leaderboard' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('leaderboard')}
            >
              <FontAwesomeIcon icon={faMedal} />
              <span>5. Leaderboard &amp; Results</span>
              <span className="tab-pill-count">{results.length}</span>
            </button>
          </nav>

          {/* 3. Department Body Content */}
          <div className="dept-tab-body">
            
            {/* =========================================================================
                TAB 1: OVERVIEW & LIVE RADAR
               ========================================================================= */}
            {activeTab === 'overview' && (
              <div className="passage-overview-view">
                
                {/* 4-Stage Operational Pipeline Cards */}
                <div className="passage-pipeline-section">
                  <div className="pipeline-head">
                    <h3 className="section-subtitle">Operational Modules &amp; Live Radar</h3>
                    <span className="pipeline-badge">Exam &amp; Competition Engine</span>
                  </div>

                  <div className="pipeline-cards-container">
                    <div className="pipeline-track-line" aria-hidden="true"></div>

                    <div className="pipeline-grid">
                      
                      {/* Card 1: Live Exam Slots */}
                      <div className="pipeline-card stage-blue" onClick={() => setActiveTab('live-exams')} title="Manage Live Exams">
                        <div className="pipeline-step-pill">EXAM SCHEDULES</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faBroadcastTower} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Daily Live Tests</span>
                            <div className="pipeline-card-value">{loadingExams ? '—' : activeLiveExamsCount} <span className="val-sub">Active ({openNowLiveExamsCount} open now)</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Free daily tests with a fixed IST window, {exams.length} in total</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Schedule Exams <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 2: Tournament Status */}
                      <div className="pipeline-card stage-orange" onClick={() => setActiveTab('tournament-config')} title="Configure Tournament">
                        <div className="pipeline-step-pill">TOURNAMENT STATUS</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faTrophy} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Typing Tournament</span>
                            <div className="pipeline-card-value">₹{totalPrizePool} <span className="val-sub">Prize Pool</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Status: <strong>{getCompStatusBadge().text}</strong> (Fee: ₹{compSettings.entryFee})</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Configure Rules <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 3: Candidate Pool */}
                      <div className="pipeline-card stage-teal" onClick={() => setActiveTab('registrations')} title="View Registered Candidates">
                        <div className="pipeline-step-pill">PARTICIPANT POOL</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faUsers} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Candidates Pool</span>
                            <div className="pipeline-card-value">{registrations.length} <span className="val-sub">/ {compSettings.maxSlots} Slots</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Registered candidates enrolled for competition entry</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">View Candidates <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                      {/* Card 4: Leaderboard Engine */}
                      <div className="pipeline-card stage-rose" onClick={() => setActiveTab('leaderboard')} title="View Results & Leaderboard">
                        <div className="pipeline-step-pill">RANKINGS &amp; PRIZES</div>
                        <div className="pipeline-card-body">
                          <div className="pipeline-icon-box">
                            <FontAwesomeIcon icon={faMedal} />
                          </div>
                          <div className="pipeline-meta">
                            <span className="pipeline-card-title">Leaderboards</span>
                            <div className="pipeline-card-value">{results.length} <span className="val-sub">Ranked</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">{compSettings.resultsPublished ? '✓ Public Results Published' : '⏳ Results Pending Release'}</p>
                        <div className="pipeline-card-footer">
                          <span className="pipeline-flow-hint">Open Leaderboard <FontAwesomeIcon icon={faArrowRight} /></span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

                {/* Split Section: Quick Radar & Operational Status */}
                <div className="passage-stats-split-grid">
                  
                  {/* Active Tournament Live Status */}
                  <div className="passage-stat-block">
                    <div className="stat-block-head">
                      <h4>Tournament Live Diagnostics</h4>
                      <span className={`badge-tag ${compSettings.isCompetitionActive ? 'orange-tag' : 'blue-tag'}`}>
                        {getCompStatusBadge().text}
                      </span>
                    </div>
                    <div className="exam-radar-stats-grid">
                      <div className="radar-stat-box">
                        <span className="r-label">Registration Mode</span>
                        <strong className={`r-val ${compSettings.isRegistrationActive ? 'text-green' : 'text-gray'}`}>
                          {compSettings.isRegistrationActive ? '● OPEN' : '○ CLOSED'}
                        </strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">Tournament Test</span>
                        <strong className={`r-val ${compSettings.isCompetitionActive ? 'text-green' : 'text-gray'}`}>
                          {compSettings.isCompetitionActive ? '● ACTIVE' : '○ STANDBY'}
                        </strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">Entry Fee</span>
                        <strong className="r-val text-blue">₹{compSettings.entryFee}</strong>
                      </div>
                      <div className="radar-stat-box">
                        <span className="r-label">Slot Quota</span>
                        <strong className="r-val text-purple">{compSettings.minSlots} Min / {compSettings.maxSlots} Max</strong>
                      </div>
                    </div>
                  </div>

                  {/* Prize Pool Distribution */}
                  <div className="passage-stat-block advisory-block">
                    <div className="stat-block-head">
                      <h4>Prize Pool Distribution (₹{totalPrizePool})</h4>
                      <span className="badge-tag green-tag"><FontAwesomeIcon icon={faCrown} /> Verified</span>
                    </div>
                    <div className="prize-podium-preview">
                      <div className="prize-podium-item podium-gold">
                        <span className="podium-rank"><FontAwesomeIcon icon={faMedal} /> 1st Place</span>
                        <strong className="podium-amount">₹{compSettings.prizes.first}</strong>
                      </div>
                      <div className="prize-podium-item podium-silver">
                        <span className="podium-rank"><FontAwesomeIcon icon={faMedal} /> 2nd Place</span>
                        <strong className="podium-amount">₹{compSettings.prizes.second}</strong>
                      </div>
                      <div className="prize-podium-item podium-bronze">
                        <span className="podium-rank"><FontAwesomeIcon icon={faMedal} /> 3rd Place</span>
                        <strong className="podium-amount">₹{compSettings.prizes.third}</strong>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Quick Live Exams Activity Feed */}
                <div className="recent-passages-card">
                  <div className="recent-passages-head">
                    <div className="head-title-group">
                      <h4>Daily Live Tests ({exams.length})</h4>
                      <span className="head-sub">Free daily tests; status computed in IST</span>
                    </div>
                    <button type="button" className="view-all-link-btn" onClick={() => setActiveTab('live-exams')}>
                      Open Scheduler Tab →
                    </button>
                  </div>

                  <div className="passages-table-wrapper">
                    <table className="passages-table exam-ops-table">
                      <thead>
                        <tr>
                          <th>Exam &amp; Last Day</th>
                          <th className="col-window">Daily Window (IST)</th>
                          <th className="col-duration">Duration</th>
                          <th className="col-status">Status</th>
                          <th className="col-actions">Quick Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {exams.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                              No Live Exams scheduled. Click "2. Live Exams Scheduler" to create your first exam.
                            </td>
                          </tr>
                        ) : (
                          exams.slice(0, 5).map((exam) => (
                            <tr key={exam._id}>
                              <td className="title-td">
                                <strong className="p-title" title={exam.name}>{exam.name}</strong>
                                <div className="p-meta-tags">
                                  <span className="p-word-count"><FontAwesomeIcon icon={faCalendarAlt} /> {exam.endDate || '—'}</span>
                                </div>
                              </td>
                              <td>
                                {exam.startTime && exam.endTime && exam.startTime !== exam.endTime ? (
                                  <span className="exam-timing-badge">{exam.startTime} – {exam.endTime}</span>
                                ) : (
                                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>All Day</span>
                                )}
                              </td>
                              <td>
                                <strong style={{ color: '#0f172a' }}>{exam.timeLimit} min</strong>
                              </td>
                              <td>
                                <span className={`exam-status-pill ${exam.status === 'live' ? 'is-live' : 'is-offline'}`}>
                                  <span className="status-dot"></span>
                                  {LIVE_STATUS_LABEL[exam.status || (exam.isLive ? 'upcoming' : 'inactive')]}
                                </span>
                              </td>
                              <td className="passage-actions">
                                <div className="quick-actions-row">
                                  <button 
                                    type="button" 
                                    className={`exam-live-toggle-btn ${exam.isLive ? 'stop-mode' : 'start-mode'}`}
                                    onClick={() => handleToggleExamLive(exam)}
                                    title={exam.isLive ? 'Switch off this daily live test' : 'Activate this daily live test'}
                                  >
                                    <FontAwesomeIcon icon={exam.isLive ? faStopCircle : faBroadcastTower} />
                                    <span>{exam.isLive ? 'Stop' : 'Start'}</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="directory-edit-btn is-icon"
                                    onClick={() => copyExamLink(exam._id)}
                                    title="Copy Candidate Link"
                                    aria-label={`Copy candidate link for ${exam.name}`}
                                  >
                                    <FontAwesomeIcon icon={faCopy} />
                                  </button>
                                  <button
                                    type="button"
                                    className="directory-edit-btn is-icon"
                                    onClick={() => handleEditExam(exam)}
                                    title="Edit Exam"
                                    aria-label={`Edit ${exam.name}`}
                                  >
                                    <FontAwesomeIcon icon={faEdit} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* =========================================================================
                TAB 2: LIVE EXAMS SCHEDULER (Horizontal Input Form + Diagnostics Strip)
               ========================================================================= */}
            {activeTab === 'live-exams' && (
              <LiveExamsPanel
                exams={exams}
                loading={loadingExams}
                telegramConfigured={telegramConfigured}
                superAdmin={superAdmin}
                reload={fetchExams}
                showToast={showToast}
                editExamId={liveEditId}
                onEditConsumed={clearLiveEditId}
              />
            )}

            {/* =========================================================================
                TAB 3: TOURNAMENT CONFIGURATION
               ========================================================================= */}
            {activeTab === 'tournament-config' && (
              <div className="passage-overview-view">
                
                {/* Real-Time Live Toggles Bar */}
                <div className="creator-full-editor-card">
                  <div className="creator-field-label-row" style={{ paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                    <div className="head-title-group">
                      <h3 className="section-subtitle" style={{ fontSize: '15px' }}>Real-Time Tournament Mode Activation</h3>
                    </div>
                  </div>

                  <div className="toggles-switches-grid">
                    
                    {/* Toggle 1: Registration Active */}
                    <div className="toggle-switch-card">
                      <div className="toggle-switch-info">
                        <span className="toggle-title">Candidate Registration Mode</span>
                        <p className="toggle-desc">Allow new candidates to register, pay entry fee, and obtain secret tournament ID</p>
                      </div>
                      <button 
                        type="button" 
                        className={`modern-toggle-btn ${compSettings.isRegistrationActive ? 'is-on' : 'is-off'}`}
                        onClick={() => handleToggleAutoSave('isRegistrationActive', !compSettings.isRegistrationActive)}
                        disabled={savingComp}
                      >
                        <FontAwesomeIcon icon={compSettings.isRegistrationActive ? faToggleOn : faToggleOff} />
                        <span>{compSettings.isRegistrationActive ? 'ENABLED' : 'DISABLED'}</span>
                      </button>
                    </div>

                    {/* Toggle 2: Competition Active */}
                    <div className="toggle-switch-card">
                      <div className="toggle-switch-info">
                        <span className="toggle-title">Live Tournament Test Mode</span>
                        <p className="toggle-desc">Open the live test engine for registered candidates to attempt the tournament passage</p>
                      </div>
                      <button 
                        type="button" 
                        className={`modern-toggle-btn ${compSettings.isCompetitionActive ? 'is-on' : 'is-off'}`}
                        onClick={() => handleToggleAutoSave('isCompetitionActive', !compSettings.isCompetitionActive)}
                        disabled={savingComp}
                      >
                        <FontAwesomeIcon icon={compSettings.isCompetitionActive ? faToggleOn : faToggleOff} />
                        <span>{compSettings.isCompetitionActive ? 'ACTIVE' : 'INACTIVE'}</span>
                      </button>
                    </div>

                    {/* Toggle 3: Force Activate */}
                    <div className="toggle-switch-card">
                      <div className="toggle-switch-info">
                        <span className="toggle-title">Force Activate (Bypass Min Slots)</span>
                        <p className="toggle-desc">Starts the test even if the minimum registrations are not met. Prizes are not awarded below the minimum.</p>
                      </div>
                      <button 
                        type="button" 
                        className="modern-toggle-btn force-mode-btn"
                        onClick={() => handleToggleAutoSave('forceActivate', true)}
                        disabled={savingComp}
                      >
                        <FontAwesomeIcon icon={faBroadcastTower} />
                        <span>FORCE START</span>
                      </button>
                    </div>

                  </div>
                </div>

                <TournamentLifecyclePanel
                  superAdmin={superAdmin}
                  showToast={showToast}
                  onChanged={() => { loadRegistrationsData(); loadResultsData(); }}
                />

                {/* Tournament Financials & Quota Parameters */}
                <div className="creator-full-editor-card">
                  <div className="creator-field-label-row" style={{ paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                    <div className="head-title-group">
                      <h3 className="section-subtitle" style={{ fontSize: '15px' }}>Financial Rules &amp; Prize Pool Distribution</h3>
                    </div>
                  </div>

                  <div className="exam-horizontal-fields-row">
                    
                    <div className="exam-h-field-item field-fee">
                      <label className="creator-field-label">Entry Fee (₹ INR) <span className="req-star">*</span></label>
                      <input 
                        type="text" 
                        value={rawInputs.entryFee} 
                        onChange={(e) => handleNumericInput('entryFee', e.target.value)}
                        onBlur={() => handleNumericBlur('entryFee', 'entryFee', 0)}
                        className="creator-text-input"
                        placeholder="10" 
                      />
                    </div>

                    <div className="exam-h-field-item field-slots">
                      <label className="creator-field-label">Min Slots <span className="req-star">*</span></label>
                      <input 
                        type="text" 
                        value={rawInputs.minSlots} 
                        onChange={(e) => handleNumericInput('minSlots', e.target.value)}
                        onBlur={() => handleNumericBlur('minSlots', 'minSlots', 1)}
                        className="creator-text-input"
                        placeholder="10" 
                      />
                    </div>

                    <div className="exam-h-field-item field-slots">
                      <label className="creator-field-label">Max Slots <span className="req-star">*</span></label>
                      <input 
                        type="text" 
                        value={rawInputs.maxSlots} 
                        onChange={(e) => handleNumericInput('maxSlots', e.target.value)}
                        onBlur={() => handleNumericBlur('maxSlots', 'maxSlots', 10)}
                        className="creator-text-input"
                        placeholder="100" 
                      />
                    </div>

                    <div className="exam-h-field-item field-prize">
                      <label className="creator-field-label">🥇 1st Prize (₹) <span className="req-star">*</span></label>
                      <input 
                        type="text" 
                        value={rawInputs.prizeFirst} 
                        onChange={(e) => handleNumericInput('prizeFirst', e.target.value)}
                        onBlur={() => handleNumericBlur('prizeFirst', 'prize.first', 0)}
                        className="creator-text-input"
                        placeholder="100" 
                      />
                    </div>

                    <div className="exam-h-field-item field-prize">
                      <label className="creator-field-label">🥈 2nd Prize (₹) <span className="req-star">*</span></label>
                      <input 
                        type="text" 
                        value={rawInputs.prizeSecond} 
                        onChange={(e) => handleNumericInput('prizeSecond', e.target.value)}
                        onBlur={() => handleNumericBlur('prizeSecond', 'prize.second', 0)}
                        className="creator-text-input"
                        placeholder="50" 
                      />
                    </div>

                    <div className="exam-h-field-item field-prize">
                      <label className="creator-field-label">🥉 3rd Prize (₹) <span className="req-star">*</span></label>
                      <input 
                        type="text" 
                        value={rawInputs.prizeThird} 
                        onChange={(e) => handleNumericInput('prizeThird', e.target.value)}
                        onBlur={() => handleNumericBlur('prizeThird', 'prize.third', 0)}
                        className="creator-text-input"
                        placeholder="25" 
                      />
                    </div>

                  </div>

                  {/* Tournament Secret Passage Editor */}
                  <div className="creator-field-group" style={{ marginTop: '14px' }}>
                    <div className="creator-field-label-row">
                      <label className="creator-field-label">
                        Tournament Official Secret Passage <span className="req-star">*</span>
                      </label>
                      <div className="editor-quick-tools">
                        <button 
                          type="button" 
                          className="quick-tool-btn" 
                          onClick={handleCleanPassageSpaces}
                          title="Normalize spaces and trim text"
                        >
                          <FontAwesomeIcon icon={faMagic} /> Clean Spaces
                        </button>
                      </div>
                    </div>

                    <div className="creator-textarea-wrap">
                      <textarea 
                        value={compSettings.passage} 
                        onChange={(e) => setCompSettings(prev => ({ ...prev, passage: e.target.value }))}
                        className="creator-textarea"
                        rows={7}
                        placeholder="Enter the secret tournament passage. Kept securely hidden from candidates until test entry..."
                        required 
                      />
                    </div>
                  </div>

                  {/* Live Diagnostics Strip */}
                  <div className="creator-diagnostics-strip">
                    <div className="diag-item">
                      <span className="diag-label">Raw Words:</span>
                      <strong className="diag-val">{compWords}</strong>
                    </div>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <div className="diag-item">
                      <span className="diag-label">Chars (With Spaces):</span>
                      <strong className="diag-val">{compCharsWithSpaces}</strong>
                    </div>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <div className="diag-item">
                      <span className="diag-label">Chars (No Spaces):</span>
                      <strong className="diag-val">{compCharsNoSpaces}</strong>
                    </div>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <div className="diag-item">
                      <span className="diag-label">Standard 5-Char Words:</span>
                      <strong className="diag-val diag-highlight">{compStandardWords}</strong>
                    </div>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <div className="diag-item">
                      <span className="diag-label"><FontAwesomeIcon icon={faTrophy} /> Prize Pool:</span>
                      <strong className="diag-val text-green">₹{totalPrizePool} INR</strong>
                    </div>
                  </div>

                  <div className="creator-actions-row">
                    <button 
                      type="button" 
                      className="creator-submit-btn" 
                      onClick={handleSaveCompSettings}
                      disabled={savingComp || !competitionStatus}
                    >
                      <FontAwesomeIcon icon={faSave} />
                      <span>{savingComp ? 'Saving Settings...' : 'Save Tournament Configuration'}</span>
                    </button>
                  </div>

                </div>

              </div>
            )}

            {/* =========================================================================
                TAB 4: CANDIDATE REGISTRATIONS
               ========================================================================= */}
            {activeTab === 'registrations' && (
              <div className="passage-overview-view">
                
                <div className="recent-passages-card">
                  <div className="recent-passages-head">
                    <div className="head-title-group">
                      <h4>Registered Candidates ({filteredRegistrations.length})</h4>
                      <span className="head-sub">Live audit list of candidates enrolled with secret IDs and payment status</span>
                    </div>

                    <div className="table-top-actions-group">
                      <div className="inner-table-search-box">
                        <FontAwesomeIcon icon={faSearch} className="search-box-icon" />
                        <input 
                          type="text" 
                          placeholder="Search name, mobile, secret ID..." 
                          value={regSearchTerm}
                          onChange={(e) => setRegSearchTerm(e.target.value)}
                          className="table-search-input"
                        />
                        {regSearchTerm && (
                          <button type="button" className="clear-search-x" onClick={() => setRegSearchTerm('')}>
                            <FontAwesomeIcon icon={faTimes} />
                          </button>
                        )}
                      </div>

                      <button 
                        type="button" 
                        className="danger-action-pill-btn" 
                        onClick={handleDeleteAllRegistrations}
                        title="Delete all registered candidates"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                        <span>Delete All Registrations</span>
                      </button>
                    </div>
                  </div>

                  <div className="passages-table-wrapper">
                    <table className="passages-table exam-ops-table">
                      <thead>
                        <tr>
                          <th style={{ width: '28%' }}>Candidate &amp; Mobile</th>
                          <th style={{ width: '22%' }}>Secret Access ID</th>
                          <th style={{ width: '18%' }}>Payment Status</th>
                          <th style={{ width: '16%' }}>Attempt Status</th>
                          <th style={{ width: '16%' }}>Registered Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredRegistrations.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                              No candidates registered for this competition yet.
                            </td>
                          </tr>
                        ) : (
                          filteredRegistrations.map((reg, idx) => (
                            <tr key={reg.secretId || idx}>
                              <td className="title-td">
                                <strong className="p-title">{reg.name || 'Unnamed Candidate'}</strong>
                                <div className="p-meta-tags">
                                  {/* Masked here; search still matches the full number. Prize winners'
                                      full numbers are in the leaderboard and results PDF for payout. */}
                                  <span className="p-word-count">{reg.mobile ? `XXXXXX${String(reg.mobile).slice(-4)}` : 'No Mobile'}</span>
                                  {/* Refused or suspicious submissions logged by the server for review. */}
                                  {Array.isArray(reg.reviewLog) && reg.reviewLog.length > 0 && (
                                    <span
                                      className="p-word-count"
                                      title={reg.reviewLog.map((e: any) => `${e.code}${e.detail ? ` (${e.detail})` : ''} ${e.at ? new Date(e.at).toLocaleString() : ''}`).join('; ')}
                                    >
                                      {`Review: ${Array.from(new Set(reg.reviewLog.map((e: any) => e.code))).join(', ')}`}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td>
                                <code className="secret-id-code">{reg.secretId || 'N/A'}</code>
                              </td>
                              <td>
                                <span className={`exam-status-pill ${['completed', 'paid', 'free'].includes(reg.paymentStatus) ? 'is-live' : 'is-offline'}`}>
                                  <span className="status-dot"></span>
                                  {reg.paymentStatus === 'free' ? 'FREE'
                                    : reg.paymentStatus === 'completed' || reg.paymentStatus === 'paid' ? (reg.refundError ? 'PAID · REFUND FAILED' : 'PAID')
                                    : reg.paymentStatus === 'refunded' ? 'REFUNDED'
                                    : 'PENDING'}
                                </span>
                              </td>
                              <td>
                                <span className={`attempt-badge ${reg.hasAttempted ? 'attempted' : 'not-attempted'}`}>
                                  {reg.hasAttempted ? '✓ Attempted' : reg.startedAt ? 'Started, not submitted' : '⏳ Not started'}
                                </span>
                              </td>
                              <td>
                                <span style={{ fontSize: '12px', color: '#475569' }}>
                                  {reg.registeredAt ? new Date(reg.registeredAt).toLocaleDateString() : '—'}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {refunds.length > 0 && (
                  <div className="recent-passages-card">
                    <div className="recent-passages-head">
                      <div className="head-title-group">
                        <h4>Automatic Refunds ({refunds.length})</h4>
                        <span className="head-sub">Failed refunds must be settled by hand in the Razorpay Dashboard</span>
                      </div>
                    </div>
                    <div className="passages-table-wrapper">
                      <table className="passages-table exam-ops-table">
                        <thead>
                          <tr>
                            <th style={{ width: '24%' }}>Candidate &amp; Payment</th>
                            <th style={{ width: '12%' }}>Amount</th>
                            <th style={{ width: '14%' }}>Status</th>
                            <th style={{ width: '34%' }}>Reason</th>
                            <th style={{ width: '16%' }}>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {refunds.map((refund, idx) => (
                            <tr key={refund._id || `${refund.paymentId}-${idx}`}>
                              <td className="title-td">
                                <strong className="p-title">{refund.name || 'Unknown'}</strong>
                                <div className="p-meta-tags">
                                  <code className="secret-id-code">{refund.paymentId}</code>
                                </div>
                              </td>
                              <td>₹{Number(refund.amount || 0)}</td>
                              <td>
                                <span className={`exam-status-pill ${refund.status === 'failed' ? 'is-offline' : 'is-live'}`} title={refund.error || refund.refundId || ''}>
                                  <span className="status-dot"></span>
                                  {refund.status === 'failed' ? 'FAILED' : refund.status === 'processed' ? 'REFUNDED' : 'PENDING'}
                                </span>
                              </td>
                              <td><span style={{ fontSize: '12px', color: '#475569' }}>{refund.reason || '—'}</span></td>
                              <td>
                                <span style={{ fontSize: '12px', color: '#475569' }}>
                                  {refund.createdAt ? new Date(refund.createdAt).toLocaleString() : '—'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            )}

            {/* =========================================================================
                TAB 5: LEADERBOARD & RESULTS
               ========================================================================= */}
            {activeTab === 'leaderboard' && (
              <div className="passage-overview-view">
                
                <div className="recent-passages-card">
                  <div className="recent-passages-head">
                    <div className="head-title-group">
                      <h4>Tournament Leaderboard Rankings ({filteredAndSortedResults.length})</h4>
                      <span className="head-sub">Official verified candidate rankings, typing speeds (WPM), accuracy, and prizes</span>
                    </div>

                    <div className="table-top-actions-group">
                      <div className="inner-table-search-box">
                        <FontAwesomeIcon icon={faSearch} className="search-box-icon" />
                        <input 
                          type="text" 
                          placeholder="Search participant..." 
                          value={resultSearchTerm}
                          onChange={(e) => setResultSearchTerm(e.target.value)}
                          className="table-search-input"
                        />
                        {resultSearchTerm && (
                          <button type="button" className="clear-search-x" onClick={() => setResultSearchTerm('')}>
                            <FontAwesomeIcon icon={faTimes} />
                          </button>
                        )}
                      </div>

                      {compSettings.resultsPublished ? (
                        <button 
                          type="button" 
                          className="unpublish-btn" 
                          onClick={handleUnpublishResults}
                        >
                          <FontAwesomeIcon icon={faTimes} />
                          <span>Unpublish Results</span>
                        </button>
                      ) : (
                        <button 
                          type="button" 
                          className="publish-btn" 
                          onClick={handlePublishResults}
                        >
                          <FontAwesomeIcon icon={faCheckCircle} />
                          <span>Publish Live Results</span>
                        </button>
                      )}

                      <button 
                        type="button" 
                        className="pdf-download-btn" 
                        onClick={handleDownloadPDF}
                      >
                        <FontAwesomeIcon icon={faFilePdf} />
                        <span>Download PDF</span>
                      </button>

                      <button 
                        type="button" 
                        className="danger-action-pill-btn" 
                        onClick={handleDeleteAllResults}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                        <span>Delete Results</span>
                      </button>
                    </div>
                  </div>

                  <div className="passages-table-wrapper">
                    <table className="passages-table exam-ops-table">
                      <thead>
                        <tr>
                          <th style={{ width: '10%' }}>Rank</th>
                          <th style={{ width: '28%' }}>Participant</th>
                          <th style={{ width: '16%' }}>Net Speed (WPM)</th>
                          <th style={{ width: '14%' }}>Accuracy</th>
                          <th style={{ width: '16%' }}>Score</th>
                          <th style={{ width: '16%' }}>Prize Won</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredAndSortedResults.length === 0 ? (
                          <tr>
                            <td colSpan={6} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                              No results submitted yet. Results will appear once candidates complete the tournament test.
                            </td>
                          </tr>
                        ) : (
                          filteredAndSortedResults.map((item, idx) => {
                            const rank = item.rank || idx + 1;
                            const netSpeed = item.netSpeed ?? item.speed ?? item.testResult?.netSpeed ?? 0;
                            const accuracy = item.accuracy ?? item.testResult?.accuracy ?? 0;
                            const score = item.finalScore ?? item.testResult?.finalScore ?? 0;
                            // Rank and prize come from the server's shared ranking rules
                            // (prizes are 0 when the minimum registrations were not met).
                            const prize = Number(item.prize) || 0;

                            return (
                              <tr key={item.secretId || idx}>
                                <td>
                                  <div className={`leaderboard-rank-pill rank-${rank <= 3 ? rank : 'other'}`}>
                                    {rank === 1 ? '🥇 #1' : rank === 2 ? '🥈 #2' : rank === 3 ? '🥉 #3' : `#${rank}`}
                                  </div>
                                </td>
                                <td className="title-td">
                                  <strong className="p-title">{item.name || 'Anonymous Candidate'}</strong>
                                  <div className="p-meta-tags">
                                    {/* Full number only for prize winners, who must be contacted for payout. */}
                                    <span className="p-word-count">{item.mobile ? (prize > 0 ? item.mobile : `XXXXXX${String(item.mobile).slice(-4)}`) : 'No Mobile'}</span>
                                    <code className="secret-id-code" style={{ fontSize: '10px' }}>{item.secretId}</code>
                                    {/* Accepted but flagged by the server for an admin to check. */}
                                    {Array.isArray(item.flags) && item.flags.length > 0 && (
                                      <span className="p-word-count" title={item.flags.join(', ')}>{`Review: ${item.flags.join(', ')}`}</span>
                                    )}
                                  </div>
                                </td>
                                <td>
                                  <strong style={{ fontSize: '14px', color: '#1e3a8a' }}>{netSpeed} WPM</strong>
                                </td>
                                <td>
                                  <span style={{ fontWeight: 700, color: accuracy >= 95 ? '#15803d' : '#b45309' }}>
                                    {accuracy}%
                                  </span>
                                </td>
                                <td>
                                  <strong style={{ color: '#0f172a' }}>{Number(score).toFixed(1)} pts</strong>
                                </td>
                                <td>
                                  {prize > 0 ? (
                                    <strong className="prize-won-tag">₹{prize} INR</strong>
                                  ) : (
                                    <span style={{ color: '#94a3b8', fontSize: '12px' }}>—</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
};

export default ExamCompetition;

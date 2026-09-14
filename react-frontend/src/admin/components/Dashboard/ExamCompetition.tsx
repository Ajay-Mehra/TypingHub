import React, { useState, useEffect, useMemo } from 'react';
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
  faPlus,
  faEdit,
  faTrash,
  faCopy,
  faCheckCircle,
  faTimes,
  faSearch,
  faFilePdf,
  faSave,
  faMagic,
  faClock,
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
import { deleteDirectlyOrRequest } from '../../utils/contentDeletion';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import './DepartmentPages.css';

interface LiveExam {
  _id: string;
  name: string;
  date: string;
  isLive: boolean;
  examLink?: string;
  passage: string;
  timeLimit: number;
  startTime?: string;
  endTime?: string;
  createdAt?: string;
}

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
  const [submittingExam, setSubmittingExam] = useState(false);
  const [examForm, setExamForm] = useState<Partial<LiveExam>>({});
  const [editingExamId, setEditingExamId] = useState<string | null>(null);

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
        setExams(Array.isArray(data) ? data : []);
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

  // Live Exams Handlers
  const handleExamFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setExamForm(prev => ({
      ...prev,
      [name]: name === 'timeLimit' ? (value ? Number(value) : '') : value
    }));
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.name || !examForm.date || !examForm.passage || !examForm.timeLimit) {
      showToast('error', 'Please fill all required fields: Exam Name, Date, Time Limit, and Passage.');
      return;
    }

    setSubmittingExam(true);
    try {
      const token = getAccessToken();
      const payload = {
        name: examForm.name,
        date: examForm.date,
        isLive: editingExamId ? (examForm.isLive ?? false) : false,
        examLink: examForm.examLink || '',
        passage: examForm.passage,
        timeLimit: Number(examForm.timeLimit),
        startTime: examForm.startTime || '',
        endTime: examForm.endTime || ''
      };

      const url = editingExamId 
        ? `${API_CONFIG.BASE_URL}/live-exams/${editingExamId}`
        : `${API_CONFIG.BASE_URL}/live-exams`;

      const response = await fetch(url, {
        method: editingExamId ? 'PUT' : 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to save live exam');
      }

      showToast('success', editingExamId ? 'Live Exam updated successfully!' : 'New Live Exam scheduled successfully!');
      setExamForm({});
      setEditingExamId(null);
      fetchExams();
    } catch (err: any) {
      showToast('error', err.message || 'Error saving live exam');
    } finally {
      setSubmittingExam(false);
    }
  };

  const handleEditExam = (exam: LiveExam) => {
    setExamForm({
      name: exam.name,
      date: exam.date ? exam.date.slice(0, 10) : '',
      isLive: exam.isLive,
      examLink: exam.examLink || '',
      passage: exam.passage,
      timeLimit: exam.timeLimit,
      startTime: exam.startTime || '',
      endTime: exam.endTime || ''
    });
    setEditingExamId(exam._id);
    setActiveTab('live-exams');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteExam = async (id: string) => {
    const exam = exams.find(e => e._id === id);
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'live_exam',
        itemId: id,
        itemName: exam?.name || 'Live exam',
        confirmMessage: 'Are you sure you want to permanently delete this Live Exam?',
        executeDelete: async () => {
          const token = getAccessToken();
          const response = await fetch(`${API_CONFIG.BASE_URL}/live-exams/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          if (!response.ok) throw new Error('Failed to delete exam');
          fetchExams();
        }
      });
      if (result === 'deleted') showToast('success', 'Live Exam deleted successfully');
      if (result === 'requested') showToast('success', 'Deletion request sent to Super Admin');
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete exam');
    }
  };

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
        showToast('success', `Exam "${exam.name}" is now ${!prevLive ? 'LIVE' : 'OFFLINE'}`);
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
  const [compSettings, setCompSettings] = useState<CompetitionSettings>({
    isRegistrationActive: false,
    isCompetitionActive: false,
    entryFee: 10,
    maxSlots: 100,
    minSlots: 10,
    prizes: { first: 100, second: 50, third: 25 },
    passage: '',
    status: 'upcoming',
    forceActivate: false,
    resultsPublished: false
  });

  const [rawInputs, setRawInputs] = useState({
    entryFee: '10',
    minSlots: '10',
    maxSlots: '100',
    prizeFirst: '100',
    prizeSecond: '50',
    prizeThird: '25',
  });

  const [registrations, setRegistrations] = useState<any[]>([]);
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
    setCompSettings(prev => ({ ...prev, [key]: value }));
    setSavingComp(true);

    const updatedSettings = { ...compSettings, [key]: value };

    if (key === 'forceActivate') {
      if (value) {
        updatedSettings.isCompetitionActive = true;
        updatedSettings.forceActivate = true;
        setCompSettings(prev => ({ ...prev, isCompetitionActive: true }));
      } else {
        setSavingComp(false);
        showToast('info', 'Force Activate disabled');
        return;
      }
    } else {
      delete (updatedSettings as any).forceActivate;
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
      setCompSettings(prev => ({ ...prev, [key]: !value }));
    }
    setSavingComp(false);
  };

  const handleSaveCompSettings = async () => {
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

  const handleCleanExamPassageSpaces = () => {
    if (!examForm.passage) return;
    const cleaned = examForm.passage
      .replace(/[ \t]+/g, ' ')
      .replace(/\n\s+/g, '\n')
      .replace(/\s+\n/g, '\n')
      .trim();
    setExamForm(prev => ({ ...prev, passage: cleaned }));
    showToast('info', 'Exam passage cleaned');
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
  const activeLiveExamsCount = exams.filter(e => e.isLive).length;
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

  // Real-time Text Diagnostics for Live Exam
  const examPassageText = examForm.passage || '';
  const examWords = useMemo(() => examPassageText.trim().split(/\s+/).filter(Boolean).length, [examPassageText]);
  const examCharsWithSpaces = examPassageText.length;
  const examCharsNoSpaces = useMemo(() => examPassageText.replace(/\s+/g, '').length, [examPassageText]);
  const examStandardWords = useMemo(() => Math.round(examCharsWithSpaces / 5), [examCharsWithSpaces]);
  const examEstimatedTime = useMemo(() => examWords > 0 ? (examWords / 35).toFixed(1) : '0.0', [examWords]);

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
                            <span className="pipeline-card-title">Live Exam Slots</span>
                            <div className="pipeline-card-value">{loadingExams ? '—' : exams.length} <span className="val-sub">Slots ({activeLiveExamsCount} Live)</span></div>
                          </div>
                        </div>
                        <p className="pipeline-card-desc">Scheduled test sessions with official timing windows</p>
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
                      <h4>Scheduled Live Exam Slots ({exams.length})</h4>
                      <span className="head-sub">Instant overview of scheduled government typing mock tests</span>
                    </div>
                    <button type="button" className="view-all-link-btn" onClick={() => setActiveTab('live-exams')}>
                      Open Scheduler Tab →
                    </button>
                  </div>

                  <div className="passages-table-wrapper">
                    <table className="passages-table">
                      <thead>
                        <tr>
                          <th style={{ width: '28%' }}>Exam Name &amp; Date</th>
                          <th style={{ width: '18%' }}>Live Timing Window</th>
                          <th style={{ width: '14%' }}>Time Limit</th>
                          <th style={{ width: '16%' }}>Live Status</th>
                          <th style={{ width: '24%', textAlign: 'center' }}>Quick Actions</th>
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
                                <strong className="p-title">{exam.name}</strong>
                                <div className="p-meta-tags">
                                  <span className="p-word-count"><FontAwesomeIcon icon={faCalendarAlt} /> {new Date(exam.date).toLocaleDateString()}</span>
                                </div>
                              </td>
                              <td>
                                {exam.startTime && exam.endTime ? (
                                  <span className="exam-timing-badge">{exam.startTime} – {exam.endTime}</span>
                                ) : (
                                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>All Day</span>
                                )}
                              </td>
                              <td>
                                <strong style={{ color: '#0f172a' }}>{exam.timeLimit} min</strong>
                              </td>
                              <td>
                                <span className={`exam-status-pill ${exam.isLive ? 'is-live' : 'is-offline'}`}>
                                  <span className="status-dot"></span>
                                  {exam.isLive ? 'LIVE NOW' : 'OFFLINE'}
                                </span>
                              </td>
                              <td className="passage-actions">
                                <div className="quick-actions-row">
                                  <button 
                                    type="button" 
                                    className={`exam-live-toggle-btn ${exam.isLive ? 'stop-mode' : 'start-mode'}`}
                                    onClick={() => handleToggleExamLive(exam)}
                                    title={exam.isLive ? 'Stop Live Exam' : 'Start Live Broadcast'}
                                  >
                                    <FontAwesomeIcon icon={exam.isLive ? faStopCircle : faBroadcastTower} />
                                    <span>{exam.isLive ? 'Stop' : 'Start'}</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="directory-edit-btn" 
                                    onClick={() => copyExamLink(exam._id)}
                                    title="Copy Candidate Link"
                                  >
                                    <FontAwesomeIcon icon={faCopy} />
                                    <span>Link</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="directory-edit-btn" 
                                    onClick={() => handleEditExam(exam)}
                                    title="Edit Exam"
                                  >
                                    <FontAwesomeIcon icon={faEdit} />
                                    <span>Edit</span>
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
              <div className="passage-overview-view">
                
                {/* Live Exam Form Card */}
                <form onSubmit={handleSaveExam} className="creator-full-editor-card">
                  
                  {/* Card Head */}
                  <div className="creator-field-label-row" style={{ paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                    <div className="head-title-group">
                      <h3 className="section-subtitle" style={{ fontSize: '15px' }}>
                        {editingExamId ? 'Edit Scheduled Live Exam' : 'Schedule New Live Exam Slot'}
                      </h3>
                    </div>
                    {editingExamId && (
                      <button 
                        type="button" 
                        className="cancel-edit-btn"
                        onClick={() => { setExamForm({}); setEditingExamId(null); }}
                      >
                        Cancel Editing
                      </button>
                    )}
                  </div>

                  {/* Horizontal Meta Fields Grid */}
                  <div className="exam-horizontal-fields-row">
                    
                    {/* 1. Exam Name */}
                    <div className="exam-h-field-item field-name">
                      <label className="creator-field-label">Exam Title / Test Name <span className="req-star">*</span></label>
                      <input 
                        type="text" 
                        name="name" 
                        placeholder="e.g. SSC CGL Tier-II Official Mock Test Slot 1" 
                        value={examForm.name || ''} 
                        onChange={handleExamFormChange} 
                        className="creator-text-input"
                        required 
                      />
                    </div>

                    {/* 2. Official Exam Date */}
                    <div className="exam-h-field-item field-date">
                      <label className="creator-field-label">Official Exam Date <span className="req-star">*</span></label>
                      <input 
                        type="date" 
                        name="date" 
                        value={examForm.date || ''} 
                        onChange={handleExamFormChange} 
                        className="creator-text-input"
                        required 
                      />
                    </div>

                    {/* 3. Time Limit */}
                    <div className="exam-h-field-item field-timelimit">
                      <label className="creator-field-label">Time Limit (Min) <span className="req-star">*</span></label>
                      <input 
                        type="number" 
                        name="timeLimit" 
                        min={1} 
                        placeholder="15" 
                        value={examForm.timeLimit || ''} 
                        onChange={handleExamFormChange} 
                        className="creator-text-input"
                        required 
                      />
                    </div>

                    {/* 4. Custom Link Path */}
                    <div className="exam-h-field-item field-path">
                      <label className="creator-field-label">Custom Exam Path (Optional)</label>
                      <input 
                        type="text" 
                        name="examLink" 
                        placeholder="/live-exam/ssc-cgl-slot-1" 
                        value={examForm.examLink || ''} 
                        onChange={handleExamFormChange} 
                        className="creator-text-input"
                      />
                    </div>

                    {/* 5. Start Time */}
                    <div className="exam-h-field-item field-time">
                      <label className="creator-field-label">Live Start Time</label>
                      <input 
                        type="time" 
                        name="startTime" 
                        value={examForm.startTime || ''} 
                        onChange={handleExamFormChange} 
                        className="creator-text-input"
                      />
                    </div>

                    {/* 6. End Time */}
                    <div className="exam-h-field-item field-time">
                      <label className="creator-field-label">Live End Time</label>
                      <input 
                        type="time" 
                        name="endTime" 
                        value={examForm.endTime || ''} 
                        onChange={handleExamFormChange} 
                        className="creator-text-input"
                      />
                    </div>

                  </div>

                  {/* Exam Passage Content Editor */}
                  <div className="creator-field-group" style={{ marginTop: '12px' }}>
                    <div className="creator-field-label-row">
                      <label className="creator-field-label">
                        Exam Typing Passage Content <span className="req-star">*</span>
                      </label>
                      <div className="editor-quick-tools">
                        <button
                          type="button"
                          onClick={handleCleanExamPassageSpaces}
                          className="quick-tool-btn"
                          title="Remove double spaces and excessive line breaks"
                        >
                          <FontAwesomeIcon icon={faMagic} /> Clean Spaces
                        </button>
                      </div>
                    </div>
                    <div className="creator-textarea-wrap">
                      <textarea
                        name="passage"
                        value={examForm.passage || ''}
                        onChange={handleExamFormChange}
                        placeholder="Paste or write the official exam typing passage here. Words, characters, standard 5-char words, and estimated typing time will calculate automatically..."
                        className="creator-textarea"
                        rows={7}
                        required
                      />
                    </div>
                  </div>

                  {/* Live Diagnostics Strip (Matching AddPassage 1:1) */}
                  <div className="creator-diagnostics-strip">
                    <div className="diag-item">
                      <span className="diag-label">Raw Words:</span>
                      <strong className="diag-val">{examWords}</strong>
                    </div>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <div className="diag-item">
                      <span className="diag-label">Chars (With Spaces):</span>
                      <strong className="diag-val">{examCharsWithSpaces}</strong>
                    </div>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <div className="diag-item">
                      <span className="diag-label">Chars (No Spaces):</span>
                      <strong className="diag-val">{examCharsNoSpaces}</strong>
                    </div>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <div className="diag-item">
                      <span className="diag-label">Standard 5-Char Words:</span>
                      <strong className="diag-val diag-highlight">{examStandardWords}</strong>
                    </div>
                    <div className="diag-divider" aria-hidden="true"></div>
                    <div className="diag-item">
                      <span className="diag-label"><FontAwesomeIcon icon={faClock} /> Est. Time (35 WPM):</span>
                      <strong className="diag-val">{examEstimatedTime} min</strong>
                    </div>
                  </div>

                  {/* Submit Button Row */}
                  <div className="creator-actions-row">
                    {editingExamId && (
                      <button
                        type="button"
                        onClick={() => { setExamForm({}); setEditingExamId(null); }}
                        className="creator-cancel-btn"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={submittingExam}
                      className="creator-submit-btn"
                    >
                      <FontAwesomeIcon icon={editingExamId ? faSave : faPlus} />
                      <span>{submittingExam ? 'Saving Exam...' : editingExamId ? 'Update Scheduled Exam' : 'Schedule Live Exam'}</span>
                    </button>
                  </div>

                </form>

                {/* All Live Exams Table */}
                <div className="recent-passages-card">
                  <div className="recent-passages-head">
                    <div className="head-title-group">
                      <h4>All Live Exam Slots Database ({exams.length})</h4>
                      <span className="head-sub">Manage start/stop broadcast, candidate links, and slot configurations</span>
                    </div>
                  </div>

                  <div className="passages-table-wrapper">
                    <table className="passages-table">
                      <thead>
                        <tr>
                          <th style={{ width: '28%' }}>Exam Name &amp; Date</th>
                          <th style={{ width: '18%' }}>Live Timing Window</th>
                          <th style={{ width: '14%' }}>Time Limit</th>
                          <th style={{ width: '16%' }}>Live Broadcast</th>
                          <th style={{ width: '24%', textAlign: 'center' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {exams.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                              No Live Exams scheduled. Fill out the form above to add your first exam.
                            </td>
                          </tr>
                        ) : (
                          exams.map((exam) => (
                            <tr key={exam._id}>
                              <td className="title-td">
                                <strong className="p-title">{exam.name}</strong>
                                <div className="p-meta-tags">
                                  <span className="p-word-count"><FontAwesomeIcon icon={faCalendarAlt} /> {new Date(exam.date).toLocaleDateString()}</span>
                                  <span className="p-word-count">{(exam.passage || '').trim().split(/\s+/).filter(Boolean).length} words</span>
                                </div>
                              </td>
                              <td>
                                {exam.startTime && exam.endTime ? (
                                  <span className="exam-timing-badge">{exam.startTime} – {exam.endTime}</span>
                                ) : (
                                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>24h Always Open</span>
                                )}
                              </td>
                              <td>
                                <strong style={{ color: '#0f172a' }}>{exam.timeLimit} min</strong>
                              </td>
                              <td>
                                <span className={`exam-status-pill ${exam.isLive ? 'is-live' : 'is-offline'}`}>
                                  <span className="status-dot"></span>
                                  {exam.isLive ? 'LIVE NOW' : 'OFFLINE'}
                                </span>
                              </td>
                              <td className="passage-actions">
                                <div className="quick-actions-row">
                                  <button 
                                    type="button" 
                                    className={`exam-live-toggle-btn ${exam.isLive ? 'stop-mode' : 'start-mode'}`}
                                    onClick={() => handleToggleExamLive(exam)}
                                    title={exam.isLive ? 'Stop Live Exam' : 'Start Live Broadcast'}
                                  >
                                    <FontAwesomeIcon icon={exam.isLive ? faStopCircle : faBroadcastTower} />
                                    <span>{exam.isLive ? 'Stop' : 'Start'}</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="directory-edit-btn" 
                                    onClick={() => copyExamLink(exam._id)}
                                    title="Copy Candidate Link"
                                  >
                                    <FontAwesomeIcon icon={faCopy} />
                                    <span>Link</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="directory-edit-btn" 
                                    onClick={() => handleEditExam(exam)}
                                    title="Edit Exam"
                                  >
                                    <FontAwesomeIcon icon={faEdit} />
                                    <span>Edit</span>
                                  </button>
                                  <button 
                                    type="button" 
                                    className="directory-edit-btn danger-btn" 
                                    onClick={() => handleDeleteExam(exam._id)}
                                    title="Delete Exam"
                                  >
                                    <FontAwesomeIcon icon={faTrash} />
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
                        <p className="toggle-desc">Emergency override to start competition even if minimum slots quota is not met</p>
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
                      disabled={savingComp}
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
                    <table className="passages-table">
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
                                  <span className="p-word-count">{reg.mobile || 'No Mobile'}</span>
                                </div>
                              </td>
                              <td>
                                <code className="secret-id-code">{reg.secretId || 'N/A'}</code>
                              </td>
                              <td>
                                <span className={`exam-status-pill ${reg.paymentStatus === 'completed' || reg.paymentStatus === 'paid' ? 'is-live' : 'is-offline'}`}>
                                  <span className="status-dot"></span>
                                  {reg.paymentStatus === 'completed' || reg.paymentStatus === 'paid' ? 'PAID' : 'PENDING'}
                                </span>
                              </td>
                              <td>
                                <span className={`attempt-badge ${reg.hasAttempted ? 'attempted' : 'not-attempted'}`}>
                                  {reg.hasAttempted ? '✓ Attempted' : '⏳ Pending'}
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
                    <table className="passages-table">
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
                            const prize = item.prize || (rank === 1 ? compSettings.prizes.first : rank === 2 ? compSettings.prizes.second : rank === 3 ? compSettings.prizes.third : 0);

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
                                    <span className="p-word-count">{item.mobile || 'No Mobile'}</span>
                                    <code className="secret-id-code" style={{ fontSize: '10px' }}>{item.secretId}</code>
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

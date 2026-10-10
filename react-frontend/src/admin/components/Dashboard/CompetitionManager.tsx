import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faCog, 
  faTrophy, 
  faUsers, 
  faCreditCard,
  faToggleOn,
  faToggleOff,
  faSave,
  faRefresh,
  faEye,
  faList,
  faTrash,
  faDownload,
  faShare,
  faCheckCircle,
  faTimes,
  faExclamationTriangle,
  faFilePdf,
  faChartBar,
  faCalendarAlt,
  faMoneyBillWave,
  faFileAlt,
  faInfoCircle,
  faSpinner,
  faSearch,
  faSort,
  faSortUp,
  faSortDown
} from '@fortawesome/free-solid-svg-icons';
import { useCompetition } from '../../../contexts/CompetitionContext';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import './CompetitionManager.css';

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

const CompetitionManager: React.FC = () => {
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
    downloadResultsPDF,
    isLoading 
  } = useCompetition();
  
  const [settings, setSettings] = useState<CompetitionSettings>({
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

  const [registrations, setRegistrations] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'settings' | 'registrations' | 'results'>('settings');
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('rank');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [submitting, setSubmitting] = useState(false);
  const [forceActive, setForceActive] = useState(false); // Separate from settings since it's not stored in DB

  // Raw string state for numeric inputs — prevents React from re-rendering
  // mid-keystroke and eating digits (e.g. typing "10" would show "1")
  const [rawInputs, setRawInputs] = useState({
    entryFee: '10',
    minSlots: '10',
    maxSlots: '100',
    prizeFirst: '100',
    prizeSecond: '50',
    prizeThird: '25',
  });
  const [toast, setToast] = useState<{
    show: boolean;
    type: ToastType;
    message: string;
  }>({
    show: false,
    type: 'info',
    message: ''
  });

  useEffect(() => {
    if (competitionStatus) {
      setSettings(prev => ({
        isRegistrationActive: competitionStatus.isRegistrationActive,
        isCompetitionActive: competitionStatus.isCompetitionActive,
        entryFee: competitionStatus.entryFee,
        maxSlots: competitionStatus.maxSlots,
        minSlots: competitionStatus.minSlots,
        prizes: competitionStatus.prizes,
        passage: competitionStatus.passage || '',
        status: competitionStatus.status,
        resultsPublished: competitionStatus.resultsPublished || false,
        forceActivate: prev.forceActivate // Preserve local forceActivate state
      }));
      // Sync raw display strings too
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

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  // Update raw string as user types — no parseInt, no corruption
  const handleNumericInput = (field: keyof typeof rawInputs, raw: string) => {
    // Only allow digits and optional leading minus (not needed here but safe)
    if (raw !== '' && !/^\d*$/.test(raw)) return;
    setRawInputs(prev => ({ ...prev, [field]: raw }));
  };

  // On blur, commit the parsed number into settings
  const handleNumericBlur = (field: keyof typeof rawInputs, settingsKey: string, min = 0) => {
    const parsed = parseInt(rawInputs[field], 10);
    const value = isNaN(parsed) ? min : Math.max(min, parsed);
    // Normalise raw display too
    setRawInputs(prev => ({ ...prev, [field]: String(value) }));
    if (settingsKey.startsWith('prize.')) {
      const prizeKey = settingsKey.split('.')[1];
      setSettings(prev => ({ ...prev, prizes: { ...prev.prizes, [prizeKey]: value } }));
    } else {
      setSettings(prev => ({ ...prev, [settingsKey]: value }));
    }
  };

  // Auto-save toggle: immediately saves activation toggles without needing Save button
  const handleToggleAutoSave = async (key: string, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setSubmitting(true);

    // Build settings from current state using functional approach
    const updatedSettings = { ...settings, [key]: value };

    // forceActivate is a transient flag, not stored in DB
    // When ON: activate competition bypassing minimum slots
    // When OFF: just reset locally, no backend call needed
    if (key === 'forceActivate') {
      if (value) {
        // Activate competition with force flag
        updatedSettings.isCompetitionActive = true;
        updatedSettings.forceActivate = true;
        setSettings(prev => ({ ...prev, isCompetitionActive: true }));
      } else {
        // Just reset forceActivate locally, don't deactivate competition
        setSubmitting(false);
        showToast('success', 'Force Activate disabled');
        return;
      }
    }

    // Remove forceActivate from payload for non-forceActivate toggles
    if (key !== 'forceActivate') {
      delete (updatedSettings as any).forceActivate;
    }

    const result = await updateCompetitionSettings(updatedSettings);
    if (result.success) {
      if (key === 'forceActivate' && value) {
        showToast('success', 'Competition force activated!');
      } else {
        showToast('success', `${key === 'isRegistrationActive' ? 'Registration' : 'Competition'} ${value ? 'enabled' : 'disabled'} successfully!`);
      }
    } else {
      showToast('error', result.message || 'Failed to update setting');
      // Revert on failure
      setSettings(prev => ({ ...prev, [key]: !value }));
      if (key === 'forceActivate' && value) {
        setSettings(prev => ({ ...prev, isCompetitionActive: prev.isCompetitionActive }));
      }
    }
    setSubmitting(false);
  };

  // Prize change is handled via handleNumericInput/handleNumericBlur with 'prize.X' key

  const handleSaveSettings = async () => {
    setSubmitting(true);
    const result = await updateCompetitionSettings(settings);
    if (result.success) {
      showToast('success', 'Competition settings updated successfully!');
    } else {
      showToast('error', result.message || 'Failed to update settings');
    }
    setSubmitting(false);
  };

  const handleLoadRegistrations = async () => {
    const result = await getAllRegistrations();
    if (result.success) {
      setRegistrations(result.data.registrations);
      showToast('success', 'Registrations loaded successfully!');
    } else {
      showToast('error', result.message || 'Failed to load registrations');
    }
  };

  const handleLoadResults = async () => {
    const result = await getCompetitionResults();
    if (result.success) {
      setResults(result.data.results);
      showToast('success', 'Results loaded successfully!');
    } else {
      showToast('error', result.message || 'Failed to load results');
    }
  };

  const handleDeleteRegistrations = async () => {
    if (window.confirm('Are you sure you want to delete ALL registrations? This action cannot be undone!')) {
      try {
        const result = await deleteAllRegistrations();
        if (result.success) {
          setRegistrations([]);
          setResults([]);
          await fetchCompetitionStatus();
          await handleLoadResults();
          showToast('success', 'All registrations deleted successfully!');
        } else {
          showToast('error', result.message || 'Failed to delete registrations');
        }
      } catch (error) {
        showToast('error', 'An error occurred while deleting registrations');
        console.error('Error deleting registrations:', error);
      }
    }
  };

  const handleDeleteResults = async () => {
    if (window.confirm('Are you sure you want to delete ALL results? This action cannot be undone!')) {
      try {
        const result = await deleteAllResults();
        if (result.success) {
          setResults([]);
          await fetchCompetitionStatus();
          await handleLoadResults();
          showToast('success', 'All results deleted successfully!');
        } else {
          showToast('error', result.message || 'Failed to delete results');
        }
      } catch (error) {
        showToast('error', 'An error occurred while deleting results');
        console.error('Error deleting results:', error);
      }
    }
  };

  const handlePublishResults = async () => {
    const result = await publishResults();
    if (result.success) {
      setSettings(prev => ({ ...prev, resultsPublished: true }));
      showToast('success', 'Results published successfully!');
    } else {
      showToast('error', result.message || 'Failed to publish results');
    }
  };

  const handleUnpublishResults = async () => {
    if (window.confirm('Are you sure you want to unpublish results? Users will no longer be able to see them.')) {
      try {
        const result = await unpublishResults();
        if (result.success) {
          setSettings(prev => ({ ...prev, resultsPublished: false }));
          await fetchCompetitionStatus();
          showToast('success', 'Results unpublished successfully!');
        } else {
          showToast('error', result.message || 'Failed to unpublish results');
        }
      } catch (error) {
        showToast('error', 'Failed to unpublish results');
        console.error('Error unpublishing results:', error);
      }
    }
  };

  const handleDownloadPDF = async () => {
    const result = await downloadResultsPDF();
    if (result.success) {
      showToast('success', 'PDF downloaded successfully!');
    } else {
      showToast('error', result.message || 'Failed to download PDF');
    }
  };

  const showToast = (type: ToastType, message: string) => {
    setToast({ show: true, type, message });
    setTimeout(() => {
      setToast({ show: false, type: 'info', message: '' });
    }, 5000);
  };

  const toggleRowExpansion = (index: number) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(index)) {
      newExpandedRows.delete(index);
    } else {
      newExpandedRows.add(index);
    }
    setExpandedRows(newExpandedRows);
  };

  const filteredAndSortedResults = results
    .filter(result => 
      result.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.mobile?.includes(searchTerm) ||
      result.secretId?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
      }
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }
      return 0;
    });

  const getCompetitionStatusColor = () => {
    if (settings.isCompetitionActive) return '#2e7d32';
    if (settings.isRegistrationActive) return '#e65100';
    return '#c62828';
  };

  const getCompetitionStatusText = () => {
    if (settings.isCompetitionActive) return 'Active';
    if (settings.isRegistrationActive) return 'Registration Open';
    return 'Inactive';
  };

  return (
    <div className="comp-mgr-page">
      {/* Sticky Header */}
      <div className="comp-mgr-fixed-header">
        {/* Header removed as requested */}
      </div>

      {/* Scrollable Content */}
      <div className="comp-mgr-scrollable-content">
        {/* Stats Bar */}
        <div className="form-section">
          <div className="comp-stats-bar">
            <div className="comp-stat-item">
              <span className="comp-stat-label">Status:</span>
              <span className="comp-stat-value" style={{ color: getCompetitionStatusColor() }}>
                {getCompetitionStatusText()}
              </span>
            </div>
            <div className="comp-stat-item">
              <span className="comp-stat-label">Registrations:</span>
              <span className="comp-stat-value">{competitionStatus?.totalRegistrations || 0}/{competitionStatus?.maxSlots || 100}</span>
            </div>
            <div className="comp-stat-item">
              <span className="comp-stat-label">Participants:</span>
              <span className="comp-stat-value">{competitionStatus?.totalParticipants || 0}</span>
            </div>
            <div className="comp-stat-item">
              <span className="comp-stat-label">Results:</span>
              <span className={`comp-stat-value ${settings.resultsPublished ? 'published' : 'not-published'}`}>
                {settings.resultsPublished ? 'Published' : 'Not Published'}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="form-section" style={{ marginBottom: '12px' }}>
          <div className="comp-tabs">
            <button
              className={`comp-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <FontAwesomeIcon icon={faCog} />
              Settings
            </button>
            <button
              className={`comp-tab-btn ${activeTab === 'registrations' ? 'active' : ''}`}
              onClick={() => setActiveTab('registrations')}
            >
              <FontAwesomeIcon icon={faUsers} />
              Registrations ({registrations.length})
            </button>
            <button
              className={`comp-tab-btn ${activeTab === 'results' ? 'active' : ''}`}
              onClick={() => setActiveTab('results')}
            >
              <FontAwesomeIcon icon={faTrophy} />
              Results ({results.length})
            </button>
          </div>
        </div>
        {activeTab === 'settings' && (
          <div className="settings-tab">
            {/* Guidelines */}
            <div className="info-section">
              <h4><FontAwesomeIcon icon={faInfoCircle} /> Competition Guidelines</h4>
              <ul>
                <li>Enable registration to allow users to sign up for the competition</li>
                <li>Activate competition only when ready for users to take the test</li>
                <li>Minimum slots must be met before the competition can start</li>
                <li>Set the passage text that users will type during the competition</li>
                <li>Use "Force Activate" only for testing purposes</li>
              </ul>
            </div>

            {/* Activation Section */}
            <div className="comp-section-card">
              <div className="comp-section-header">
                <h3><FontAwesomeIcon icon={faToggleOn} /> Competition Activation</h3>
              </div>
              <div className="comp-setting-row">
                <div className="comp-setting-label">
                  <FontAwesomeIcon icon={settings.isRegistrationActive ? faToggleOn : faToggleOff} className={settings.isRegistrationActive ? 'toggle-active' : 'toggle-inactive'} />
                  <div>
                    <span className="comp-setting-name">Registration Active</span>
                    <small>Allow users to register for the competition</small>
                  </div>
                </div>
                <label className="comp-switch">
                  <input
                    type="checkbox"
                    checked={settings.isRegistrationActive}
                    onChange={(e) => handleToggleAutoSave('isRegistrationActive', e.target.checked)}
                  />
                  <span className="comp-slider"></span>
                </label>
              </div>
              <div className="comp-setting-row">
                <div className="comp-setting-label">
                  <FontAwesomeIcon icon={settings.isCompetitionActive ? faToggleOn : faToggleOff} className={settings.isCompetitionActive ? 'toggle-active' : 'toggle-inactive'} />
                  <div>
                    <span className="comp-setting-name">Competition Active</span>
                    <small>Allow registered users to take the test</small>
                  </div>
                </div>
                <label className="comp-switch">
                  <input
                    type="checkbox"
                    checked={settings.isCompetitionActive}
                    onChange={(e) => handleToggleAutoSave('isCompetitionActive', e.target.checked)}
                  />
                  <span className="comp-slider"></span>
                </label>
              </div>
              <div className="comp-setting-row">
                <div className="comp-setting-label">
                  <FontAwesomeIcon icon={faExclamationTriangle} className="toggle-warning" />
                  <div>
                    <span className="comp-setting-name">Force Activate (Testing)</span>
                    <small>Bypass minimum slots requirement for testing</small>
                  </div>
                </div>
                <label className="comp-switch">
                  <input
                    type="checkbox"
                    checked={settings.forceActivate}
                    onChange={(e) => handleToggleAutoSave('forceActivate', e.target.checked)}
                  />
                  <span className="comp-slider"></span>
                </label>
              </div>
            </div>

            {/* Entry Fee & Slots */}
            <div className="comp-section-card">
              <div className="comp-section-header">
                <h3><FontAwesomeIcon icon={faMoneyBillWave} /> Entry Fee & Slots</h3>
              </div>
              <div className="comp-input-grid">
                <div className="form-group">
                  <label><FontAwesomeIcon icon={faCreditCard} /> Entry Fee (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={rawInputs.entryFee}
                    onChange={(e) => handleNumericInput('entryFee', e.target.value)}
                    onBlur={() => handleNumericBlur('entryFee', 'entryFee', 0)}
                  />
                </div>
                <div className="form-group">
                  <label><FontAwesomeIcon icon={faUsers} /> Min Slots (Required)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={rawInputs.minSlots}
                    onChange={(e) => handleNumericInput('minSlots', e.target.value)}
                    onBlur={() => handleNumericBlur('minSlots', 'minSlots', 1)}
                  />
                </div>
                <div className="form-group">
                  <label><FontAwesomeIcon icon={faUsers} /> Max Slots</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={rawInputs.maxSlots}
                    onChange={(e) => handleNumericInput('maxSlots', e.target.value)}
                    onBlur={() => handleNumericBlur('maxSlots', 'maxSlots', 1)}
                  />
                </div>
              </div>
            </div>

            {/* Prize Money */}
            <div className="comp-section-card">
              <div className="comp-section-header">
                <h3><FontAwesomeIcon icon={faTrophy} /> Prize Money</h3>
              </div>
              <div className="comp-input-grid comp-prize-grid">
                <div className="form-group">
                  <label>1st Prize (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={rawInputs.prizeFirst}
                    onChange={(e) => handleNumericInput('prizeFirst', e.target.value)}
                    onBlur={() => handleNumericBlur('prizeFirst', 'prize.first', 0)}
                  />
                </div>
                <div className="form-group">
                  <label>2nd Prize (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={rawInputs.prizeSecond}
                    onChange={(e) => handleNumericInput('prizeSecond', e.target.value)}
                    onBlur={() => handleNumericBlur('prizeSecond', 'prize.second', 0)}
                  />
                </div>
                <div className="form-group">
                  <label>3rd Prize (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={rawInputs.prizeThird}
                    onChange={(e) => handleNumericInput('prizeThird', e.target.value)}
                    onBlur={() => handleNumericBlur('prizeThird', 'prize.third', 0)}
                  />
                </div>
              </div>
            </div>

            {/* Competition Passage */}
            <div className="comp-section-card">
              <div className="comp-section-header">
                <h3><FontAwesomeIcon icon={faFileAlt} /> Competition Passage</h3>
              </div>
              <div className="form-group">
                <label><FontAwesomeIcon icon={faFileAlt} /> Typing Test Passage</label>
                <textarea
                  value={settings.passage}
                  onChange={(e) => handleSettingChange('passage', e.target.value)}
                  placeholder="Paste or type your competition passage here..."
                  rows={10}
                  className="comp-passage-textarea"
                />
              </div>
              {settings.passage && (
                <div className="comp-passage-preview">
                  <h4><FontAwesomeIcon icon={faEye} /> Passage Preview</h4>
                  <div className="comp-preview-content">
                    <p>{settings.passage}</p>
                    <div className="comp-preview-stats">
                      <span>Characters: {settings.passage.length}</span>
                      <span>Words: {settings.passage.trim().split(/\s+/).length}</span>
                      <span>Estimated Time: {Math.ceil(settings.passage.length / 5 / 30)} min</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Save Button */}
            <div className="button-group">
              <button
                className="submit-btn"
                onClick={handleSaveSettings}
                disabled={submitting || isLoading}
              >
                <FontAwesomeIcon icon={submitting || isLoading ? faSpinner : faSave} spin={submitting || isLoading} />
                {submitting || isLoading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'registrations' && (
          <div className="registrations-tab">
            <div className="comp-tab-header">
              <h3><FontAwesomeIcon icon={faUsers} /> Competition Registrations</h3>
              <div className="comp-tab-actions">
                <button className="action-btn refresh-action-btn" onClick={handleLoadRegistrations}>
                  <FontAwesomeIcon icon={faRefresh} />
                  Refresh
                </button>
                {registrations.length > 0 && (
                  <button className="action-btn delete-action-btn" onClick={handleDeleteRegistrations}>
                    <FontAwesomeIcon icon={faTrash} />
                    Delete All
                  </button>
                )}
              </div>
            </div>
            
            <div className="comp-table-container">
              {registrations.length > 0 ? (
                <table className="comp-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Mobile</th>
                      <th>Secret ID</th>
                      <th>Payment Status</th>
                      <th>Has Attempted</th>
                      <th>Registered At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((reg, index) => (
                      <tr key={index}>
                        <td>{reg.name}</td>
                        <td>{reg.mobile}</td>
                        <td>{reg.secretId}</td>
                        <td>
                          <span className={`comp-status-pill ${reg.paymentStatus}`}>
                            {reg.paymentStatus}
                          </span>
                        </td>
                        <td>
                          <span className={`comp-status-pill ${reg.hasAttempted ? 'attempted' : 'not-attempted'}`}>
                            {reg.hasAttempted ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td>{new Date(reg.registeredAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="no-items-text">
                  <FontAwesomeIcon icon={faList} style={{ fontSize: '2rem', marginBottom: '8px', opacity: 0.5 }} />
                  <p>No registrations found. Click refresh to load data.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="results-tab">
            <div className="comp-tab-header">
              <h3><FontAwesomeIcon icon={faTrophy} /> Competition Results</h3>
              <div className="comp-tab-actions">
                <button className="action-btn refresh-action-btn" onClick={handleLoadResults}>
                  <FontAwesomeIcon icon={faRefresh} />
                  Refresh
                </button>
                {results.length > 0 && (
                  <>
                    <button
                      className="action-btn publish-action-btn"
                      onClick={handlePublishResults}
                      disabled={settings.resultsPublished}
                    >
                      <FontAwesomeIcon icon={faShare} />
                      {settings.resultsPublished ? 'Published' : 'Publish'}
                    </button>
                    {settings.resultsPublished && (
                      <button className="action-btn unpublish-action-btn" onClick={handleUnpublishResults}>
                        Unpublish
                      </button>
                    )}
                    <button className="action-btn download-action-btn" onClick={handleDownloadPDF}>
                      <FontAwesomeIcon icon={faFilePdf} />
                      Download&nbsp;PDF
                    </button>
                    <button className="action-btn delete-action-btn" onClick={handleDeleteResults}>
                      <FontAwesomeIcon icon={faTrash} />
                      Delete All
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Results Summary */}
            {results.length > 0 && (
              <div className="comp-summary-card">
                <h4><FontAwesomeIcon icon={faChartBar} /> Performance Summary</h4>
                <div className="comp-summary-grid">
                  <div className="comp-summary-item">
                    <span className="comp-summary-label">Total Participants:</span>
                    <span className="comp-summary-value">{results.length}</span>
                  </div>
                  <div className="comp-summary-item">
                    <span className="comp-summary-label">Average Speed:</span>
                    <span className="comp-summary-value">
                      {(results.reduce((sum, r) => sum + (r.netSpeed || r.speed || 0), 0) / results.length).toFixed(1)} WPM
                    </span>
                  </div>
                  <div className="comp-summary-item">
                    <span className="comp-summary-label">Average Accuracy:</span>
                    <span className="comp-summary-value">
                      {(results.reduce((sum, r) => sum + (r.accuracy || 0), 0) / results.length).toFixed(1)}%
                    </span>
                  </div>
                  <div className="comp-summary-item">
                    <span className="comp-summary-label">Average Final Score:</span>
                    <span className="comp-summary-value">
                      {(results.reduce((sum, r) => sum + (r.finalScore || 0), 0) / results.length).toFixed(1)}
                    </span>
                  </div>
                  <div className="comp-summary-item">
                    <span className="comp-summary-label">Top Speed:</span>
                    <span className="comp-summary-value">
                      {Math.max(...results.map(r => r.netSpeed || r.speed || 0))} WPM
                    </span>
                  </div>
                  <div className="comp-summary-item">
                    <span className="comp-summary-label">Best Accuracy:</span>
                    <span className="comp-summary-value">
                      {Math.max(...results.map(r => r.accuracy || 0))}%
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Search and Sort Controls */}
            {results.length > 0 && (
              <div className="comp-controls-bar">
                <div className="comp-search-group">
                  <FontAwesomeIcon icon={faSearch} className="comp-search-icon" />
                  <input
                    type="text"
                    placeholder="Search by name, mobile, or secret ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="comp-search-input"
                  />
                  <span className="comp-search-count">
                    {filteredAndSortedResults.length} of {results.length}
                  </span>
                </div>
                <div className="comp-sort-group">
                  <label>Sort by:</label>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="comp-sort-select">
                    <option value="rank">Rank</option>
                    <option value="name">Name</option>
                    <option value="netSpeed">Net Speed</option>
                    <option value="accuracy">Accuracy</option>
                    <option value="finalScore">Final Score</option>
                    <option value="timeTaken">Time Taken</option>
                    <option value="submittedAt">Submitted At</option>
                  </select>
                  <button
                    className="comp-sort-order-btn"
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
                  >
                    <FontAwesomeIcon icon={sortOrder === 'asc' ? faSortUp : faSortDown} />
                  </button>
                </div>
              </div>
            )}
            
            {/* Results Table */}
            <div className="comp-table-container comp-results-table-container">
              {results.length > 0 ? (
                <table className="comp-table comp-results-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Name</th>
                      <th>Gross WPM</th>
                      <th>Net WPM</th>
                      <th>Accuracy</th>
                      <th>Word Acc.</th>
                      <th>Mistakes</th>
                      <th>Backspaces</th>
                      <th>Total Words</th>
                      <th>Correct</th>
                      <th>Time (min)</th>
                      <th>Speed Score</th>
                      <th>Acc. Score</th>
                      <th>Eff. Score</th>
                      <th>Final Score</th>
                      <th>Prize</th>
                      <th>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedResults.map((result, index) => (
                      <tr
                        key={index}
                        className={result.rank <= 3 ? 'top-three' : ''}
                      >
                        <td>
                          <span className={`comp-rank-badge rank-${result.rank}`}>
                            {result.rank}
                          </span>
                        </td>
                        <td className="comp-name-td" title={Array.isArray(result.flags) && result.flags.length > 0 ? `Review: ${result.flags.join(', ')}` : undefined}>
                          {Array.isArray(result.flags) && result.flags.length > 0 ? `${result.name} (review)` : result.name}
                        </td>
                        <td>{result.grossSpeed?.toFixed(1) || result.speed}</td>
                        <td><strong>{result.netSpeed?.toFixed(1) || result.speed}</strong></td>
                        <td>{result.accuracy?.toFixed(1)}%</td>
                        <td>{result.wordAccuracy?.toFixed(1)}%</td>
                        <td>{result.mistakes || 0}</td>
                        <td>{result.backspaces || 0}</td>
                        <td>{result.totalWords || 0}</td>
                        <td>{result.correctWords || 0}</td>
                        <td>{(result.timeTaken / 60).toFixed(1)}</td>
                        <td>{result.speedScore?.toFixed(1) || '—'}</td>
                        <td>{result.accuracyScore?.toFixed(1) || '—'}</td>
                        <td>{result.efficiencyScore?.toFixed(1) || '—'}</td>
                        <td>
                          <span className="comp-score-pill">{result.finalScore?.toFixed(1) || 'N/A'}</span>
                        </td>
                        <td>{result.prize > 0 ? `₹${result.prize}` : '—'}</td>
                        <td>{new Date(result.submittedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="no-items-text">
                  <FontAwesomeIcon icon={faTrophy} style={{ fontSize: '2rem', marginBottom: '8px', opacity: 0.5 }} />
                  <p>No results found. Click refresh to load data.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {toast.show && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() => setToast({ show: false, type: 'info', message: '' })}
        />
      )}
    </div>
  );
};

export default CompetitionManager;

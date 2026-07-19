import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLink,
  faCheck,
  faChevronDown,
  faSearch,
  faExclamationTriangle,
  faInbox
} from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import './UnassignedPassages.css';
import './AssignPassage.css';
import { useAdmin } from '../../../contexts/AdminContext';
import { getAccessToken } from '../../../utils/authToken';
import { API_CONFIG } from '../../../config/api';

const TEST_CATEGORIES = [
  { id: 'create-test', name: 'Create Test' },
  { id: 'typing-test', name: 'Typing Test' },
  { id: 'ssc-cgl', name: 'SSC CGL' },
  { id: 'ssc-chsl', name: 'SSC CHSL' },
  { id: 'rrb-ntpc', name: 'RRB NTPC' },
  { id: 'junior-assistant', name: 'Junior Assistant' },
  { id: 'superintendent', name: 'Superintendent' },
  { id: 'junior-court-assistant', name: 'Junior Court Assistant' },
  { id: 'certificate-test', name: 'Certificate Test' },
  { id: 'up-police', name: 'UP Police' },
  { id: 'bihar-police', name: 'Bihar Police' },
  { id: 'aiims-crc', name: 'AIIMS CRC' },
  { id: 'allahabad-high-court', name: 'Allahabad High Court' }
];

const COURSE_CATEGORIES = [
  { id: 'ssc-cgl-course', name: 'SSC CGL Course' },
  { id: 'ssc-chsl-course', name: 'SSC CHSL Course' },
  { id: 'rrb-ntpc-course', name: 'RRB NTPC Course' },
  { id: 'junior-assistant-course', name: 'Junior Assistant Course' },
  { id: 'superintendent-course', name: 'Superintendent Course' },
  { id: 'junior-court-assistant-course', name: 'Junior Court Assistant Course' },
  { id: 'up-police-course', name: 'UP Police Course' },
  { id: 'bihar-police-course', name: 'Bihar Police Course' },
  { id: 'aiims-crc-course', name: 'AIIMS CRC Course' },
  { id: 'allahabad-high-court-course', name: 'Allahabad High Court Course' },
  { id: 'complete-typing-course', name: 'Complete Typing Course' }
];

const UnassignedPassages: React.FC = () => {
  const { passages: allPassages, setPassages } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPassageId, setSelectedPassageId] = useState<string>('');
  const [selectedTestCats, setSelectedTestCats] = useState<string[]>([]);
  const [selectedCourseCats, setSelectedCourseCats] = useState<string[]>([]);
  const [isTestDropOpen, setIsTestDropOpen] = useState(false);
  const [isCourseDropOpen, setIsCourseDropOpen] = useState(false);
  const [testSearch, setTestSearch] = useState('');
  const [courseSearch, setCourseSearch] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; type: ToastType; message: string }>({
    show: false, type: 'info', message: ''
  });

  const unassignedPassages = allPassages.filter(
    (p: any) => !p.testTypes || p.testTypes.length === 0
  );

  const filteredPassages = unassignedPassages.filter((p: any) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const showToast = (type: ToastType, message: string) => setToast({ show: true, type, message });
  const hideToast = () => setToast(prev => ({ ...prev, show: false }));

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setIsTestDropOpen(false);
        setIsCourseDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleTestToggle = (name: string) => {
    setSelectedTestCats(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleCourseToggle = (name: string) => {
    setSelectedCourseCats(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleRemoveCat = (name: string) => {
    setSelectedTestCats(p => p.filter(n => n !== name));
    setSelectedCourseCats(p => p.filter(n => n !== name));
  };

  const handleAssign = async () => {
    if (!selectedPassageId) { showToast('error', 'Please select a passage first.'); return; }
    const allCats = [...selectedTestCats, ...selectedCourseCats];
    if (allCats.length === 0) { showToast('error', 'Please select at least one category.'); return; }
    setIsSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');
      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/assign`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ passageId: selectedPassageId, categories: allCats })
      });
      if (!response.ok) { const err = await response.json(); throw new Error(err.message || 'Failed'); }
      const result = await response.json();
      setPassages((prev: any[]) => prev.map((p: any) =>
        p._id === selectedPassageId ? { ...p, testTypes: result.passage.testTypes } : p
      ));
      showToast('success', `Assigned to ${result.newlyAssigned?.length || allCats.length} category(ies)!`);
      setSelectedPassageId(''); setSelectedTestCats([]); setSelectedCourseCats([]); setTestSearch(''); setCourseSearch('');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to assign');
    } finally { setIsSubmitting(false); }
  };

  const selectedPassage = unassignedPassages.find((p: any) => p._id === selectedPassageId);
  const allSelectedCats = [...selectedTestCats, ...selectedCourseCats];
  const isFormValid = !!(selectedPassageId && allSelectedCats.length > 0);
  const filteredTestCats = TEST_CATEGORIES.filter(c => c.name.toLowerCase().includes(testSearch.toLowerCase()));
  const filteredCourseCats = COURSE_CATEGORIES.filter(c => c.name.toLowerCase().includes(courseSearch.toLowerCase()));

  return (
    <div className="unassigned-passages">
      <div className="unassigned-passages-content">
        <div className="unassigned-header-card">
          <div className="unassigned-header-icon"><FontAwesomeIcon icon={faInbox} /></div>
          <div className="unassigned-header-info">
            <h3>Unassigned Passages</h3>
            <p>{unassignedPassages.length === 0
              ? 'All passages are assigned!'
              : `${unassignedPassages.length} passage${unassignedPassages.length !== 1 ? 's' : ''} not assigned to any test or course`}
            </p>
          </div>
        </div>

        {unassignedPassages.length === 0 ? (
          <div className="unassigned-empty">
            <FontAwesomeIcon icon={faCheck} className="empty-check-icon" />
            <h4>All passages are assigned!</h4>
            <p>Every passage has been assigned to at least one test or course.</p>
          </div>
        ) : (
          <div className="unassigned-body">
            <div className="unassigned-panel">
              <div className="panel-header">
                <h4>Step 1 — Select a Passage</h4>
                <span className="panel-count">{filteredPassages.length} passage{filteredPassages.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="unassigned-search-wrapper">
                <FontAwesomeIcon icon={faSearch} className="search-icon-inner" />
                <input type="text" placeholder="Search by title or content..." value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)} className="unassigned-search-input" />
              </div>
              <div className="unassigned-passage-list">
                {filteredPassages.length === 0 ? (
                  <div className="unassigned-no-results"><FontAwesomeIcon icon={faExclamationTriangle} /> No passages match your search.</div>
                ) : filteredPassages.map((passage: any) => (
                  <div key={passage._id}
                    className={`unassigned-passage-card ${selectedPassageId === passage._id ? 'selected' : ''}`}
                    onClick={() => setSelectedPassageId(selectedPassageId === passage._id ? '' : passage._id)}>
                    <div className="passage-card-check">
                      {selectedPassageId === passage._id && <FontAwesomeIcon icon={faCheck} />}
                    </div>
                    <div className="passage-card-body">
                      <div className="passage-card-title">{passage.title}</div>
                      <div className="passage-card-preview">
                        {passage.content.length > 110 ? passage.content.substring(0, 110) + '...' : passage.content}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="unassigned-panel assign-panel">
              <div className="panel-header">
                <h4>Step 2 — Assign to Categories</h4>
                {selectedPassage && <span className="selected-passage-badge">{(selectedPassage as any).title}</span>}
              </div>
              {!selectedPassageId && (
                <div className="assign-hint"><FontAwesomeIcon icon={faExclamationTriangle} /> Select a passage from the left panel first.</div>
              )}
              <div className="assign-dropdowns">
                <div className="assign-dropdown-col">
                  <label className="assign-label">Test Categories</label>
                  <div className="dropdown-container">
                    <div className={`dropdown-header ${isTestDropOpen ? 'open' : ''}`}
                      onClick={e => { e.stopPropagation(); setIsTestDropOpen(!isTestDropOpen); setIsCourseDropOpen(false); }} style={{ cursor: 'pointer' }}>
                      <div className="dropdown-header-text">{selectedTestCats.length > 0 ? `${selectedTestCats.length} selected` : 'Select tests'}</div>
                      <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                    </div>
                    {isTestDropOpen && (
                      <div className="dropdown-content category-dropdown-content" style={{ display: 'block' }}>
                        <div className="search-wrapper">
                          <input type="text" placeholder="Search tests..." value={testSearch}
                            onChange={e => setTestSearch(e.target.value)} onClick={e => e.stopPropagation()} className="search-input" />
                        </div>
                        <div className="options-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                          {filteredTestCats.map(cat => (
                            <div key={cat.id} className="option-item" onClick={e => { e.stopPropagation(); handleTestToggle(cat.name); }}>
                              <div className={`checkbox ${selectedTestCats.includes(cat.name) ? 'checked' : ''}`}>
                                {selectedTestCats.includes(cat.name) && <FontAwesomeIcon icon={faCheck} />}
                              </div>
                              <span className="option-name">{cat.name}</span>
                            </div>
                          ))}
                          {filteredTestCats.length === 0 && <div className="no-results">No tests found</div>}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="selection-count">{selectedTestCats.length}/{TEST_CATEGORIES.length} selected</div>
                </div>
                <div className="assign-dropdown-col">
                  <label className="assign-label">Course Categories</label>
                  <div className="dropdown-container">
                    <div className={`dropdown-header ${isCourseDropOpen ? 'open' : ''}`}
                      onClick={e => { e.stopPropagation(); setIsCourseDropOpen(!isCourseDropOpen); setIsTestDropOpen(false); }} style={{ cursor: 'pointer' }}>
                      <div className="dropdown-header-text">{selectedCourseCats.length > 0 ? `${selectedCourseCats.length} selected` : 'Select courses'}</div>
                      <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                    </div>
                    {isCourseDropOpen && (
                      <div className="dropdown-content category-dropdown-content" style={{ display: 'block' }}>
                        <div className="search-wrapper">
                          <input type="text" placeholder="Search courses..." value={courseSearch}
                            onChange={e => setCourseSearch(e.target.value)} onClick={e => e.stopPropagation()} className="search-input" />
                        </div>
                        <div className="options-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                          {filteredCourseCats.map(cat => (
                            <div key={cat.id} className="option-item" onClick={e => { e.stopPropagation(); handleCourseToggle(cat.name); }}>
                              <div className={`checkbox ${selectedCourseCats.includes(cat.name) ? 'checked' : ''}`}>
                                {selectedCourseCats.includes(cat.name) && <FontAwesomeIcon icon={faCheck} />}
                              </div>
                              <span className="option-name">{cat.name}</span>
                            </div>
                          ))}
                          {filteredCourseCats.length === 0 && <div className="no-results">No courses found</div>}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="selection-count">{selectedCourseCats.length}/{COURSE_CATEGORIES.length} selected</div>
                </div>
              </div>
              {allSelectedCats.length > 0 && (
                <div className="selected-pills">
                  {allSelectedCats.map(name => (
                    <span key={name} className="selected-pill">
                      {name}
                      <button type="button" onClick={() => handleRemoveCat(name)} className="pill-remove-btn">x</button>
                    </span>
                  ))}
                </div>
              )}
              <div className="assign-submit">
                <button onClick={handleAssign} disabled={isSubmitting || !isFormValid}
                  className={`assign-action-btn ${!isFormValid ? 'disabled' : ''}`}>
                  {isSubmitting ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <LoadingSpinner size="small" type="dots" text="" />
                      Assigning...
                    </div>
                  ) : (<><FontAwesomeIcon icon={faLink} /> Assign Passage</>)}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Toast type={toast.type} message={toast.message} show={toast.show} onClose={hideToast} duration={4000} />
    </div>
  );
};

export default UnassignedPassages;

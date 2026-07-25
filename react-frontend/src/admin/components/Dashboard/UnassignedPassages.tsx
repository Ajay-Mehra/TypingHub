import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLink,
  faEdit,
  faCheck,
  faChevronDown,
  faSearch,
  faExclamationTriangle,
  faInbox,
  faTrash
} from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import './UnassignedPassages.css';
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
  { id: 'allahabad-high-court', name: 'Allahabad High Court' },
  { id: 'kvs-nvs', name: 'KVS / NVS (LDC / JSA)' },
  { id: 'delhi-police-hcm', name: 'Delhi Police HCM' },
  { id: 'epfo-ssa', name: 'EPFO SSA' },
  { id: 'rsmssb-ldc', name: 'RSSB / RSMSSB LDC (Rajasthan)' },
  { id: 'upsssc-ja', name: 'UPSSSC Junior Assistant (UP)' },
  { id: 'mp-cpct', name: 'MP PEB / CPCT (MP)' },
  { id: 'psssb-clerk', name: 'Punjab SSSC / PSSSB Clerk' },
  { id: 'district-court', name: 'District Court Legal Typing' },
  { id: 'supreme-court-jca', name: 'Supreme Court JCA' },
  { id: 'delhi-high-court', name: 'Delhi High Court (DHC)' },
  { id: 'patna-high-court', name: 'Patna High Court' },
  { id: 'rajasthan-high-court', name: 'Rajasthan High Court (RHC)' },
  { id: 'punjab-haryana-high-court', name: 'Punjab & Haryana High Court (PHHC)' },
  { id: 'mp-high-court', name: 'MP High Court (MPH)' },
  { id: 'bombay-high-court', name: 'Bombay High Court (BHC)' }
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
  { id: 'complete-typing-course', name: 'Complete Typing Course' },
  { id: 'delhi-police-hcm-course', name: 'Delhi Police HCM Course' },
  { id: 'epfo-ssa-course', name: 'EPFO SSA Course' },
  { id: 'kvs-nvs-course', name: 'KVS / NVS Course' },
  { id: 'mp-cpct-course', name: 'MP CPCT Course' }
];

interface UnassignedPassagesProps {
  onEdit?: (passageId: string) => void;
}

const UnassignedPassages: React.FC<UnassignedPassagesProps> = ({ onEdit }) => {
  const { passages: allPassages, setPassages } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPassageId, setSelectedPassageId] = useState<string>('');
  const [selectedTestCats, setSelectedTestCats] = useState<string[]>([]);
  const [selectedCourseCats, setSelectedCourseCats] = useState<string[]>([]);
  const [isTestDropOpen, setIsTestDropOpen] = useState(false);
  const [isCourseDropOpen, setIsCourseDropOpen] = useState(false);
  const [testSearch, setTestSearch] = useState('');
  const [courseSearch, setCourseSearch] = useState('');
  const [selectedUnassignedIds, setSelectedUnassignedIds] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ show: boolean; type: ToastType; message: string }>({
    show: false, type: 'info', message: ''
  });

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setIsCourseDropOpen(false);
        setIsTestDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unassignedPassages = allPassages.filter(
    (p: any) => !p.testTypes || p.testTypes.length === 0
  );

  const filteredPassages = unassignedPassages.filter((p: any) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const allFilteredUnassignedSelected = filteredPassages.length > 0 && filteredPassages.every((p: any) => selectedUnassignedIds.includes(p._id));

  const handleSelectAllUnassigned = () => {
    if (allFilteredUnassignedSelected) {
      setSelectedUnassignedIds(prev => prev.filter(id => !filteredPassages.some((p: any) => p._id === id)));
    } else {
      const set = new Set([...selectedUnassignedIds, ...filteredPassages.map((p: any) => p._id)]);
      setSelectedUnassignedIds(Array.from(set));
    }
  };

  const showToast = (type: ToastType, message: string) => setToast({ show: true, type, message });
  const hideToast = () => setToast(prev => ({ ...prev, show: false }));

  const handleTestToggle = (catName: string) => {
    setSelectedTestCats(prev =>
      prev.includes(catName) ? prev.filter(c => c !== catName) : [...prev, catName]
    );
  };

  const handleCourseToggle = (catName: string) => {
    setSelectedCourseCats(prev =>
      prev.includes(catName) ? prev.filter(c => c !== catName) : [...prev, catName]
    );
  };

  const handleRemoveCat = (catName: string) => {
    setSelectedTestCats(prev => prev.filter(c => c !== catName));
    setSelectedCourseCats(prev => prev.filter(c => c !== catName));
  };

  const handleAssign = async () => {
    if (!selectedPassageId) {
      showToast('error', 'Please select a passage first.');
      return;
    }
    const allCats = [...selectedTestCats, ...selectedCourseCats];
    if (allCats.length === 0) {
      showToast('error', 'Please select at least one test or course category.');
      return;
    }
    setIsSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/assign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          passageId: selectedPassageId,
          categories: allCats
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || 'Failed to assign passage');
      }

      const updatedPassage = await response.json();
      setPassages(prev => prev.map((p: any) => p._id === selectedPassageId ? (updatedPassage.passage || updatedPassage) : p));
      showToast('success', 'Passage successfully assigned to categories!');
      setSelectedPassageId('');
      setSelectedTestCats([]);
      setSelectedCourseCats([]);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to assign passage');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkDeleteUnassigned = async () => {
    if (selectedUnassignedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedUnassignedIds.length} unassigned passage(s)?`)) return;

    setIsBulkDeleting(true);
    try {
      const token = getAccessToken();
      let successCount = 0;
      for (const id of selectedUnassignedIds) {
        const res = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PASSAGES.BY_ID(id)}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) successCount++;
      }
      setPassages(prev => prev.filter((p: any) => !selectedUnassignedIds.includes(p._id)));
      showToast('success', `Deleted ${successCount} unassigned passage(s).`);
      setSelectedUnassignedIds([]);
    } catch (err) {
      showToast('error', 'Failed to delete passages.');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const selectedPassage = unassignedPassages.find((p: any) => p._id === selectedPassageId);
  const allSelectedCats = [...selectedTestCats, ...selectedCourseCats];
  const isFormValid = !!(selectedPassageId && allSelectedCats.length > 0);
  const filteredTestCats = TEST_CATEGORIES.filter(c => c.name.toLowerCase().includes(testSearch.toLowerCase()));
  const filteredCourseCats = COURSE_CATEGORIES.filter(c => c.name.toLowerCase().includes(courseSearch.toLowerCase()));

  return (
    <div className="unassigned-passages">
      {/* Unified Fixed Header Card */}
      <div className="unassigned-fixed-header">
        <div className="unassigned-header-row">
          <div className="unassigned-header-left">
            <div className="section-title-icon">
              <FontAwesomeIcon icon={faInbox} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0f172a' }}>
                Unassigned Passages ({unassignedPassages.length})
              </h2>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                {unassignedPassages.length === 0
                  ? 'All passages are assigned to tests or courses!'
                  : 'Select a passage below and assign it to test or course categories'}
              </p>
            </div>
          </div>

          <div className="unassigned-header-right" style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', flexWrap: 'nowrap' }}>
            {/* Course Category Dropdown */}
            <div className="header-category-dropdown">
              <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                Select Mock Course
              </label>
              <div className="dropdown-container">
                <div 
                  className={`dropdown-header ${isCourseDropOpen ? 'open' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsCourseDropOpen(!isCourseDropOpen);
                    setIsTestDropOpen(false);
                  }}
                  style={{ cursor: 'pointer', height: '32px', padding: '0 10px', fontSize: '12px', fontWeight: 400 }}
                >
                  <div className="dropdown-header-text" style={{ fontWeight: 400 }}>
                    {selectedCourseCats.length > 0 ? `${selectedCourseCats.length} courses selected` : 'Select courses'}
                  </div>
                  <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                </div>
                
                {isCourseDropOpen && (
                  <div className="dropdown-content category-dropdown-content" style={{ display: 'block', zIndex: 100 }}>
                    <div className="search-wrapper">
                      <input
                        type="text"
                        placeholder="Search courses..."
                        value={courseSearch}
                        onChange={(e) => setCourseSearch(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className="search-input"
                      />
                    </div>
                    <div className="options-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {filteredCourseCats.map(cat => (
                        <div key={cat.id} className="option-item" onClick={e => { e.stopPropagation(); handleCourseToggle(cat.name); }}>
                          <div className={`checkbox ${selectedCourseCats.includes(cat.name) ? 'checked' : ''}`}>
                            {selectedCourseCats.includes(cat.name) && <FontAwesomeIcon icon={faCheck} />}
                          </div>
                          <span className="option-name" style={{ fontWeight: 400 }}>{cat.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Test Category Dropdown */}
            <div className="header-category-dropdown">
              <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                Select Test Categories
              </label>
              <div className="dropdown-container">
                <div 
                  className={`dropdown-header ${isTestDropOpen ? 'open' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTestDropOpen(!isTestDropOpen);
                    setIsCourseDropOpen(false);
                  }}
                  style={{ cursor: 'pointer', height: '32px', padding: '0 10px', fontSize: '12px', fontWeight: 400 }}
                >
                  <div className="dropdown-header-text" style={{ fontWeight: 400 }}>
                    {selectedTestCats.length > 0 ? `${selectedTestCats.length} tests selected` : 'Select tests'}
                  </div>
                  <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                </div>
                
                {isTestDropOpen && (
                  <div className="dropdown-content category-dropdown-content" style={{ display: 'block', zIndex: 100 }}>
                    <div className="search-wrapper">
                      <input
                        type="text"
                        placeholder="Search tests..."
                        value={testSearch}
                        onChange={(e) => setTestSearch(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className="search-input"
                      />
                    </div>
                    <div className="options-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {filteredTestCats.map(cat => (
                        <div key={cat.id} className="option-item" onClick={e => { e.stopPropagation(); handleTestToggle(cat.name); }}>
                          <div className={`checkbox ${selectedTestCats.includes(cat.name) ? 'checked' : ''}`}>
                            {selectedTestCats.includes(cat.name) && <FontAwesomeIcon icon={faCheck} />}
                          </div>
                          <span className="option-name" style={{ fontWeight: 400 }}>{cat.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Assign Passage Button */}
            <div className="header-control-item">
              <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>
                Action
              </label>
              <button
                onClick={handleAssign}
                disabled={isSubmitting || !isFormValid}
                className="assign-action-btn"
                style={{
                  height: '32px',
                  fontSize: '12px',
                  fontWeight: 500,
                  padding: '0 14px',
                  borderRadius: '6px',
                  background: isFormValid ? '#1e3a8a' : '#f1f5f9',
                  color: isFormValid ? '#ffffff' : '#94a3b8',
                  border: isFormValid ? '1px solid #1e3a8a' : '1px solid #cbd5e1',
                  cursor: isFormValid ? 'pointer' : 'not-allowed',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: "'Roboto Serif', serif"
                }}
              >
                {isSubmitting ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <LoadingSpinner size="small" type="dots" text="" />
                    Assigning...
                  </div>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faLink} />
                    Assign Passage
                  </>
                )}
              </button>
            </div>

            {/* Delete Selected Button */}
            <div className="header-control-item">
              <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>
                Action
              </label>
              <button
                onClick={handleBulkDeleteUnassigned}
                disabled={selectedUnassignedIds.length === 0 || isBulkDeleting}
                className="delete-btn-header"
                style={{
                  height: '32px',
                  fontSize: '12px',
                  background: selectedUnassignedIds.length > 0 ? '#ef4444' : '#f1f5f9',
                  color: selectedUnassignedIds.length > 0 ? '#ffffff' : '#94a3b8',
                  border: selectedUnassignedIds.length > 0 ? '1px solid #ef4444' : '1px solid #cbd5e1',
                  borderRadius: '6px',
                  padding: '0 12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 400,
                  cursor: selectedUnassignedIds.length > 0 ? 'pointer' : 'not-allowed'
                }}
                title="Delete Selected Passages"
              >
                <FontAwesomeIcon icon={faTrash} />
                {isBulkDeleting ? 'Deleting...' : `Delete Selected ${selectedUnassignedIds.length > 0 ? `(${selectedUnassignedIds.length})` : ''}`}
              </button>
            </div>
          </div>
        </div>

        {/* Selected Category Pills Display */}
        {allSelectedCats.length > 0 && (
          <div className="selected-categories-pills" style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {allSelectedCats.map(catName => (
              <span 
                key={catName} 
                className="category-pill" 
                style={{
                  background: '#eff6ff',
                  color: '#1e3a8a',
                  border: '1px solid #bfdbfe',
                  padding: '3px 10px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 500
                }}
              >
                {catName}
                <button 
                  type="button"
                  onClick={() => handleRemoveCat(catName)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#dc2626',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    padding: 0,
                    fontSize: '11px',
                    lineHeight: 1
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Unified Scrollable Body Card */}
      <div className="unassigned-scrollable-content">
        {unassignedPassages.length === 0 ? (
          <div className="unassigned-empty" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <FontAwesomeIcon icon={faCheck} className="empty-check-icon" style={{ fontSize: '40px', color: '#16a34a', marginBottom: '12px' }} />
            <h4 style={{ fontSize: '18px', fontWeight: 600, color: '#0f172a', margin: '0 0 4px 0' }}>All passages are assigned!</h4>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Every passage has been assigned to at least one test or course.</p>
          </div>
        ) : (
          <div>
            {/* Search Bar */}
            <div className="unassigned-search-wrapper" style={{ marginBottom: '16px', position: 'relative' }}>
              <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '14px' }} />
              <input
                type="text"
                placeholder="Search passages by title or content..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '13px',
                  fontFamily: "'Roboto Serif', serif",
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Passage Selection List */}
            <div className="unassigned-passage-table-wrapper" style={{ border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', background: '#ffffff', tableLayout: 'fixed' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                    <th style={{ textAlign: 'left', padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
                        <button
                          type="button"
                          onClick={handleSelectAllUnassigned}
                          style={{
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 500,
                            color: '#1e3a8a',
                            background: '#eff6ff',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            border: '1px solid #bfdbfe'
                          }}
                        >
                          {allFilteredUnassignedSelected ? 'Deselect All' : 'Select All'}
                        </button>
                        <span style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>Unassigned Passages ({filteredPassages.length})</span>
                      </div>
                    </th>
                    <th style={{ width: '90px', textAlign: 'center', padding: '12px 16px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPassages.length === 0 ? (
                    <tr>
                      <td colSpan={2} style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                        <FontAwesomeIcon icon={faExclamationTriangle} style={{ marginRight: '8px', color: '#f59e0b' }} />
                        No unassigned passages match your search.
                      </td>
                    </tr>
                  ) : (
                    filteredPassages.map((passage: any) => {
                      const isSelectedForAssign = selectedPassageId === passage._id;
                      const isCheckedForBulk = selectedUnassignedIds.includes(passage._id);

                      return (
                        <tr
                          key={passage._id}
                          style={{
                            background: isSelectedForAssign ? '#eff6ff' : isCheckedForBulk ? '#f8fafc' : undefined,
                            borderBottom: '1px solid #e2e8f0',
                            cursor: 'pointer'
                          }}
                          onClick={() => setSelectedPassageId(isSelectedForAssign ? '' : passage._id)}
                        >
                          <td style={{ textAlign: 'left', padding: '10px 16px', overflow: 'hidden' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '22px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                              <input
                                type="checkbox"
                                checked={isCheckedForBulk || isSelectedForAssign}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  if (selectedUnassignedIds.includes(passage._id)) {
                                    setSelectedUnassignedIds(prev => prev.filter(id => id !== passage._id));
                                  } else {
                                    setSelectedUnassignedIds(prev => [...prev, passage._id]);
                                  }
                                }}
                                style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#2563eb', flexShrink: 0 }}
                              />
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                                <span style={{ fontWeight: 600, fontSize: '13.5px', color: '#0f172a', flexShrink: 0 }}>
                                  {passage.title}
                                </span>
                                <span style={{ color: '#94a3b8', fontSize: '13px', flexShrink: 0 }}>—</span>
                                <span style={{ color: '#64748b', fontSize: '12.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                                  {passage.content}
                                </span>
                                {isSelectedForAssign && (
                                  <span style={{ background: '#2563eb', color: '#ffffff', fontSize: '11px', padding: '2px 8px', borderRadius: '12px', fontWeight: 500, flexShrink: 0, marginLeft: '8px' }}>
                                    Selected to Assign
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="passage-actions" style={{ textAlign: 'center', padding: '10px 16px', width: '90px' }}>
                            {onEdit && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEdit(passage._id);
                                }}
                                className="edit-btn"
                                title="Edit Passage"
                                style={{
                                  background: '#eff6ff',
                                  color: '#2563eb',
                                  border: '1px solid #bfdbfe',
                                  padding: '4px 12px',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  fontFamily: "'Roboto Serif', serif"
                                }}
                              >
                                <FontAwesomeIcon icon={faEdit} />
                                Edit
                              </button>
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
        )}
      </div>

      <Toast type={toast.type} message={toast.message} show={toast.show} onClose={hideToast} duration={4000} />
    </div>
  );
};

export default UnassignedPassages;

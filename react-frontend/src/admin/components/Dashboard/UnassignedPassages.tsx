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
  faTrash,
  faTimes,
  faBullseye,
  faGraduationCap,
  faLayerGroup
} from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import './UnassignedPassages.css';
import { useAdmin } from '../../../contexts/AdminContext';
import { getAccessToken } from '../../../utils/authToken';
import { API_CONFIG } from '../../../config/api';

import {
  TEST_CATEGORIES,
  COURSE_CATEGORIES,
  CATEGORY_DISPLAY_NAMES
} from '../../constants/passageCategories';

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

  const unassignedPassages = (allPassages || []).filter(
    (p: any) => !p.testTypes || p.testTypes.length === 0
  );

  const filteredPassages = unassignedPassages.filter((p: any) =>
    (p.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.content || '').toLowerCase().includes(searchTerm.toLowerCase())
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

  const handleTestToggle = (catId: string) => {
    setSelectedTestCats(prev =>
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
  };

  const handleCourseToggle = (catId: string) => {
    setSelectedCourseCats(prev =>
      prev.includes(catId) ? prev.filter(c => c !== catId) : [...prev, catId]
    );
  };

  const handleRemoveCat = (catId: string) => {
    setSelectedTestCats(prev => prev.filter(c => c !== catId));
    setSelectedCourseCats(prev => prev.filter(c => c !== catId));
  };

  const clearAllSelectedCats = () => {
    setSelectedTestCats([]);
    setSelectedCourseCats([]);
  };

  const handleAssign = async () => {
    if (!selectedPassageId) {
      showToast('error', 'Please select an unassigned passage from the table first.');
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
  const filteredTestCats = TEST_CATEGORIES.filter(c => 
    c.name.toLowerCase().includes(testSearch.toLowerCase()) ||
    c.id.toLowerCase().includes(testSearch.toLowerCase()) ||
    c.group.toLowerCase().includes(testSearch.toLowerCase())
  );
  const filteredCourseCats = COURSE_CATEGORIES.filter(c => 
    c.name.toLowerCase().includes(courseSearch.toLowerCase()) ||
    c.id.toLowerCase().includes(courseSearch.toLowerCase())
  );

  return (
    <div className="unassigned-passages">
      {/* 1. Top Routing Console Card */}
      <div className="unassigned-fixed-header">
        <div className="unassigned-header-row">
          <div className="unassigned-header-left">
            <div className="section-title-icon unassigned-icon">
              <FontAwesomeIcon icon={faInbox} />
            </div>
            <div>
              <h2 className="unassigned-header-title">
                Unassigned Passages Queue ({unassignedPassages.length})
              </h2>
              <p className="unassigned-header-subtitle">
                {unassignedPassages.length === 0
                  ? 'All database passages are assigned to exam tests and courses.'
                  : 'Select a passage below, pick target categories, and click Assign.'}
              </p>
            </div>
          </div>

          <div className="unassigned-header-right">
            {/* 1. Exam Test Category Dropdown */}
            <div className="header-control-item dropdown-control-item">
              <label>
                <FontAwesomeIcon icon={faBullseye} className="filter-icon orange-icon" />
                <span>Assign Exam Test</span>
              </label>
              <div className="dropdown-container">
                <button
                  type="button"
                  className={`custom-filter-dropdown-btn ${selectedTestCats.length > 0 ? 'has-active-val' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTestDropOpen(!isTestDropOpen);
                    setIsCourseDropOpen(false);
                  }}
                >
                  <span className="dropdown-btn-label">
                    {selectedTestCats.length > 0 ? `${selectedTestCats.length} tests selected` : 'Select Exam Tests'}
                  </span>
                  <FontAwesomeIcon icon={faChevronDown} className={`dropdown-chevron ${isTestDropOpen ? 'is-open' : ''}`} />
                </button>

                {isTestDropOpen && (
                  <div className="filter-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                    <div className="dropdown-search-header">
                      <FontAwesomeIcon icon={faSearch} className="inner-search-icon" />
                      <input
                        type="text"
                        placeholder="Search tests..."
                        value={testSearch}
                        onChange={(e) => setTestSearch(e.target.value)}
                        autoFocus
                        className="dropdown-search-input"
                      />
                      {testSearch && (
                        <button type="button" className="inner-clear-btn" onClick={() => setTestSearch('')}>
                          <FontAwesomeIcon icon={faTimes} />
                        </button>
                      )}
                    </div>
                    <div className="dropdown-options-scroll">
                      {filteredTestCats.map((cat) => {
                        const isChecked = selectedTestCats.includes(cat.id);
                        return (
                          <div
                            key={cat.id}
                            className={`dropdown-option-row ${isChecked ? 'is-selected' : ''}`}
                            onClick={() => handleTestToggle(cat.id)}
                          >
                            <div className="checkbox-row-wrap">
                              <span className={`custom-check-box ${isChecked ? 'is-checked' : ''}`}>
                                {isChecked && <FontAwesomeIcon icon={faCheck} />}
                              </span>
                              <span className="option-title">{cat.name}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Course Category Dropdown */}
            <div className="header-control-item dropdown-control-item">
              <label>
                <FontAwesomeIcon icon={faGraduationCap} className="filter-icon teal-icon" />
                <span>Assign Course</span>
              </label>
              <div className="dropdown-container">
                <button
                  type="button"
                  className={`custom-filter-dropdown-btn ${selectedCourseCats.length > 0 ? 'has-active-val' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsCourseDropOpen(!isCourseDropOpen);
                    setIsTestDropOpen(false);
                  }}
                >
                  <span className="dropdown-btn-label">
                    {selectedCourseCats.length > 0 ? `${selectedCourseCats.length} courses selected` : 'Select Courses'}
                  </span>
                  <FontAwesomeIcon icon={faChevronDown} className={`dropdown-chevron ${isCourseDropOpen ? 'is-open' : ''}`} />
                </button>

                {isCourseDropOpen && (
                  <div className="filter-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                    <div className="dropdown-search-header">
                      <FontAwesomeIcon icon={faSearch} className="inner-search-icon" />
                      <input
                        type="text"
                        placeholder="Search courses..."
                        value={courseSearch}
                        onChange={(e) => setCourseSearch(e.target.value)}
                        autoFocus
                        className="dropdown-search-input"
                      />
                      {courseSearch && (
                        <button type="button" className="inner-clear-btn" onClick={() => setCourseSearch('')}>
                          <FontAwesomeIcon icon={faTimes} />
                        </button>
                      )}
                    </div>
                    <div className="dropdown-options-scroll">
                      {filteredCourseCats.map((cat) => {
                        const isChecked = selectedCourseCats.includes(cat.id);
                        return (
                          <div
                            key={cat.id}
                            className={`dropdown-option-row ${isChecked ? 'is-selected' : ''}`}
                            onClick={() => handleCourseToggle(cat.id)}
                          >
                            <div className="checkbox-row-wrap">
                              <span className={`custom-check-box ${isChecked ? 'is-checked' : ''}`}>
                                {isChecked && <FontAwesomeIcon icon={faCheck} />}
                              </span>
                              <span className="option-title">{cat.name}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Assign Passage Primary Button */}
            <div className="header-control-item">
              <label style={{ visibility: 'hidden' }}>Action</label>
              <button
                type="button"
                onClick={handleAssign}
                disabled={isSubmitting || !isFormValid}
                className={`unassigned-assign-btn ${isFormValid ? 'is-ready' : ''}`}
                title={!selectedPassageId ? 'Select a passage below first' : allSelectedCats.length === 0 ? 'Select categories to assign' : 'Route passage to selected categories'}
              >
                {isSubmitting ? (
                  <span className="btn-loading">
                    <LoadingSpinner size="small" type="dots" text="" />
                    Assigning...
                  </span>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faLink} />
                    <span>Assign Passage</span>
                  </>
                )}
              </button>
            </div>

            {/* 4. Bulk Delete Button */}
            <div className="header-control-item">
              <label style={{ visibility: 'hidden' }}>Action</label>
              <button
                type="button"
                onClick={handleBulkDeleteUnassigned}
                disabled={selectedUnassignedIds.length === 0 || isBulkDeleting}
                className={`unassigned-delete-btn ${selectedUnassignedIds.length > 0 ? 'is-active' : ''}`}
                title="Delete Selected Unassigned Passages"
              >
                <FontAwesomeIcon icon={faTrash} />
                <span>{isBulkDeleting ? 'Deleting...' : `Delete ${selectedUnassignedIds.length > 0 ? `(${selectedUnassignedIds.length})` : ''}`}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Selected Target Category Pills Strip */}
        {allSelectedCats.length > 0 && (
          <div className="unassigned-selected-tags-strip">
            <span className="tags-strip-label">
              <FontAwesomeIcon icon={faLayerGroup} />
              Target Categories ({allSelectedCats.length}):
            </span>
            <div className="tags-chips-container">
              {allSelectedCats.map((catId) => (
                <span key={catId} className="target-cat-tag-pill">
                  {CATEGORY_DISPLAY_NAMES[catId] || catId}
                  <button
                    type="button"
                    onClick={() => handleRemoveCat(catId)}
                    className="tag-remove-x"
                    title={`Remove ${CATEGORY_DISPLAY_NAMES[catId] || catId}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={clearAllSelectedCats}
                className="clear-all-target-tags-btn"
              >
                Clear All
              </button>
            </div>
          </div>
        )}

        {/* Selected Passage Hint Bar */}
        {selectedPassage && (
          <div className="active-passage-hint-bar">
            <span className="hint-indicator">📌 Selected for Assignment:</span>
            <strong className="hint-title">{selectedPassage.title}</strong>
            <button
              type="button"
              className="deselect-passage-btn"
              onClick={() => setSelectedPassageId('')}
            >
              Deselect
            </button>
          </div>
        )}
      </div>

      {/* 2. Scrollable Body Table Card */}
      <div className="unassigned-scrollable-content">
        {unassignedPassages.length === 0 ? (
          <div className="unassigned-empty-celebration">
            <div className="celebration-icon-box">
              <FontAwesomeIcon icon={faCheck} />
            </div>
            <h4>All database passages are assigned!</h4>
            <p>Great job! Every raw passage in the database has been routed to specific test or course syllabuses.</p>
          </div>
        ) : (
          <div className="unassigned-body-wrap">
            {/* Search Filter Box */}
            <div className="unassigned-table-search-bar">
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
              <input
                type="text"
                placeholder="Filter unassigned queue by title or text..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="unassigned-search-input"
              />
              {searchTerm && (
                <button type="button" className="clear-search-btn" onClick={() => setSearchTerm('')}>
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              )}
            </div>

            {/* Unassigned Passages Table */}
            <div className="unassigned-table-wrapper">
              <table className="unassigned-table">
                <thead>
                  <tr>
                    <th className="select-all-th" style={{ width: '92px' }}>
                      <button
                        type="button"
                        onClick={handleSelectAllUnassigned}
                        className="select-all-pill-btn"
                      >
                        {allFilteredUnassignedSelected ? 'Deselect' : 'Select All'}
                      </button>
                    </th>
                    <th style={{ width: '28%' }}>Passage Title &amp; Language</th>
                    <th>Content Preview</th>
                    <th className="action-th" style={{ width: '92px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPassages.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="no-matches-td">
                        <FontAwesomeIcon icon={faExclamationTriangle} className="warning-icon" />
                        <span>No unassigned passages match your search criteria.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredPassages.map((passage: any) => {
                      const isHindi = passage.language === 'hindi' || /[\u0900-\u097F]/.test(passage.content || '');
                      const wordCount = (passage.content || '').trim().split(/\s+/).filter(Boolean).length;
                      const isSelectedForAssign = selectedPassageId === passage._id;
                      const isCheckedForBulk = selectedUnassignedIds.includes(passage._id);

                      return (
                        <tr
                          key={passage._id}
                          className={`${isSelectedForAssign ? 'row-selected-for-assign' : ''} ${isCheckedForBulk ? 'row-checked-for-bulk' : ''}`}
                          onClick={() => setSelectedPassageId(isSelectedForAssign ? '' : passage._id)}
                        >
                          <td className="checkbox-td" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isCheckedForBulk || isSelectedForAssign}
                              onChange={() => {
                                if (selectedUnassignedIds.includes(passage._id)) {
                                  setSelectedUnassignedIds(prev => prev.filter(id => id !== passage._id));
                                } else {
                                  setSelectedUnassignedIds(prev => [...prev, passage._id]);
                                }
                              }}
                              className="row-checkbox"
                            />
                          </td>
                          <td className="title-td">
                            <div className="passage-title-group">
                              <div className="title-row-flex">
                                <strong className="p-title">{passage.title || 'Untitled Passage'}</strong>
                                {isSelectedForAssign && (
                                  <span className="ready-to-assign-badge">Selected for Assign</span>
                                )}
                              </div>
                              <div className="p-meta-tags">
                                <span className={`p-lang-badge ${isHindi ? 'is-hindi' : 'is-english'}`}>
                                  {isHindi ? 'Hindi' : 'English'}
                                </span>
                                <span className="p-word-count">{wordCount} words</span>
                                <span className="unassigned-status-tag">Unassigned</span>
                              </div>
                            </div>
                          </td>
                          <td className="content-preview-td">
                            <p className="p-content-snippet" title={passage.content}>
                              {passage.content}
                            </p>
                          </td>
                          <td className="passage-actions" onClick={(e) => e.stopPropagation()}>
                            {onEdit && (
                              <button
                                type="button"
                                onClick={() => onEdit(passage._id)}
                                className="unassigned-edit-btn"
                                title="Edit Passage"
                              >
                                <FontAwesomeIcon icon={faEdit} />
                                <span>Edit</span>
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

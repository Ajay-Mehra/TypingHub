import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFileAlt, 
  faChevronDown,
  faExclamationTriangle,
  faInfoCircle,
  faUnlink,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import './AssignedPassagesPage.css';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import { 
  TEST_CATEGORIES, 
  COURSE_CATEGORIES,
  passageMatchesCategory
} from '../../constants/passageCategories';

interface Passage {
  _id: string;
  title: string;
  content: string;
  testTypes: string[];
}

const API_BASE_URL = API_CONFIG.BASE_URL;

const AssignedPassagesPage: React.FC = () => {
  const [selectedTestType, setSelectedTestType] = useState<string | null>(null);
  const [assignedPassages, setAssignedPassages] = useState<Passage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUnassigning, setIsUnassigning] = useState(false);
  const [pendingUnassign, setPendingUnassign] = useState<{ passageId: string; testType: string; title: string; categoryName: string } | null>(null);
  const unassigningRef = useRef(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const unassignTriggerRef = useRef<HTMLElement | null>(null);
  const selectedCategoryName = [...TEST_CATEGORIES, ...COURSE_CATEGORIES]
    .find(category => category.id === selectedTestType)?.name || selectedTestType;
  
  // Dropdown states
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [isTestDropdownOpen, setIsTestDropdownOpen] = useState(false);
  
  // Search states
  const [courseSearch, setCourseSearch] = useState('');
  const [testSearch, setTestSearch] = useState('');

  const fetchPassagesByTestType = async (testType: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${API_BASE_URL}/passages/test/${encodeURIComponent(testType)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch passages');
      }

      const data = await response.json();
      setAssignedPassages(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setAssignedPassages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestTypeClick = (testType: string) => {
    if (unassigningRef.current) return;
    setPendingUnassign(null);
    setSelectedTestType(testType);
    setIsTestDropdownOpen(false);
    setIsCourseDropdownOpen(false);
    fetchPassagesByTestType(testType);
  };

  const handleUnassign = async () => {
    if (unassigningRef.current || !pendingUnassign || pendingUnassign.testType !== selectedTestType) return;
    const { passageId, testType } = pendingUnassign;
    unassigningRef.current = true;
    setIsUnassigning(true);
    setError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const passage = assignedPassages.find(p => p._id === passageId);
      if (!passage) throw new Error('Passage not found');

      // Remove the actual stored aliases for this category only. Display labels
      // are not stored IDs, and a free test must never match its paid course.
      const categories = Array.from(new Set(passage.testTypes.filter(
        category => passageMatchesCategory([category], testType)
      )));
      if (!categories.length) throw new Error('Assignment changed. Reload this category before trying again.');
      
      const response = await fetch(`${API_BASE_URL}/passages/unassign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          passageId,
          categories
        })
      });

      if (!response.ok) {
        throw new Error('Failed to unassign passage');
      }

      setPendingUnassign(null);
      // Refresh the passages list
      await fetchPassagesByTestType(testType);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unassign passage');
    } finally {
      unassigningRef.current = false;
      setIsUnassigning(false);
    }
  };

  useEffect(() => {
    if (pendingUnassign) cancelRef.current?.focus();
    else if (unassignTriggerRef.current?.isConnected) unassignTriggerRef.current.focus();
  }, [pendingUnassign]);

  // Filter categories based on search
  const filteredCourseCategories = COURSE_CATEGORIES.filter(cat => 
    cat.name.toLowerCase().includes(courseSearch.toLowerCase())
  );
  
  const filteredTestCategories = TEST_CATEGORIES.filter(cat => 
    cat.name.toLowerCase().includes(testSearch.toLowerCase())
  );

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setIsCourseDropdownOpen(false);
        setIsTestDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="assigned-passages-page">
      <div className="assigned-passages-fixed-header">
        {/* Header removed as requested */}
      </div>

      {/* Scrollable Content */}
      <div className="assigned-passages-scrollable-content">
        {/* Categories Section */}
        <div className="form-section">
          <div className="section-title">
            <h3>Select Category</h3>
          </div>
          
          {/* Side-by-Side Categories */}
          <div className="categories-container">
            {/* Course Categories Dropdown */}
            <div className="category-column">
              <label>Select Course Category</label>
              <div className="dropdown-container">
                <div 
                  className={`dropdown-header ${isCourseDropdownOpen ? 'open' : ''}`}
                  onClick={() => setIsCourseDropdownOpen(!isCourseDropdownOpen)}
                >
                  <div className="dropdown-header-text">
                    {selectedTestType && COURSE_CATEGORIES.some(cat => cat.id === selectedTestType)
                      ? selectedCategoryName
                      : 'Select Course'}
                  </div>
                  <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                </div>
                
                {isCourseDropdownOpen && (
                  <div className="dropdown-content">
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
                    <div className="options-list">
                      {filteredCourseCategories.map((category) => (
                        <div 
                          key={category.id} 
                          className={`option-item ${selectedTestType === category.id ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTestTypeClick(category.id);
                          }}
                        >
                          <div className={`checkbox ${selectedTestType === category.id ? 'checked' : ''}`}>
                            {selectedTestType === category.id && (
                              <FontAwesomeIcon icon={faCheck} />
                            )}
                          </div>
                          <span className="option-name">{category.name}</span>
                        </div>
                      ))}
                      {filteredCourseCategories.length === 0 && (
                        <div className="no-results">No courses found</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Test Categories Dropdown */}
            <div className="category-column">
              <label>Select Test Category</label>
              <div className="dropdown-container">
                <div 
                  className={`dropdown-header ${isTestDropdownOpen ? 'open' : ''}`}
                  onClick={() => setIsTestDropdownOpen(!isTestDropdownOpen)}
                >
                  <div className="dropdown-header-text">
                    {selectedTestType && TEST_CATEGORIES.some(cat => cat.id === selectedTestType)
                      ? selectedCategoryName
                      : 'Select Test'}
                  </div>
                  <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                </div>
                
                {isTestDropdownOpen && (
                  <div className="dropdown-content">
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
                    <div className="options-list">
                      {filteredTestCategories.map((category) => (
                        <div 
                          key={category.id} 
                          className={`option-item ${selectedTestType === category.id ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTestTypeClick(category.id);
                          }}
                        >
                          <div className={`checkbox ${selectedTestType === category.id ? 'checked' : ''}`}>
                            {selectedTestType === category.id && (
                              <FontAwesomeIcon icon={faCheck} />
                            )}
                          </div>
                          <span className="option-name">{category.name}</span>
                        </div>
                      ))}
                      {filteredTestCategories.length === 0 && (
                        <div className="no-results">No tests found</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {selectedTestType && (
          <div className="form-section">
            <div className="section-title">
              <h3>{selectedCategoryName} - Assigned Passages</h3>
            </div>

            {error && (
              <div className="error-container" role="alert">
                <FontAwesomeIcon icon={faExclamationTriangle} size="2x" />
                <p>Error: {error}</p>
              </div>
            )}
            {isLoading ? (
              <div className="loading-container">
                <LoadingSpinner text="Loading assigned passages..." />
              </div>
            ) : assignedPassages.length === 0 ? (
              !error && <div className="empty-container">
                <FontAwesomeIcon icon={faFileAlt} size="3x" />
                <h3>No Passages Assigned</h3>
                <p>No passages have been assigned to {selectedCategoryName} yet.</p>
              </div>
            ) : (
              <>
                <div className="modal-header-info">
                  <FontAwesomeIcon icon={faInfoCircle} />
                  <span>Total passages: {assignedPassages.length}</span>
                </div>
                <div className="passages-grid">
                  {assignedPassages.map(passage => (
                    <div key={passage._id} className="passage-card">
                      <div className="passage-content">
                        <h3>{passage.title}</h3>
                      </div>
                      <div className="passage-actions">
                        {pendingUnassign?.passageId === passage._id ? (
                          <div role="group" aria-label={`Confirm unassignment of ${pendingUnassign.title}`}>
                            <p role="alert">Remove this passage from {pendingUnassign.categoryName}? The original passage and other assignments will remain.</p>
                            <button ref={cancelRef} type="button" disabled={isUnassigning} onClick={() => setPendingUnassign(null)}>Cancel</button>
                            <button type="button" className="unassign-btn" disabled={isUnassigning} onClick={handleUnassign}>{isUnassigning ? 'Unassigning…' : 'Unassign passage'}</button>
                          </div>
                        ) : (
                        <button 
                          type="button"
                          className="unassign-btn"
                          disabled={isUnassigning || !!pendingUnassign}
                          onClick={() => {
                            unassignTriggerRef.current = document.activeElement as HTMLElement | null;
                            setPendingUnassign({ passageId: passage._id, testType: selectedTestType, title: passage.title, categoryName: selectedCategoryName || selectedTestType });
                          }}
                        >
                          <FontAwesomeIcon icon={faUnlink} />
                          Unassign
                        </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignedPassagesPage;

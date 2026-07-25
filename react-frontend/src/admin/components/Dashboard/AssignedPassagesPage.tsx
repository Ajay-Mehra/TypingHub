import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFileAlt, 
  faChevronDown,
  faExclamationTriangle,
  faInfoCircle,
  faUnlink,
  faCheck,
  faSearch
} from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import './AssignedPassagesPage.css';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';

interface Passage {
  _id: string;
  title: string;
  content: string;
  testTypes: string[];
}

interface TestCategory {
  id: string;
  name: string;
}

interface CourseCategory {
  id: string;
  name: string;
}

const TEST_CATEGORIES: TestCategory[] = [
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

const COURSE_CATEGORIES: CourseCategory[] = [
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

const API_BASE_URL = API_CONFIG.BASE_URL;

const AssignedPassagesPage: React.FC = () => {
  const [selectedTestType, setSelectedTestType] = useState<string | null>(null);
  const [assignedPassages, setAssignedPassages] = useState<Passage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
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
    setSelectedTestType(testType);
    setIsTestDropdownOpen(false);
    setIsCourseDropdownOpen(false);
    fetchPassagesByTestType(testType);
  };

  const handleUnassign = async (passageId: string, testType: string) => {
    if (!window.confirm(`Are you sure you want to unassign this passage from ${testType}?`)) {
      return;
    }

    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const passage = assignedPassages.find(p => p._id === passageId);
      if (!passage) throw new Error('Passage not found');

      const updatedTestTypes = passage.testTypes.filter(t => t !== testType);
      
      const response = await fetch(`${API_BASE_URL}/passages/${passageId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: passage.title,
          content: passage.content,
          testTypes: updatedTestTypes
        })
      });

      if (!response.ok) {
        throw new Error('Failed to unassign passage');
      }

      // Refresh the passages list
      fetchPassagesByTestType(testType);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unassign passage');
    }
  };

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
                    {selectedTestType && COURSE_CATEGORIES.some(cat => cat.name === selectedTestType) 
                      ? selectedTestType 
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
                          className={`option-item ${selectedTestType === category.name ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTestTypeClick(category.name);
                          }}
                        >
                          <div className={`checkbox ${selectedTestType === category.name ? 'checked' : ''}`}>
                            {selectedTestType === category.name && (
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
                    {selectedTestType && TEST_CATEGORIES.some(cat => cat.name === selectedTestType) 
                      ? selectedTestType 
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
                          className={`option-item ${selectedTestType === category.name ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTestTypeClick(category.name);
                          }}
                        >
                          <div className={`checkbox ${selectedTestType === category.name ? 'checked' : ''}`}>
                            {selectedTestType === category.name && (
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
              <h3>{selectedTestType} - Assigned Passages</h3>
            </div>

            {isLoading ? (
              <div className="loading-container">
                <LoadingSpinner text="Loading assigned passages..." />
              </div>
            ) : error ? (
              <div className="error-container">
                <FontAwesomeIcon icon={faExclamationTriangle} size="2x" />
                <p>Error: {error}</p>
              </div>
            ) : assignedPassages.length === 0 ? (
              <div className="empty-container">
                <FontAwesomeIcon icon={faFileAlt} size="3x" />
                <h3>No Passages Assigned</h3>
                <p>No passages have been assigned to {selectedTestType} yet.</p>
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
                        <button 
                          className="unassign-btn"
                          onClick={() => handleUnassign(passage._id, selectedTestType)}
                        >
                          <FontAwesomeIcon icon={faUnlink} />
                          Unassign
                        </button>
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

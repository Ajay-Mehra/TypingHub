import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faLink, 
  faExclamationTriangle, 
  faCheckCircle,
  faChevronDown,
  faSearch,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import Toast from '../../../components/Toast/Toast';
import './AssignPassage.css';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';

interface Passage {
  _id: string;
  title: string;
  content: string;
}

interface TestCategory {
  id: string;
  name: string;
}

interface CourseCategory {
  id: string;
  name: string;
}

interface AssignPassageProps {
  passages?: Passage[];
  onPassageAssigned?: () => void;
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

const AssignPassage: React.FC<AssignPassageProps> = ({ passages: propPassages, onPassageAssigned }) => {
  const [passages, setPassages] = useState<Passage[]>([]);
  const [selectedPassage, setSelectedPassage] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCourseCategories, setSelectedCourseCategories] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string; show: boolean }>({ type: 'success', message: '', show: false });
  const [isLoading, setIsLoading] = useState(true);
  const [touched, setTouched] = useState({ passage: false, categories: false, courseCategories: false });
  const [errors, setErrors] = useState<{ passage?: string; categories?: string; courseCategories?: string }>({});
  
  // Dropdown states
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [isTestDropdownOpen, setIsTestDropdownOpen] = useState(false);
  const [isPassageDropdownOpen, setIsPassageDropdownOpen] = useState(false);
  
  // Search states
  const [courseSearch, setCourseSearch] = useState('');
  const [testSearch, setTestSearch] = useState('');
  const [passageSearch, setPassageSearch] = useState('');

  useEffect(() => {
    if (propPassages && propPassages.length > 0) {
      setPassages(propPassages);
      setIsLoading(false);
    } else {
      fetchPassages();
    }
  }, [propPassages]);

  const fetchPassages = async () => {
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${API_BASE_URL}/passages`, {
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
      setPassages([]);
    } finally {
      setIsLoading(false);
    }
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  const validate = () => {
    const newErrors: { passage?: string; categories?: string } = {};
    
    if (!selectedPassage) {
      newErrors.passage = 'Please select a passage';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBlur = (field: 'passage' | 'categories' | 'courseCategories') => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validate();
  };

  const handlePassageChange = (value: string) => {
    setSelectedPassage(value);
    setTouched(prev => ({ ...prev, passage: true }));
    if (value) {
      setErrors(prev => ({ ...prev, passage: undefined }));
    }
  };

  const handleCategoryToggle = (categoryName: string) => {
    setTouched(prev => ({ ...prev, categories: true }));
    
    setSelectedCategories(prev => {
      if (prev.includes(categoryName)) {
        return prev.filter(name => name !== categoryName);
      } else {
        return [...prev, categoryName];
      }
    });
    
    setErrors(prev => ({ ...prev, categories: undefined }));
  };

  const handleCourseCategoryToggle = (categoryName: string) => {
    setTouched(prev => ({ ...prev, courseCategories: true }));
    
    setSelectedCourseCategories(prev => {
      if (prev.includes(categoryName)) {
        return prev.filter(name => name !== categoryName);
      } else {
        return [...prev, categoryName];
      }
    });
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const allCategories = [...selectedCategories, ...selectedCourseCategories];
      
      // Use the dedicated assign endpoint which adds to existing categories
      const response = await fetch(`${API_BASE_URL}/passages/assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          passageId: selectedPassage,
          categories: allCategories
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to assign passage');
      }

      const result = await response.json();
      const newlyAssignedCount = result.newlyAssigned?.length || allCategories.length;
      
      setToast({
        type: 'success',
        message: `Passage assigned successfully to ${newlyAssignedCount} category(ies)!`,
        show: true
      });

      // Reset form
      setSelectedPassage('');
      setSelectedCategories([]);
      setSelectedCourseCategories([]);
      setTouched({ passage: false, categories: false, courseCategories: false });
      setErrors({});
      setIsCourseDropdownOpen(false);
      setIsTestDropdownOpen(false);
      setCourseSearch('');
      setTestSearch('');
      setPassageSearch('');

      // Call the callback if provided
      if (onPassageAssigned) {
        onPassageAssigned();
      }
    } catch (error) {
      console.error('Error assigning passage:', error);
      setToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to assign passage',
        show: true
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter passages based on search
  const filteredPassages = passages.filter(passage =>
    passage.title.toLowerCase().includes(passageSearch.toLowerCase())
  );

  // Filter categories based on search
  const filteredCourseCategories = COURSE_CATEGORIES.filter(cat => 
    cat.name.toLowerCase().includes(courseSearch.toLowerCase())
  );
  
  const filteredTestCategories = TEST_CATEGORIES.filter(cat => 
    cat.name.toLowerCase().includes(testSearch.toLowerCase())
  );

  const isFormValid = selectedPassage && (selectedCategories.length > 0 || selectedCourseCategories.length > 0);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setIsCourseDropdownOpen(false);
        setIsTestDropdownOpen(false);
        setIsPassageDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedPassageObj = passages.find(p => p._id === selectedPassage);
  const selectedPassageTitle = selectedPassageObj ? selectedPassageObj.title : 'Select a Passage';

  return (
    <div className="assign-passage">
      <div className="assign-passage-fixed-header">
        {/* Header removed as requested */}
      </div>

      {/* Scrollable Content */}
      <div className="assign-passage-scrollable-content">
        {/* Form Section */}
        <div className="form-section">
          <div className="section-title">
            <h3>Assignment Details</h3>
          </div>
          <form onSubmit={handleAssign}>
            <div className="form-group">
              <label>
                Select Passage <span className="required">*</span>
              </label>
              <div className="dropdown-container">
                <div 
                  className={`dropdown-header ${isPassageDropdownOpen ? 'open' : ''} ${errors.passage ? 'error' : ''} ${touched.passage && !errors.passage && selectedPassage ? 'valid' : ''}`}
                  onClick={() => {
                    setIsPassageDropdownOpen(!isPassageDropdownOpen);
                    setIsCourseDropdownOpen(false);
                    setIsTestDropdownOpen(false);
                  }}
                >
                  <div className="dropdown-header-text">
                    {selectedPassageTitle}
                  </div>
                  <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                </div>
                
                {isPassageDropdownOpen && (
                  <div className="category-dropdown-content dropdown-content">
                    <div className="search-wrapper">
                      <input
                        type="text"
                        placeholder="Search passages by title..."
                        value={passageSearch}
                        onChange={(e) => setPassageSearch(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className="search-input"
                      />
                    </div>
                    <div className="options-list">
                      {filteredPassages.map((passage) => (
                        <div 
                          key={passage._id} 
                          className={`option-item ${selectedPassage === passage._id ? 'selected' : ''}`}
                          style={{
                            background: selectedPassage === passage._id ? '#eff6ff' : 'transparent',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePassageChange(passage._id);
                            setIsPassageDropdownOpen(false);
                            setPassageSearch('');
                          }}
                        >
                          <span className="option-name">{passage.title}</span>
                          {selectedPassage === passage._id && (
                            <FontAwesomeIcon icon={faCheck} style={{ color: 'var(--gov-primary)', fontSize: '12px' }} />
                          )}
                        </div>
                      ))}
                      {filteredPassages.length === 0 && (
                        <div className="no-results" style={{ padding: '12px 8px', textAlign: 'center', color: 'var(--gov-subtext)' }}>
                          No passages found
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {errors.passage && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  {errors.passage}
                </div>
              )}
              {touched.passage && !errors.passage && selectedPassage && (
                <div className="valid-message">
                  <FontAwesomeIcon icon={faCheckCircle} />
                  Passage selected!
                </div>
              )}
            </div>

            {/* Side-by-Side Categories */}
            <div className="categories-container">
              {/* Course Categories Dropdown */}
              <div className="category-column">
                <label>
                  Select Mock Course Category
                </label>
                <div className="dropdown-container">
                  <div 
                    className={`dropdown-header ${isCourseDropdownOpen ? 'open' : ''}`}
                    onClick={() => {
                      setIsCourseDropdownOpen(!isCourseDropdownOpen);
                      setIsTestDropdownOpen(false);
                      setIsPassageDropdownOpen(false);
                    }}
                  >
                    <div className="dropdown-header-text">
                      {selectedCourseCategories.length > 0 
                        ? `${selectedCourseCategories.length} selected` 
                        : 'Select courses'}
                    </div>
                    <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                  </div>
                  
                  {isCourseDropdownOpen && (
                    <div className="dropdown-content category-dropdown-content">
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
                            className="option-item"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCourseCategoryToggle(category.name);
                            }}
                          >
                            <div className={`checkbox ${selectedCourseCategories.includes(category.name) ? 'checked' : ''}`}>
                              {selectedCourseCategories.includes(category.name) && (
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
                <div className="selection-count">
                  {selectedCourseCategories.length}/{COURSE_CATEGORIES.length} courses selected
                </div>
              </div>

              {/* Test Categories Dropdown */}
              <div className="category-column">
                <label>
                  Select Test Categories <span className="required">*</span>
                </label>
                <div className="dropdown-container">
                  <div 
                    className={`dropdown-header ${isTestDropdownOpen ? 'open' : ''}`}
                    onClick={() => {
                      setIsTestDropdownOpen(!isTestDropdownOpen);
                      setIsCourseDropdownOpen(false);
                      setIsPassageDropdownOpen(false);
                    }}
                  >
                    <div className="dropdown-header-text">
                      {selectedCategories.length > 0 
                        ? `${selectedCategories.length} selected` 
                        : 'Select tests'}
                    </div>
                    <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                  </div>
                  
                  {isTestDropdownOpen && (
                    <div className="dropdown-content category-dropdown-content">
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
                            className="option-item"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCategoryToggle(category.name);
                            }}
                          >
                            <div className={`checkbox ${selectedCategories.includes(category.name) ? 'checked' : ''}`}>
                              {selectedCategories.includes(category.name) && (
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
                {errors.categories && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faExclamationTriangle} />
                    {errors.categories}
                  </div>
                )}
                {touched.categories && !errors.categories && selectedCategories.length > 0 && (
                  <div className="valid-message">
                    <FontAwesomeIcon icon={faCheckCircle} />
                    {selectedCategories.length} test(s) selected!
                  </div>
                )}
                <div className="selection-count">
                  {selectedCategories.length}/{TEST_CATEGORIES.length} tests selected
                </div>
              </div>
            </div>

            {/* Submit Section */}
            <div className="submit-section">
              <button 
                type="submit" 
                disabled={isSubmitting || !isFormValid}
                className={`add-passage-btn ${!isFormValid ? 'disabled' : ''}`}
              >
                {isSubmitting ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <LoadingSpinner size="small" type="dots" text="" />
                    Assigning Passage...
                  </div>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faLink} />
                    Assign Passage
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Toast Notification */}
      <Toast
        type={toast.type}
        message={toast.message}
        show={toast.show}
        onClose={hideToast}
        duration={4000}
      />
    </div>
  );
};

export default AssignPassage;

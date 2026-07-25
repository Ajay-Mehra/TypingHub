import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faExclamationTriangle, 
  faCheckCircle, 
  faChevronDown, 
  faCheck,
  faSearch
} from '@fortawesome/free-solid-svg-icons';
import { api } from '../../../utils/api';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import './AddPassage.css';
import './AssignPassage.css'; // Reuse assign passage styles for dropdowns
import { useAdmin } from '../../../contexts/AdminContext';
import { Passage } from '../../../types/Passage';
import { getAccessToken } from '../../../utils/authToken';

interface AddPassageProps {
  onPassageAdded: () => Promise<void>;
}

interface ValidationErrors {
  title?: string;
  content?: string;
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

const AddPassage: React.FC<AddPassageProps> = ({ onPassageAdded }) => {
  const { setPassages } = useAdmin();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<{ title: boolean; content: boolean }>({
    title: false,
    content: false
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

  // Selected Categories States
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCourseCategories, setSelectedCourseCategories] = useState<string[]>([]);

  // Dropdown States
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [isTestDropdownOpen, setIsTestDropdownOpen] = useState(false);

  // Search States
  const [courseSearch, setCourseSearch] = useState('');
  const [testSearch, setTestSearch] = useState('');

  // Close dropdowns on outside click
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

  // Validation rules
  const validateTitle = (value: string): string | undefined => {
    if (!value.trim()) return 'Title is required';
    if (value.trim().length < 3) return 'Title must be at least 3 characters';
    if (value.trim().length > 200) return 'Title must be less than 200 characters';
    if (!/^[a-zA-Z0-9\s\-_.,!?()]+$/.test(value.trim())) {
      return 'Title contains invalid characters';
    }
    return undefined;
  };

  const validateContent = (value: string): string | undefined => {
    if (!value.trim()) return 'Content is required';
    if (value.trim().length < 10) return 'Content must be at least 10 characters';
    if (value.trim().length > 5000) return 'Content must be less than 5000 characters';
    return undefined;
  };

  // Real-time validation
  useEffect(() => {
    if (touched.title) {
      const titleError = validateTitle(title);
      setErrors(prev => ({ ...prev, title: titleError }));
    }
  }, [title, touched.title]);

  useEffect(() => {
    if (touched.content) {
      const contentError = validateContent(content);
      setErrors(prev => ({ ...prev, content: contentError }));
    }
  }, [content, touched.content]);

  const handleBlur = (field: 'title' | 'content') => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  const handleInputChange = (field: 'title' | 'content', value: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    if (field === 'title') {
      setTitle(value);
      setErrors(prev => ({ ...prev, title: validateTitle(value) }));
    } else {
      setContent(value);
      setErrors(prev => ({ ...prev, content: validateContent(value) }));
    }
  };

  const showToast = (type: ToastType, message: string) => {
    setToast({ show: true, type, message });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  const handleCategoryToggle = (categoryName: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryName)) {
        return prev.filter(name => name !== categoryName);
      } else {
        return [...prev, categoryName];
      }
    });
  };

  const handleCourseCategoryToggle = (categoryName: string) => {
    setSelectedCourseCategories(prev => {
      if (prev.includes(categoryName)) {
        return prev.filter(name => name !== categoryName);
      } else {
        return [...prev, categoryName];
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form before submission
    const titleError = validateTitle(title);
    const contentError = validateContent(content);
    
    if (titleError || contentError) {
      setErrors({
        title: titleError,
        content: contentError
      });
      setTouched({
        title: true,
        content: true
      });
      showToast('error', 'Please fix the validation errors before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      const token = getAccessToken();
      if (!token) {
        showToast('error', 'Authentication required. Please log in again.');
        return;
      }

      const allCategories = [...selectedCategories, ...selectedCourseCategories];
      console.log('Submitting new passage with categories:', { title: title.trim(), testTypes: allCategories });
      
      const response = await api.post(
        '/api/passages',
        {
          title: title.trim(),
          content: content.trim(),
          testTypes: allCategories
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('Successfully added passage:', response._id);
      
      // Let's resolve the expanded categories list returned by backend to sync state
      const finalTestTypes = response.testTypes || allCategories;

      const newPassage: Passage = {
        _id: response._id,
        title: title.trim(),
        content: content.trim(),
        testTypes: finalTestTypes,
        createdAt: new Date(response.createdAt || Date.now())
      };

      setPassages((prev: Passage[]) => [...prev, newPassage]);
      setTitle('');
      setContent('');
      setSelectedCategories([]);
      setSelectedCourseCategories([]);
      setErrors({});
      setTouched({ title: false, content: false });
      setCourseSearch('');
      setTestSearch('');
      await onPassageAdded();
      showToast('success', 'Passage added and assigned successfully!');
    } catch (err: any) {
      console.error('Error adding passage:', err);
      const errorMessage = err.message || 'Failed to add passage. Please try again.';
      showToast('error', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = !errors.title && !errors.content && title.trim() && content.trim();

  // Search filter lists
  const filteredCourseCategories = COURSE_CATEGORIES.filter(cat => 
    cat.name.toLowerCase().includes(courseSearch.toLowerCase())
  );
  
  const filteredTestCategories = TEST_CATEGORIES.filter(cat => 
    cat.name.toLowerCase().includes(testSearch.toLowerCase())
  );

  const charCountWithSpace = content.length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const stdWordCount = Math.round(content.length / 5);

  return (
    <div className="add-passage">
      <div className="add-passage-content">
        <div className="form-section">
          <div className="section-title">
            <div className="section-title-left">
              <div className="section-title-icon">
                <FontAwesomeIcon icon={faPlus} />
              </div>
              <div className="section-title-text">
                <h3>Create New Passage</h3>
                <p>Add practice passages for tests and courses with real-time text analysis & category linking</p>
              </div>
            </div>

            {/* Right Side Inline Category Dropdowns */}
            <div className="section-title-right">
              {/* Course Category Dropdown */}
              <div className="header-category-dropdown">
                <label>Select Mock Course</label>
                <div className="dropdown-container">
                  <div 
                    className={`dropdown-header ${isCourseDropdownOpen ? 'open' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCourseDropdownOpen(!isCourseDropdownOpen);
                      setIsTestDropdownOpen(false);
                    }}
                    style={{ cursor: 'pointer', padding: '6px 12px', fontSize: '13px' }}
                  >
                    <div className="dropdown-header-text">
                      {selectedCourseCategories.length > 0 
                        ? `${selectedCourseCategories.length} selected` 
                        : 'Select courses'}
                    </div>
                    <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                  </div>
                  
                  {isCourseDropdownOpen && (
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
              </div>

              {/* Test Category Dropdown */}
              <div className="header-category-dropdown">
                <label>Select Test Categories</label>
                <div className="dropdown-container">
                  <div 
                    className={`dropdown-header ${isTestDropdownOpen ? 'open' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsTestDropdownOpen(!isTestDropdownOpen);
                      setIsCourseDropdownOpen(false);
                    }}
                    style={{ cursor: 'pointer', padding: '6px 12px', fontSize: '13px' }}
                  >
                    <div className="dropdown-header-text">
                      {selectedCategories.length > 0 
                        ? `${selectedCategories.length} selected` 
                        : 'Select tests'}
                    </div>
                    <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                  </div>
                  
                  {isTestDropdownOpen && (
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
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">
                Title <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="title"
                  value={title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  onBlur={() => handleBlur('title')}
                  placeholder="Enter passage title (e.g., Digital India & E-Governance)"
                  required
                  disabled={isSubmitting}
                  className={`${errors.title ? 'error' : ''} ${touched.title && !errors.title && title.trim() ? 'valid' : ''}`}
                  maxLength={200}
                />
                {touched.title && errors.title && (
                  <div className="error-icon">
                    <FontAwesomeIcon icon={faExclamationTriangle} />
                  </div>
                )}
                {touched.title && !errors.title && title.trim() && (
                  <div className="valid-icon">
                    <FontAwesomeIcon icon={faCheckCircle} />
                  </div>
                )}
              </div>
              {errors.title && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  {errors.title}
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="content">
                Passage Content <span className="required">*</span>
              </label>
              <div className="input-wrapper">
                <textarea
                  id="content"
                  value={content}
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  onBlur={() => handleBlur('content')}
                  placeholder="Paste or type official exam passage text here..."
                  required
                  disabled={isSubmitting}
                  className={`${errors.content ? 'error' : ''} ${touched.content && !errors.content && content.trim() ? 'valid' : ''}`}
                  maxLength={5000}
                  rows={10}
                />
                {touched.content && errors.content && (
                  <div className="error-icon">
                    <FontAwesomeIcon icon={faExclamationTriangle} />
                  </div>
                )}
                {touched.content && !errors.content && content.trim() && (
                  <div className="valid-icon">
                    <FontAwesomeIcon icon={faCheckCircle} />
                  </div>
                )}
              </div>
              {errors.content && (
                <div className="error-message">
                  <FontAwesomeIcon icon={faExclamationTriangle} />
                  {errors.content}
                </div>
              )}

              {/* Character Count Bar with Center Add Passage Button */}
              <div className="character-count-bar">
                <span>Words: <strong>{wordCount}</strong></span>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="add-passage-btn"
                >
                  {isSubmitting ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <LoadingSpinner size="small" type="dots" text="" />
                      Adding Passage...
                    </div>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faPlus} /> Add Passage
                    </>
                  )}
                </button>

                <span><strong>{charCountWithSpace}</strong>/5000 characters</span>
              </div>
            </div>

            {/* Selected Pills Display */}
            {(selectedCategories.length > 0 || selectedCourseCategories.length > 0) && (
              <div className="selected-categories-pills" style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {[...selectedCategories, ...selectedCourseCategories].map(catName => (
                  <span 
                    key={catName} 
                    className="category-pill" 
                    style={{
                      background: '#eff6ff',
                      color: '#1e3a8a',
                      border: '1px solid #bfdbfe',
                      padding: '4px 10px',
                      borderRadius: '16px',
                      fontSize: '12px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontWeight: 600
                    }}
                  >
                    {catName}
                    <button 
                      type="button"
                      onClick={() => {
                        if (selectedCategories.includes(catName)) {
                          handleCategoryToggle(catName);
                        } else {
                          handleCourseCategoryToggle(catName);
                        }
                      }}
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

export default AddPassage;

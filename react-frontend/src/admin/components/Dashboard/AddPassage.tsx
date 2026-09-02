import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faExclamationTriangle, 
  faCheckCircle, 
  faChevronDown, 
  faCheck,
  faSearch,
  faLanguage,
  faClock,
  faMagic,
  faTimes,
  faLayerGroup,
  faGraduationCap,
  faBullseye,
  faInfoCircle,
  faKeyboard,
  faTrash
} from '@fortawesome/free-solid-svg-icons';
import { api } from '../../../utils/api';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import './AddPassage.css';
import { useAdmin } from '../../../contexts/AdminContext';
import { Passage } from '../../../types/Passage';
import { getAccessToken } from '../../../utils/authToken';
import { 
  TEST_CATEGORIES, 
  COURSE_CATEGORIES,
  CATEGORY_DISPLAY_NAMES,
  TestCategory,
  CourseCategory
} from '../../constants/passageCategories';

interface AddPassageProps {
  onPassageAdded: () => Promise<void>;
}

interface ValidationErrors {
  title?: string;
  content?: string;
}

const AddPassage: React.FC<AddPassageProps> = ({ onPassageAdded }) => {
  const { setPassages } = useAdmin();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [isTestDropOpen, setIsTestDropOpen] = useState(false);
  const [isCourseDropOpen, setIsCourseDropOpen] = useState(false);
  const [testSearchText, setTestSearchText] = useState('');
  const [courseSearchText, setCourseSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [toast, setToast] = useState<{ show: boolean; type: ToastType; message: string }>({
    show: false,
    type: 'info',
    message: ''
  });

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setIsTestDropOpen(false);
        setIsCourseDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Text Analytics & Language Detection
  const isHindi = /[\u0900-\u097F]/.test(content);
  const rawWords = content.trim() ? content.trim().split(/\s+/).filter(Boolean).length : 0;
  const charsWithSpaces = content.length;
  const charsNoSpaces = content.replace(/\s/g, '').length;
  const standardWords = Math.round(charsWithSpaces / 5);
  const estMinutes = rawWords > 0 ? (rawWords / 35).toFixed(1) : '0';

  const showToast = (type: ToastType, message: string) => {
    setToast({ show: true, type, message });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  const handleTestToggle = (testId: string) => {
    setSelectedTests(prev => 
      prev.includes(testId) ? prev.filter(id => id !== testId) : [...prev, testId]
    );
  };

  const handleCourseToggle = (courseId: string) => {
    setSelectedCourses(prev => 
      prev.includes(courseId) ? prev.filter(id => id !== courseId) : [...prev, courseId]
    );
  };

  const removeCategoryTag = (catId: string) => {
    setSelectedTests(prev => prev.filter(id => id !== catId));
    setSelectedCourses(prev => prev.filter(id => id !== catId));
  };

  const clearAllCategories = () => {
    setSelectedTests([]);
    setSelectedCourses([]);
  };

  const cleanWhitespace = () => {
    const cleaned = content.replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n').trim();
    setContent(cleaned);
    showToast('info', 'Extra whitespaces and line breaks normalized.');
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};
    if (!title.trim()) {
      newErrors.title = 'Passage title is required.';
    } else if (title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters.';
    }

    if (!content.trim()) {
      newErrors.content = 'Passage text content is required.';
    } else if (content.trim().length < 20) {
      newErrors.content = 'Passage content must be at least 20 characters.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast('error', 'Please resolve the validation errors.');
      return;
    }

    setIsLoading(true);
    try {
      const allSelectedCategories = Array.from(new Set([...selectedTests, ...selectedCourses]));

      const payload = {
        title: title.trim(),
        content: content.trim(),
        testTypes: allSelectedCategories,
        language: isHindi ? 'hindi' : 'english'
      };

      const response = await api.post('/passages', payload);

      if (response.data && response.data.success) {
        showToast('success', 'Passage successfully created and routed to selected categories!');
        setTitle('');
        setContent('');
        setSelectedTests([]);
        setSelectedCourses([]);
        setErrors({});

        if (response.data.data) {
          setPassages((prev: Passage[]) => [response.data.data, ...(prev || [])]);
        }

        if (onPassageAdded) {
          await onPassageAdded();
        }
      } else {
        throw new Error(response.data?.message || 'Failed to create passage');
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to save passage.';
      showToast('error', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    if (title || content || selectedTests.length > 0 || selectedCourses.length > 0) {
      if (window.confirm('Are you sure you want to clear the editor and all selections?')) {
        setTitle('');
        setContent('');
        setSelectedTests([]);
        setSelectedCourses([]);
        setErrors({});
      }
    }
  };

  const allSelectedCatIds = Array.from(new Set([...selectedTests, ...selectedCourses]));
  const getCatName = (id: string) => {
    if (CATEGORY_DISPLAY_NAMES[id]) return CATEGORY_DISPLAY_NAMES[id];
    const t = TEST_CATEGORIES.find(x => x.id === id);
    if (t) return t.name;
    const c = COURSE_CATEGORIES.find(x => x.id === id);
    if (c) return c.name;
    return id;
  };

  const filteredTests = TEST_CATEGORIES.filter(t => 
    t.name.toLowerCase().includes(testSearchText.toLowerCase()) ||
    t.id.toLowerCase().includes(testSearchText.toLowerCase()) ||
    t.group.toLowerCase().includes(testSearchText.toLowerCase())
  );
  const filteredCourses = COURSE_CATEGORIES.filter(c => 
    c.name.toLowerCase().includes(courseSearchText.toLowerCase()) ||
    c.id.toLowerCase().includes(courseSearchText.toLowerCase())
  );

  return (
    <div className="add-passage-container">
      {/* 1. Header Toolbar with Integrated Dropdown Filters */}
      <div className="creator-header-card">
        <div className="creator-header-row">
          <div className="creator-header-left">
            <div className="creator-icon-box">
              <FontAwesomeIcon icon={faKeyboard} />
            </div>
            <div className="creator-header-text">
              <div className="title-badge-flex">
                <h3>Passage Ingestion Studio</h3>
                <span className={`creator-lang-badge ${isHindi ? 'is-hindi' : 'is-english'}`}>
                  <FontAwesomeIcon icon={faLanguage} />
                  {isHindi ? 'Hindi Script' : 'English Text'}
                </span>
              </div>
              <p>Create and route high-quality typing tests directly to exam and course categories</p>
            </div>
          </div>

          <div className="creator-header-right">
            {/* 1. Assign Exam Test Dropdown */}
            <div className="header-control-item dropdown-control-item">
              <label>
                <FontAwesomeIcon icon={faBullseye} className="filter-icon orange-icon" />
                <span>Assign Exam Test</span>
              </label>
              <div className="dropdown-container">
                <button
                  type="button"
                  className={`custom-filter-dropdown-btn ${selectedTests.length > 0 ? 'has-active-val' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTestDropOpen(!isTestDropOpen);
                    setIsCourseDropOpen(false);
                  }}
                >
                  <span className="dropdown-btn-label">
                    {selectedTests.length > 0 ? `${selectedTests.length} tests selected` : 'Select Exam Tests'}
                  </span>
                  <FontAwesomeIcon icon={faChevronDown} className={`dropdown-chevron ${isTestDropOpen ? 'is-open' : ''}`} />
                </button>

                {isTestDropOpen && (
                  <div className="filter-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                    <div className="dropdown-search-header">
                      <FontAwesomeIcon icon={faSearch} className="inner-search-icon" />
                      <input
                        type="text"
                        placeholder="Search exam tests..."
                        value={testSearchText}
                        onChange={(e) => setTestSearchText(e.target.value)}
                        autoFocus
                        className="dropdown-search-input"
                      />
                      {testSearchText && (
                        <button type="button" className="inner-clear-btn" onClick={() => setTestSearchText('')}>
                          <FontAwesomeIcon icon={faTimes} />
                        </button>
                      )}
                    </div>
                    <div className="dropdown-options-scroll">
                      {filteredTests.map((test) => {
                        const isChecked = selectedTests.includes(test.id);
                        return (
                          <div
                            key={test.id}
                            className={`dropdown-option-row ${isChecked ? 'is-selected' : ''}`}
                            onClick={() => handleTestToggle(test.id)}
                          >
                            <div className="checkbox-row-wrap">
                              <span className={`custom-check-box ${isChecked ? 'is-checked' : ''}`}>
                                {isChecked && <FontAwesomeIcon icon={faCheck} />}
                              </span>
                              <span className="option-title">{test.name}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Assign Course Dropdown */}
            <div className="header-control-item dropdown-control-item">
              <label>
                <FontAwesomeIcon icon={faGraduationCap} className="filter-icon teal-icon" />
                <span>Assign Course</span>
              </label>
              <div className="dropdown-container">
                <button
                  type="button"
                  className={`custom-filter-dropdown-btn ${selectedCourses.length > 0 ? 'has-active-val' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsCourseDropOpen(!isCourseDropOpen);
                    setIsTestDropOpen(false);
                  }}
                >
                  <span className="dropdown-btn-label">
                    {selectedCourses.length > 0 ? `${selectedCourses.length} courses selected` : 'Select Courses'}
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
                        value={courseSearchText}
                        onChange={(e) => setCourseSearchText(e.target.value)}
                        autoFocus
                        className="dropdown-search-input"
                      />
                      {courseSearchText && (
                        <button type="button" className="inner-clear-btn" onClick={() => setCourseSearchText('')}>
                          <FontAwesomeIcon icon={faTimes} />
                        </button>
                      )}
                    </div>
                    <div className="dropdown-options-scroll">
                      {filteredCourses.map((course) => {
                        const isChecked = selectedCourses.includes(course.id);
                        return (
                          <div
                            key={course.id}
                            className={`dropdown-option-row ${isChecked ? 'is-selected' : ''}`}
                            onClick={() => handleCourseToggle(course.id)}
                          >
                            <div className="checkbox-row-wrap">
                              <span className={`custom-check-box ${isChecked ? 'is-checked' : ''}`}>
                                {isChecked && <FontAwesomeIcon icon={faCheck} />}
                              </span>
                              <span className="option-title">{course.name}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Clear Form Button */}
            <div className="header-control-item">
              <label style={{ visibility: 'hidden' }}>Action</label>
              <button
                type="button"
                onClick={handleClear}
                disabled={isLoading || (!title && !content && allSelectedCatIds.length === 0)}
                className="creator-clear-btn"
              >
                <FontAwesomeIcon icon={faTrash} />
                <span>Clear Form</span>
              </button>
            </div>

            {/* Primary Submit Button */}
            <div className="header-control-item">
              <label style={{ visibility: 'hidden' }}>Action</label>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isLoading}
                className="creator-submit-btn"
              >
                {isLoading ? (
                  <span className="btn-loading">
                    <LoadingSpinner size="small" type="dots" text="" />
                    Ingesting...
                  </span>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faPlus} />
                    <span>Publish &amp; Ingest</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Selected Target Category Pills Strip */}
        {allSelectedCatIds.length > 0 && (
          <div className="creator-selected-tags-strip">
            <span className="tags-strip-label">
              <FontAwesomeIcon icon={faLayerGroup} />
              Routing Target Categories ({allSelectedCatIds.length}):
            </span>
            <div className="tags-chips-container">
              {allSelectedCatIds.map((id) => (
                <span key={id} className="target-cat-tag-pill">
                  {getCatName(id)}
                  <button
                    type="button"
                    onClick={() => removeCategoryTag(id)}
                    className="tag-remove-x"
                    title={`Remove ${getCatName(id)}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={clearAllCategories}
                className="clear-all-target-tags-btn"
              >
                Clear All
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. Full-Width Passage Content Editor */}
      <form onSubmit={handleSubmit} className="creator-full-editor-card">
        {/* Title Input */}
        <div className="creator-field-group">
          <div className="creator-field-label-row">
            <label className="creator-field-label">
              Passage Title <span className="req-star">*</span>
            </label>
            <span className="char-limit-indicator">{title.length} / 200</span>
          </div>
          <div className="creator-input-wrap">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., SSC CGL Tier-II Legal Judgment & Governance Passage #12"
              maxLength={200}
              className={`creator-text-input ${errors.title ? 'has-error' : ''}`}
            />
          </div>
          {errors.title && (
            <span className="creator-error-msg">
              <FontAwesomeIcon icon={faExclamationTriangle} /> {errors.title}
            </span>
          )}
        </div>

        {/* Content Textarea */}
        <div className="creator-field-group">
          <div className="creator-field-label-row">
            <label className="creator-field-label">
              Passage Text Content <span className="req-star">*</span>
            </label>
            <div className="editor-quick-tools">
              <button
                type="button"
                onClick={cleanWhitespace}
                className="quick-tool-btn"
                title="Remove double spaces and excessive line breaks"
              >
                <FontAwesomeIcon icon={faMagic} /> Clean Spaces
              </button>
            </div>
          </div>
          <div className="creator-textarea-wrap">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste or write the full typing test content here. Words, characters, and standard 5-char words will be calculated automatically in real time..."
              className={`creator-textarea ${errors.content ? 'has-error' : ''}`}
              rows={12}
            />
          </div>
          {errors.content && (
            <span className="creator-error-msg">
              <FontAwesomeIcon icon={faExclamationTriangle} /> {errors.content}
            </span>
          )}
        </div>

        {/* Live Diagnostics Strip */}
        <div className="creator-diagnostics-strip">
          <div className="diag-item">
            <span className="diag-label">Raw Words:</span>
            <strong className="diag-val blue-val">{rawWords}</strong>
          </div>
          <div className="diag-item">
            <span className="diag-label">Chars (with space):</span>
            <strong className="diag-val">{charsWithSpaces.toLocaleString()}</strong>
          </div>
          <div className="diag-item">
            <span className="diag-label">Chars (no space):</span>
            <strong className="diag-val">{charsNoSpaces.toLocaleString()}</strong>
          </div>
          <div className="diag-item">
            <span className="diag-label">Std Words (5-char):</span>
            <strong className="diag-val">{standardWords}</strong>
          </div>
          <div className="diag-item">
            <span className="diag-label">Est. Time @ 35 WPM:</span>
            <strong className="diag-val teal-val">{estMinutes} min</strong>
          </div>
        </div>
      </form>

      <Toast type={toast.type} message={toast.message} show={toast.show} onClose={hideToast} duration={4000} />
    </div>
  );
};

export default AddPassage;

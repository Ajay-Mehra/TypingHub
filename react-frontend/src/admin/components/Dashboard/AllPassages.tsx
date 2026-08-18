import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTrash,
  faEdit, 
  faSearch, 
  faBook, 
  faCheck, 
  faChevronDown,
  faExclamationTriangle,
  faAngleLeft,
  faAngleRight,
  faAnglesLeft,
  faAnglesRight
} from '@fortawesome/free-solid-svg-icons';
import { useAdmin } from '../../../contexts/AdminContext';
import { getAccessToken } from '../../../utils/authToken';
import { API_CONFIG } from '../../../config/api';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import './AllPassages.css';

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

interface AllPassagesProps {
  onEdit?: (passageId: string) => void;
}

const AllPassages: React.FC<AllPassagesProps> = ({ onEdit }) => {
  const { passages, setPassages } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [isTestDropdownOpen, setIsTestDropdownOpen] = useState(false);
  const [courseSearchText, setCourseSearchText] = useState('');
  const [testSearchText, setTestSearchText] = useState('');

  const [toast, setToast] = useState<{ show: boolean; type: ToastType; message: string }>({
    show: false, type: 'info', message: ''
  });

  const showToast = (type: ToastType, message: string) => setToast({ show: true, type, message });
  const hideToast = () => setToast(prev => ({ ...prev, show: false }));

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

  // Filter passages based on search and category
  const filteredPassages = passages.filter((p: any) => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || (p.testTypes && p.testTypes.includes(selectedCategory));
    return matchesSearch && matchesCategory;
  });

  // Pagination calculation
  const totalPages = Math.ceil(filteredPassages.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const currentPassages = filteredPassages.slice(startIndex, startIndex + pageSize);

  const allCurrentSelected = currentPassages.length > 0 && currentPassages.every(p => selectedIds.includes(p._id));

  const handleSelectAll = () => {
    if (allCurrentSelected) {
      setSelectedIds(prev => prev.filter(id => !currentPassages.some(p => p._id === id)));
    } else {
      const filteredIdSet = new Set([...selectedIds, ...currentPassages.map(p => p._id)]);
      setSelectedIds(Array.from(filteredIdSet));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected passage(s)? This action cannot be undone.`)) {
      return;
    }

    setIsDeleting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/bulk-delete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ passageIds: selectedIds })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Bulk delete failed');
      }

      const result = await response.json();
      setPassages((prev: any[]) => prev.filter(p => !selectedIds.includes(p._id)));
      showToast('success', result.message || `${selectedIds.length} passages deleted successfully!`);
      setSelectedIds([]);
    } catch (err) {
      console.error('Bulk delete error:', err);
      showToast('error', err instanceof Error ? err.message : 'Failed to delete passages');
    } finally {
      setIsDeleting(false);
    }
  };

  const pageSizeOptions = [5, 10, 20, 50, 100];

  return (
    <div className="all-passages">
      {/* Unified Fixed Header Card */}
      <div className="all-passages-fixed-header">
        <div className="all-passages-header-row">
          <div className="all-passages-header-left">
            <div className="section-title-icon-purple">
              <FontAwesomeIcon icon={faBook} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: '#0f172a' }}>
                All Passages ({passages.length})
              </h2>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                Complete archive of all practice and exam passages added to the system
              </p>
            </div>
          </div>

          <div className="all-passages-header-right" style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', flexWrap: 'nowrap' }}>
            {/* 1. Page Size Selector (Leftmost) */}
            <div className="header-control-item">
              <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                Show Passages
              </label>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                style={{ height: '32px', padding: '0 8px', fontSize: '12px', fontWeight: 400, cursor: 'pointer', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontFamily: "'Roboto Serif', serif" }}
                title="Passages per page"
              >
                {pageSizeOptions.map(size => (
                  <option key={size} value={size}>
                    {size} per page
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Course Category Dropdown */}
            <div className="header-category-dropdown">
              <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                Select Mock Course
              </label>
              <div className="dropdown-container" style={{ position: 'relative' }}>
                <div 
                  className={`dropdown-header ${isCourseDropdownOpen ? 'open' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsCourseDropdownOpen(!isCourseDropdownOpen);
                    setIsTestDropdownOpen(false);
                  }}
                  style={{ cursor: 'pointer', height: '32px', padding: '0 10px', fontSize: '12px', fontWeight: 400 }}
                >
                  <div className="dropdown-header-text" style={{ fontWeight: 400 }}>
                    {selectedCategory && COURSE_CATEGORIES.some(c => c.id === selectedCategory)
                      ? COURSE_CATEGORIES.find(c => c.id === selectedCategory)?.name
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
                        value={courseSearchText}
                        onChange={(e) => setCourseSearchText(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className="search-input"
                      />
                    </div>
                    <div className="options-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      <div 
                        className={`option-item ${!selectedCategory ? 'selected' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCategory('');
                          setIsCourseDropdownOpen(false);
                        }}
                      >
                        <span className="option-name" style={{ fontWeight: 400 }}>All Courses</span>
                      </div>
                      {COURSE_CATEGORIES.filter(c => c.name.toLowerCase().includes(courseSearchText.toLowerCase())).map((category) => (
                        <div 
                          key={category.id} 
                          className={`option-item ${selectedCategory === category.id ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory(selectedCategory === category.id ? '' : category.id);
                            setIsCourseDropdownOpen(false);
                          }}
                        >
                          <span className="option-name" style={{ fontWeight: 400 }}>{category.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Test Category Dropdown */}
            <div className="header-category-dropdown">
              <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                Select Test Categories
              </label>
              <div className="dropdown-container" style={{ position: 'relative' }}>
                <div 
                  className={`dropdown-header ${isTestDropdownOpen ? 'open' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsTestDropdownOpen(!isTestDropdownOpen);
                    setIsCourseDropdownOpen(false);
                  }}
                  style={{ cursor: 'pointer', height: '32px', padding: '0 10px', fontSize: '12px', fontWeight: 400 }}
                >
                  <div className="dropdown-header-text" style={{ fontWeight: 400 }}>
                    {selectedCategory && TEST_CATEGORIES.some(c => c.id === selectedCategory)
                      ? TEST_CATEGORIES.find(c => c.id === selectedCategory)?.name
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
                        value={testSearchText}
                        onChange={(e) => setTestSearchText(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        className="search-input"
                      />
                    </div>
                    <div className="options-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      <div 
                        className={`option-item ${!selectedCategory ? 'selected' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCategory('');
                          setIsTestDropdownOpen(false);
                        }}
                      >
                        <span className="option-name" style={{ fontWeight: 400 }}>All Tests</span>
                      </div>
                      {TEST_CATEGORIES.filter(c => c.name.toLowerCase().includes(testSearchText.toLowerCase())).map((category) => (
                        <div 
                          key={category.id} 
                          className={`option-item ${selectedCategory === category.id ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory(selectedCategory === category.id ? '' : category.id);
                            setIsTestDropdownOpen(false);
                          }}
                        >
                          <span className="option-name" style={{ fontWeight: 400 }}>{category.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 4. Delete Selected Button (ALWAYS SHOWN) */}
            <div className="header-control-item">
              <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>
                Action
              </label>
              <button
                onClick={handleBulkDelete}
                disabled={selectedIds.length === 0 || isDeleting}
                className="delete-btn-header"
                style={{
                  height: '32px',
                  fontSize: '12px',
                  background: selectedIds.length > 0 ? '#ef4444' : '#f1f5f9',
                  color: selectedIds.length > 0 ? '#ffffff' : '#94a3b8',
                  border: selectedIds.length > 0 ? '1px solid #ef4444' : '1px solid #cbd5e1',
                  borderRadius: '6px',
                  padding: '0 12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 400,
                  cursor: selectedIds.length > 0 ? 'pointer' : 'not-allowed',
                  fontFamily: "'Roboto Serif', serif"
                }}
                title="Delete Selected Passages"
              >
                <FontAwesomeIcon icon={faTrash} />
                {isDeleting ? 'Deleting...' : `Delete Selected ${selectedIds.length > 0 ? `(${selectedIds.length})` : ''}`}
              </button>
            </div>
          </div>
        </div>

        {/* Selected Category Pill Display */}
        {selectedCategory && (
          <div className="selected-categories-pills" style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <span 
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
              Category: {COURSE_CATEGORIES.find(c => c.id === selectedCategory)?.name || TEST_CATEGORIES.find(t => t.id === selectedCategory)?.name || selectedCategory}
              <button 
                type="button"
                onClick={() => setSelectedCategory('')}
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
          </div>
        )}
      </div>

      {/* Unified Scrollable Body Card */}
      <div className="all-passages-scrollable-content">
        {/* Search Bar */}
        <div style={{ marginBottom: '16px', position: 'relative' }}>
          <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '14px' }} />
          <input
            type="text"
            placeholder="Search all passages by title or content..."
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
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

        {/* Passages Table */}
        {filteredPassages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', background: '#ffffff', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <FontAwesomeIcon icon={faExclamationTriangle} style={{ fontSize: '32px', color: '#f59e0b', marginBottom: '8px' }} />
            <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', margin: '0 0 4px 0' }}>No passages found</h4>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>No passages match your current search or category filter.</p>
          </div>
        ) : (
          <>
            <div style={{ border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden', background: '#ffffff', marginBottom: '16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                    <th style={{ textAlign: 'left', padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
                        <button
                          type="button"
                          onClick={handleSelectAll}
                          style={{
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 500,
                            color: '#1e3a8a',
                            background: '#eff6ff',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            border: '1px solid #bfdbfe',
                            fontFamily: "'Roboto Serif', serif"
                          }}
                        >
                          {allCurrentSelected ? 'Deselect All' : 'Select All'}
                        </button>
                        <span style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>Title & Content Preview</span>
                      </div>
                    </th>
                    <th style={{ width: '90px', textAlign: 'center', padding: '12px 16px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {currentPassages.map((passage: any) => {
                    const isChecked = selectedIds.includes(passage._id);
                    return (
                      <tr
                        key={passage._id}
                        style={{
                          background: isChecked ? '#eff6ff' : undefined,
                          borderBottom: '1px solid #e2e8f0',
                          cursor: 'pointer'
                        }}
                        onClick={() => handleToggleSelect(passage._id)}
                      >
                        <td style={{ textAlign: 'left', padding: '10px 16px', overflow: 'hidden' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '22px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleToggleSelect(passage._id);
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
                            </div>
                          </div>
                        </td>
                        <td className="passage-actions" style={{ textAlign: 'center', padding: '10px 16px', width: '90px' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onEdit) onEdit(passage._id);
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
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
                <span style={{ fontSize: '12.5px', color: '#64748b' }}>
                  Showing {startIndex + 1}-{Math.min(startIndex + pageSize, filteredPassages.length)} of {filteredPassages.length} passages
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                  >
                    <FontAwesomeIcon icon={faAnglesLeft} />
                  </button>
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                  >
                    <FontAwesomeIcon icon={faAngleLeft} />
                  </button>
                  <span style={{ fontSize: '12.5px', color: '#0f172a', fontWeight: 500, padding: '0 6px' }}>
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                  >
                    <FontAwesomeIcon icon={faAngleRight} />
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#fff', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', fontSize: '12px' }}
                  >
                    <FontAwesomeIcon icon={faAnglesRight} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Toast type={toast.type} message={toast.message} show={toast.show} onClose={hideToast} duration={4000} />
    </div>
  );
};

export default AllPassages;

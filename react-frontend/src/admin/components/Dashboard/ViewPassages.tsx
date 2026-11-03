import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faEdit, 
  faTrash, 
  faSearch, 
  faAngleLeft, 
  faAngleRight,
  faAngleDoubleLeft,
  faAngleDoubleRight,
  faExclamationTriangle,
  faQuestionCircle,
  faCheckCircle,
  faDownload,
  faUpload,
  faFileCsv,
  faFileCode,
  faCheck,
  faTimes,
  faFilter,
  faSort,
  faCalendarAlt,
  faFont,
  faLayerGroup,
  faGlobe,
  faSortAmountDown,
  faSortAmountUp,
  faList,
  faChevronDown,
  faLink,
  faPlus,
  faBullseye,
  faGraduationCap
} from '@fortawesome/free-solid-svg-icons';
import { getAccessToken } from '../../../utils/authToken';
import { useAuth } from '../../../contexts/AuthContext';
import { useDeleteRequest } from '../../../contexts/DeleteRequestContext';
import { useAdmin } from '../../../contexts/AdminContext';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import './ViewPassages.css';
import './AssignPassage.css'; // Import assign styles for import category dropdown
import { Passage } from '../../../types/Passage';
import { API_CONFIG } from '../../../config/api';
import CourseRevisionImport from './CourseRevisionImport';
import { compareManagedPassages, PassageSortField } from '../../../utils/passageManagement';
import { DIFFICULTY_LABELS, SOURCE_LABELS } from '../../../utils/passagePresentation';
import {
  TEST_CATEGORIES,
  COURSE_CATEGORIES,
  CATEGORY_DISPLAY_NAMES,
  COURSE_MAPPING,
  getUniqueDisplayCategories,
  getKeysForDisplayName,
  passageMatchesCategory
} from '../../constants/passageCategories';

interface ViewPassagesProps {
  passages: Passage[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

interface ConfirmationDialog {
  show: boolean;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  type: 'danger' | 'warning' | 'info';
  action: (() => void | Promise<void>) | null;
}

interface ImportResult {
  success: number;
  failed: number;
  errors: string[];
}

interface FilterOptions {
  category: string;
  difficulty: string;
  language: string;
  dateFrom: string;
  dateTo: string;
  wordCountMin: string;
  wordCountMax: string;
  isActive: string;
}

interface SortOptions {
  field: PassageSortField;
  direction: 'asc' | 'desc';
}

const ViewPassages: React.FC<ViewPassagesProps> = ({
  passages: propPassages,
  onEdit,
  onDelete
}) => {
  const { user } = useAuth();
  const { addDeleteRequest } = useDeleteRequest();
  const { passages: contextPassages, setPassages } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPassageIds, setSelectedPassageIds] = useState<string[]>([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(40);
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [isTestDropdownOpen, setIsTestDropdownOpen] = useState(false);
  const [courseSearchText, setCourseSearchText] = useState('');
  const [testSearchText, setTestSearchText] = useState('');
  const [filteredPassages, setFilteredPassages] = useState<Passage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  // Use context passages as primary source
  const passages = contextPassages || [];
  const [toast, setToast] = useState<{
    show: boolean;
    type: ToastType;
    message: string;
  }>({
    show: false,
    type: 'info',
    message: ''
  });
  const [confirmationDialog, setConfirmationDialog] = useState<ConfirmationDialog>({
    show: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    type: 'info',
    action: null
  });
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importProgress, setImportProgress] = useState<ImportResult | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  // Import Category Selection States (Separated Exam Tests & Courses like AddPassage)
  const [importSelectedTests, setImportSelectedTests] = useState<string[]>([]);
  const [importSelectedCourses, setImportSelectedCourses] = useState<string[]>([]);
  const [isImportTestDropOpen, setIsImportTestDropOpen] = useState(false);
  const [isImportCourseDropOpen, setIsImportCourseDropOpen] = useState(false);
  const [importTestSearch, setImportTestSearch] = useState('');
  const [importCourseSearch, setImportCourseSearch] = useState('');

  // Quick Assign Modal States
  const [showQuickAssignModal, setShowQuickAssignModal] = useState(false);
  const [quickAssignPassage, setQuickAssignPassage] = useState<Passage | null>(null);
  const [quickAssignTestCats, setQuickAssignTestCats] = useState<string[]>([]);
  const [quickAssignCourseCats, setQuickAssignCourseCats] = useState<string[]>([]);
  const [isQuickAssignTestDropOpen, setIsQuickAssignTestDropOpen] = useState(false);
  const [isQuickAssignCourseDropOpen, setIsQuickAssignCourseDropOpen] = useState(false);
  const [quickAssignTestSearch, setQuickAssignTestSearch] = useState('');
  const [quickAssignCourseSearch, setQuickAssignCourseSearch] = useState('');
  const [isQuickAssigning, setIsQuickAssigning] = useState(false);

  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    category: '',
    difficulty: '',
    language: '',
    dateFrom: '',
    dateTo: '',
    wordCountMin: '',
    wordCountMax: '',
    isActive: ''
  });
  const [sortOptions, setSortOptions] = useState<SortOptions>({
    field: 'title',
    direction: 'asc'
  });
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Page size options
  const pageSizeOptions = [5, 10, 20, 50, 100];
  const difficultyOptions = ['easy', 'medium', 'hard'];
  const languageOptions = ['english', 'hindi'];
  const isActiveOptions = ['true', 'false'];

  // Fetch passages on component mount or when propPassages changes
  useEffect(() => {
    if (propPassages && propPassages.length > 0) {
      setIsLoading(false);
    } else {
      fetchPassages();
    }
  }, [propPassages]);

  const fetchPassages = async () => {
    try {
      setIsLoading(true);
      const token = getAccessToken();
      if (!token) {
        showToast('error', 'No authentication token found');
        setIsLoading(false);
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/passages`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch passages');
      }
      
      const data = await response.json();
      console.log('Fetched passages in ViewPassages:', data);
      setPassages(data || []);
    } catch (error) {
      console.error('Error fetching passages:', error);
      showToast('error', 'Failed to load passages. Please refresh the page.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const filterAndSortPassages = () => {
      if (passages.length === 0 && filteredPassages.length === 0) {
        setIsLoading(true);
      } else {
        setIsLoading(false);
      }
      
      try {
        let filtered = [...passages];

        // Apply search filter
        if (searchTerm.trim()) {
          filtered = filtered.filter(passage =>
            passage.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            passage.content.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        // Apply Category filter — robust match across IDs, slugs, and display names
        if (filters.category) {
          filtered = filtered.filter(passage =>
            passageMatchesCategory(passage.testTypes, filters.category)
          );
        }

        if (filters.difficulty) {
          filtered = filtered.filter(passage => 
            passage.difficulty === filters.difficulty
          );
        }

        if (filters.language) {
          filtered = filtered.filter(passage => 
            passage.language === filters.language
          );
        }

        if (filters.dateFrom) {
          filtered = filtered.filter(passage => 
            new Date(passage.createdAt) >= new Date(filters.dateFrom)
          );
        }

        if (filters.dateTo) {
          filtered = filtered.filter(passage => 
            new Date(passage.createdAt) <= new Date(filters.dateTo + 'T23:59:59')
          );
        }

        if (filters.wordCountMin) {
          const minWords = parseInt(filters.wordCountMin);
          filtered = filtered.filter(passage => 
            (passage.wordCount || 0) >= minWords
          );
        }

        if (filters.wordCountMax) {
          const maxWords = parseInt(filters.wordCountMax);
          filtered = filtered.filter(passage => 
            (passage.wordCount || 0) <= maxWords
          );
        }

        if (filters.isActive) {
          const isActive = filters.isActive === 'true';
          filtered = filtered.filter(passage => 
            passage.isActive === isActive
          );
        }

        // Apply sorting
        filtered.sort((a, b) => {
          const order = compareManagedPassages(a, b, sortOptions.field);
          return sortOptions.direction === 'asc' ? order : -order;
        });

        setFilteredPassages(filtered);
        setError(null);
        setCurrentPage(1);

        // Update active filters display
        const active: string[] = [];
        if (filters.category) {
          const cat = [...TEST_CATEGORIES, ...COURSE_CATEGORIES].find(c => c.id === filters.category);
          if (cat) active.push(`Category: ${cat.name}`);
        }
        if (filters.difficulty) active.push(`Difficulty: ${filters.difficulty}`);
        if (filters.language) active.push(`Language: ${filters.language}`);
        if (filters.dateFrom) active.push(`From: ${filters.dateFrom}`);
        if (filters.dateTo) active.push(`To: ${filters.dateTo}`);
        if (filters.wordCountMin) active.push(`Min Words: ${filters.wordCountMin}`);
        if (filters.wordCountMax) active.push(`Max Words: ${filters.wordCountMax}`);
        if (filters.isActive) active.push(`Active: ${filters.isActive === 'true' ? 'Yes' : 'No'}`);
        setActiveFilters(active);

      } catch (err) {
        showToast('error', 'Error filtering passages. Please try again.');
        console.error('Error filtering passages:', err);
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(filterAndSortPassages, 300);
    return () => clearTimeout(debounceTimer);
  }, [passages, searchTerm, filters, sortOptions]);

  // Reset to first page when page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [pageSize]);

  // Close dropdown in import modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.dropdown-container')) {
        setIsImportTestDropOpen(false);
        setIsImportCourseDropOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalPages = Math.ceil(filteredPassages.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentPassages = filteredPassages.slice(startIndex, endIndex);

  // Pagination functions
  const handleFirstPage = () => setCurrentPage(1);
  const handleLastPage = () => setCurrentPage(totalPages);
  const handlePrevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));
  const handleNextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));

  // Filter functions
  const handleFilterChange = (field: keyof FilterOptions, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      difficulty: '',
      language: '',
      dateFrom: '',
      dateTo: '',
      wordCountMin: '',
      wordCountMax: '',
      isActive: ''
    });
    setActiveFilters([]);
  };

  const removeFilter = (filterText: string) => {
    const newFilters = { ...filters };
    
    if (filterText.includes('Category:')) newFilters.category = '';
    if (filterText.includes('Difficulty:')) newFilters.difficulty = '';
    if (filterText.includes('Language:')) newFilters.language = '';
    if (filterText.includes('From:')) newFilters.dateFrom = '';
    if (filterText.includes('To:')) newFilters.dateTo = '';
    if (filterText.includes('Min Words:')) newFilters.wordCountMin = '';
    if (filterText.includes('Max Words:')) newFilters.wordCountMax = '';
    if (filterText.includes('Active:')) newFilters.isActive = '';
    
    setFilters(newFilters);
  };

  // Sort functions
  const handleSort = (field: SortOptions['field']) => {
    setSortOptions(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortIcon = (field: SortOptions['field']) => {
    if (sortOptions.field !== field) {
      return <FontAwesomeIcon icon={faSort} />;
    }
    return sortOptions.direction === 'asc' 
      ? <FontAwesomeIcon icon={faSortAmountUp} />
      : <FontAwesomeIcon icon={faSortAmountDown} />;
  };

  const showConfirmationDialog = (dialog: Omit<ConfirmationDialog, 'show'>) => {
    setConfirmationDialog({
      ...dialog,
      show: true
    });
  };

  const hideConfirmationDialog = () => {
    setConfirmationDialog(prev => ({ ...prev, show: false }));
  };

  const executeConfirmationAction = async () => {
    if (confirmationDialog.action) {
      await confirmationDialog.action();
    }
    hideConfirmationDialog();
  };

  const handleDeleteClick = (passage: Passage) => {
    if (user?.role === 'super_admin') {
      showConfirmationDialog({
        title: 'Delete Passage',
        message: `Are you sure you want to permanently delete the passage "${passage.title}"?`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        type: 'danger',
        action: () => onDelete(passage._id)
      });
    } else {
      showConfirmationDialog({
        title: 'Request Passage Deletion',
        message: `You do not have permission to delete passages directly. Would you like to request deletion for "${passage.title}"?`,
        confirmText: 'Request Deletion',
        cancelText: 'Cancel',
        type: 'warning',
        action: async () => {
          try {
            await addDeleteRequest({
              itemId: passage._id,
              type: 'passage',
              itemName: passage.title
            });
            showToast('success', 'Deletion request submitted. Super Admin will review it.');
          } catch (err: any) {
            showToast('error', err?.message || 'Failed to submit deletion request');
          }
        }
      });
    }
  };

  const handleEditClick = (passage: Passage) => {
    console.log('Edit button clicked for passage:', passage._id, passage.title);
    onEdit(passage._id);
  };

  // Bulk Selection Handlers
  const isAllCurrentSelected = currentPassages.length > 0 && currentPassages.every(p => selectedPassageIds.includes(p._id));

  const handleSelectAllPassages = () => {
    if (isAllCurrentSelected) {
      setSelectedPassageIds(prev => prev.filter(id => !currentPassages.some(p => p._id === id)));
    } else {
      const set = new Set([...selectedPassageIds, ...currentPassages.map(p => p._id)]);
      setSelectedPassageIds(Array.from(set));
    }
  };

  const handleToggleSelectPassage = (id: string) => {
    setSelectedPassageIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkDeletePassages = async () => {
    if (selectedPassageIds.length === 0) return;
    if (user?.role !== 'super_admin') {
      showToast('error', 'Bulk delete is Super Admin only. Request deletion on a single passage.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete ${selectedPassageIds.length} selected passage(s)?`)) return;

    setIsBulkDeleting(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/bulk-delete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ passageIds: selectedPassageIds })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Bulk delete failed');
      }

      const result = await response.json();
      setPassages((prev: any[]) => prev.filter(p => !selectedPassageIds.includes(p._id)));
      showToast('success', result.message || `${selectedPassageIds.length} passage(s) deleted successfully!`);
      setSelectedPassageIds([]);
    } catch (err) {
      console.error('Error in bulk delete:', err);
      showToast('error', err instanceof Error ? err.message : 'Failed to delete selected passages');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // Handle Unassignment Tag Inline
  const handleUnassignCategory = async (passage: Passage, categoryName: string) => {
    if (!window.confirm(`Are you sure you want to unassign this passage from ${categoryName}?`)) {
      return;
    }

    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');

      const keysToUnassign = getKeysForDisplayName(categoryName);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/unassign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          passageId: passage._id,
          categories: keysToUnassign
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to unassign');
      }

      const result = await response.json();
      
      // Update context passages state
      setPassages(prevPassages => prevPassages.map(p => 
        p._id === passage._id ? { ...p, testTypes: result.passage.testTypes } : p
      ));

      showToast('success', `Passage unassigned from ${categoryName}!`);
    } catch (err) {
      console.error('Error unassigning passage:', err);
      showToast('error', err instanceof Error ? err.message : 'Failed to unassign');
    }
  };

  // Quick Assign Handlers
  const openQuickAssign = (passage: Passage) => {
    setQuickAssignPassage(passage);
    setQuickAssignTestCats([]);
    setQuickAssignCourseCats([]);
    setQuickAssignTestSearch('');
    setQuickAssignCourseSearch('');
    setIsQuickAssignTestDropOpen(false);
    setIsQuickAssignCourseDropOpen(false);
    setShowQuickAssignModal(true);
  };

  const closeQuickAssign = () => {
    setShowQuickAssignModal(false);
    setQuickAssignPassage(null);
    setQuickAssignTestCats([]);
    setQuickAssignCourseCats([]);
  };

  const handleQuickAssign = async () => {
    if (!quickAssignPassage) return;
    const allCategories = [...quickAssignTestCats, ...quickAssignCourseCats];
    if (allCategories.length === 0) {
      showToast('error', 'Please select at least one category to assign.');
      return;
    }
    setIsQuickAssigning(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('No authentication token found');
      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/assign`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ passageId: quickAssignPassage._id, categories: allCategories })
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Failed to assign passage');
      }
      const result = await response.json();
      setPassages(prevPassages => prevPassages.map(p =>
        p._id === quickAssignPassage._id ? { ...p, testTypes: result.passage.testTypes } : p
      ));
      showToast('success', `Passage assigned to ${result.newlyAssigned?.length || allCategories.length} category(ies)!`);
      closeQuickAssign();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to assign passage');
    } finally {
      setIsQuickAssigning(false);
    }
  };

  // Export Functions
  const exportToCSV = () => {
    const headers = ['Title', 'Content', 'Assigned Categories', 'Created At'];
    const csvContent = [
      headers.join(','),
      ...filteredPassages.map(passage => [
        `"${passage.title.replace(/"/g, '""')}"`,
        `"${passage.content.replace(/"/g, '""')}"`,
        `"${getUniqueDisplayCategories(passage.testTypes).join(', ')}"`,
        `"${new Date(passage.createdAt).toLocaleDateString()}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `passages_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('success', `Exported ${filteredPassages.length} passages to CSV successfully!`);
    setShowExportOptions(false);
  };

  const exportToJSON = () => {
    const exportData = filteredPassages.map(passage => ({
      title: passage.title,
      content: passage.content,
      categories: getUniqueDisplayCategories(passage.testTypes),
      testTypes: passage.testTypes,
      _id: passage._id,
      difficulty: passage.difficulty,
      language: passage.language,
      contentHash: passage.contentHash,
      contentCreatedAt: passage.contentCreatedAt,
      contentUpdatedAt: passage.contentUpdatedAt,
      practiceSource: passage.practiceSource,
      source: passage.source,
      createdAt: passage.createdAt
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `passages_export_${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('success', `Exported ${filteredPassages.length} passages to JSON successfully!`);
    setShowExportOptions(false);
  };

  // Import Functions
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImportFile(file);
      setImportProgress(null);
    }
  };

  const handleImport = async () => {
    if (!importFile) return;

    setIsImporting(true);
    setImportProgress(null);

    try {
      const text = await importFile.text();
      let importData: any[] = [];

      try {
        const jsonData = JSON.parse(text);
        importData = Array.isArray(jsonData) ? jsonData : [jsonData];
      } catch {
        const lines = text.split('\n');
        const headers = lines[0]?.split(',').map(h => h.trim().replace(/"/g, ''));
        
        if (headers && headers.length >= 2) {
          importData = lines.slice(1).map((line) => {
            const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
            // Split tags if present in third column
            const rowCategories = values[2] ? values[2].split(';').map(c => c.trim()) : [];
            return {
              title: values[0] || '',
              content: values[1] || '',
              testTypes: rowCategories
            };
          }).filter(item => item.title && item.content);
        } else {
          throw new Error('Invalid file format');
        }
      }

      const allSelectedCategories = [...importSelectedTests, ...importSelectedCourses];

      // Call backend API to import passages with allSelectedCategories
      const response = await fetch(`${API_CONFIG.BASE_URL}/passages/bulk-import`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAccessToken() || ''}`
        },
        body: JSON.stringify({ 
          passages: importData,
          categories: allSelectedCategories
        })
      });

      const result = await response.json();

      if (response.ok) {
        setImportProgress({
          success: result.data.success,
          failed: result.data.failed,
          errors: result.data.errors
        });

        if (result.data.success > 0) {
          showToast('success', `Successfully imported ${result.data.success} passages!`);
          // Refresh the passages list in context
          fetchPassages();
        }
        if (result.data.failed > 0) {
          showToast('warning', `${result.data.failed} passages failed to import. Check the details below.`);
        }
      } else {
        throw new Error(result.message || 'Import failed');
      }

    } catch (err) {
      showToast('error', `Failed to import file: ${err instanceof Error ? err.message : 'Unknown error'}`);
      setImportProgress({
        success: 0,
        failed: 1,
        errors: [err instanceof Error ? err.message : 'Unknown error']
      });
    } finally {
      setIsImporting(false);
    }
  };

  const resetImport = () => {
    setImportFile(null);
    setImportProgress(null);
    setImportSelectedTests([]);
    setImportSelectedCourses([]);
    setIsImportTestDropOpen(false);
    setIsImportCourseDropOpen(false);
    setImportTestSearch('');
    setImportCourseSearch('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getContentPreview = (content: string) => {
    const preview = content.length > 80 ? content.substring(0, 80) + '...' : content;
    return preview;
  };

  const showToast = (type: ToastType, message: string) => {
    setToast({ show: true, type, message });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  const getConfirmationIcon = () => {
    switch (confirmationDialog.type) {
      case 'danger':
        return <FontAwesomeIcon icon={faExclamationTriangle} className="danger-icon" />;
      case 'warning':
        return <FontAwesomeIcon icon={faQuestionCircle} className="warning-icon" />;
      case 'info':
        return <FontAwesomeIcon icon={faCheckCircle} className="info-icon" />;
      default:
        return <FontAwesomeIcon icon={faQuestionCircle} className="info-icon" />;
    }
  };

  if (isLoading) {
    return (
      <div className="view-passages">
        <LoadingSpinner 
          text="Loading passages..." 
          type="dots" 
          size="medium"
        />
      </div>
    );
  }

  return (
    <div className="view-passages">
      {/* 1. Header Toolbar Card */}
      <div className="view-passages-fixed-header">
        {/* Top Row: Title & Action Buttons */}
        <div className="view-passages-header-top">
          <div className="view-passages-header-left">
            <div className="section-title-icon">
              <FontAwesomeIcon icon={faList} />
            </div>
            <div>
              <h2 className="directory-header-title">Passage Directory ({filteredPassages.length})</h2>
              <p className="directory-header-subtitle">Search, filter, and manage all assigned typing passages in repository</p>
            </div>
          </div>

          <div className="view-passages-top-actions">
            <CourseRevisionImport onApplied={fetchPassages} />
            <CourseRevisionImport mode="general" onApplied={fetchPassages} />
            <CourseRevisionImport mode="certificate" onApplied={fetchPassages} />
            <CourseRevisionImport mode="normal" onApplied={fetchPassages} />
            <button
              type="button"
              onClick={() => setShowImportModal(true)}
              className="directory-top-btn directory-import-btn"
              title="Import Passages from CSV or JSON"
            >
              <FontAwesomeIcon icon={faUpload} />
              <span>Import Passages</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExportOptions(true)}
              className="directory-top-btn directory-export-btn"
              title="Export Passages to CSV or JSON"
            >
              <FontAwesomeIcon icon={faDownload} />
              <span>Export Passages</span>
            </button>
          </div>
        </div>

        {/* Bottom Row: Search & Filters Toolbar — Aligned with AddPassage.tsx */}
        <div className="view-passages-filter-toolbar">
          {/* Search Box */}
          <div className="header-control-item search-control-item">
            <label>
              <FontAwesomeIcon icon={faSearch} />
              <span>Search Passage</span>
            </label>
            <div className="search-box-wrap">
              <FontAwesomeIcon icon={faSearch} className="search-box-icon" />
              <input
                type="text"
                placeholder="Search title or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="directory-search-input"
              />
              {searchTerm && (
                <button
                  type="button"
                  className="clear-search-x"
                  onClick={() => setSearchTerm('')}
                  title="Clear search"
                >
                  <FontAwesomeIcon icon={faTimes} />
                </button>
              )}
            </div>
          </div>

          {/* 1. Exam Test Category Custom Dropdown */}
          <div className="header-control-item dropdown-control-item">
            <label>
              <FontAwesomeIcon icon={faBullseye} className="filter-icon orange-icon" />
              <span>Filter Exam Test</span>
            </label>
            <div className="dropdown-container">
              <button
                type="button"
                className={`custom-filter-dropdown-btn ${filters.category && TEST_CATEGORIES.some(c => c.id === filters.category) ? 'has-active-val' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsTestDropdownOpen(!isTestDropdownOpen);
                  setIsCourseDropdownOpen(false);
                }}
              >
                <span className="dropdown-btn-label">
                  {filters.category && TEST_CATEGORIES.some(c => c.id === filters.category)
                    ? TEST_CATEGORIES.find(c => c.id === filters.category)?.name
                    : 'Select Exam Tests'}
                </span>
                {filters.category && TEST_CATEGORIES.some(c => c.id === filters.category) ? (
                  <span
                    className="clear-dropdown-item-x"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFilterChange('category', '');
                      setIsTestDropdownOpen(false);
                    }}
                    title="Clear filter"
                  >
                    <FontAwesomeIcon icon={faTimes} />
                  </span>
                ) : (
                  <FontAwesomeIcon icon={faChevronDown} className={`dropdown-chevron ${isTestDropdownOpen ? 'is-open' : ''}`} />
                )}
              </button>

              {isTestDropdownOpen && (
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
                    <div
                      className={`dropdown-option-row ${!filters.category ? 'is-selected' : ''}`}
                      onClick={() => {
                        handleFilterChange('category', '');
                        setIsTestDropdownOpen(false);
                      }}
                    >
                      <span className="option-title">All Exam Tests ({passages.length})</span>
                      {!filters.category && <FontAwesomeIcon icon={faCheck} className="opt-check-icon" />}
                    </div>
                    {TEST_CATEGORIES.filter(c => c.name.toLowerCase().includes(testSearchText.toLowerCase()) || c.id.toLowerCase().includes(testSearchText.toLowerCase()) || c.group.toLowerCase().includes(testSearchText.toLowerCase())).map((test) => {
                      const isSelected = filters.category === test.id;
                      return (
                        <div
                          key={test.id}
                          className={`dropdown-option-row ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => {
                            handleFilterChange('category', isSelected ? '' : test.id);
                            setIsTestDropdownOpen(false);
                          }}
                        >
                          <span className="option-title">{test.name}</span>
                          {isSelected && <FontAwesomeIcon icon={faCheck} className="opt-check-icon" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 2. Course Category Custom Dropdown */}
          <div className="header-control-item dropdown-control-item">
            <label>
              <FontAwesomeIcon icon={faGraduationCap} className="filter-icon teal-icon" />
              <span>Filter Course</span>
            </label>
            <div className="dropdown-container">
              <button
                type="button"
                className={`custom-filter-dropdown-btn ${filters.category && COURSE_CATEGORIES.some(c => c.id === filters.category) ? 'has-active-val' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsCourseDropdownOpen(!isCourseDropdownOpen);
                  setIsTestDropdownOpen(false);
                }}
              >
                <span className="dropdown-btn-label">
                  {filters.category && COURSE_CATEGORIES.some(c => c.id === filters.category)
                    ? COURSE_CATEGORIES.find(c => c.id === filters.category)?.name
                    : 'Select Courses'}
                </span>
                {filters.category && COURSE_CATEGORIES.some(c => c.id === filters.category) ? (
                  <span
                    className="clear-dropdown-item-x"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFilterChange('category', '');
                      setIsCourseDropdownOpen(false);
                    }}
                    title="Clear filter"
                  >
                    <FontAwesomeIcon icon={faTimes} />
                  </span>
                ) : (
                  <FontAwesomeIcon icon={faChevronDown} className={`dropdown-chevron ${isCourseDropdownOpen ? 'is-open' : ''}`} />
                )}
              </button>

              {isCourseDropdownOpen && (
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
                    <div
                      className={`dropdown-option-row ${!filters.category ? 'is-selected' : ''}`}
                      onClick={() => {
                        handleFilterChange('category', '');
                        setIsCourseDropdownOpen(false);
                      }}
                    >
                      <span className="option-title">All Typing Courses</span>
                      {!filters.category && <FontAwesomeIcon icon={faCheck} className="opt-check-icon" />}
                    </div>
                    {COURSE_CATEGORIES.filter(c => c.name.toLowerCase().includes(courseSearchText.toLowerCase()) || c.id.toLowerCase().includes(courseSearchText.toLowerCase())).map((course) => {
                      const isSelected = filters.category === course.id;
                      return (
                        <div
                          key={course.id}
                          className={`dropdown-option-row ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => {
                            handleFilterChange('category', isSelected ? '' : course.id);
                            setIsCourseDropdownOpen(false);
                          }}
                        >
                          <span className="option-title">{course.name}</span>
                          {isSelected && <FontAwesomeIcon icon={faCheck} className="opt-check-icon" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="header-control-item">
            <label htmlFor="passage-directory-order">Passage order</label>
            <select id="passage-directory-order" className="custom-filter-dropdown-btn" value={`${sortOptions.field}:${sortOptions.direction}`} onChange={event => {
              const [field, direction] = event.target.value.split(':');
              setSortOptions({ field: field as PassageSortField, direction: direction as 'asc' | 'desc' });
            }}>
              <option value="title:asc">Number / title: 1, 2, 3…</option>
              <option value="difficulty:asc">Easy → Medium → Hard</option>
              <option value="createdAt:desc">Newest first</option>
              <option value="wordCount:asc">Shortest first</option>
            </select>
          </div>
          {/* Bulk Delete Button */}
          <div className="header-control-item delete-control-item">
            <label style={{ visibility: 'hidden' }}>Action</label>
            <button
              onClick={handleBulkDeletePassages}
              disabled={selectedPassageIds.length === 0 || isBulkDeleting}
              className={`directory-bulk-delete-btn ${selectedPassageIds.length > 0 ? 'is-active' : ''}`}
              title="Delete Selected Passages"
            >
              <FontAwesomeIcon icon={faTrash} />
              <span>{isBulkDeleting ? 'Deleting...' : `Delete ${selectedPassageIds.length > 0 ? `(${selectedPassageIds.length})` : ''}`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Scrollable Content Area */}
      <div className="view-passages-scrollable-content">

      {/* Passages Table */}
      {currentPassages.length === 0 ? (
        <div className="no-passages-empty-state">
          <FontAwesomeIcon icon={faSearch} className="empty-icon" />
          <h4>No Passages Found</h4>
          <p>No passages match your current filter and search criteria.</p>
          {(searchTerm || filters.category) && (
            <button 
              type="button" 
              className="clear-filters-btn"
              onClick={() => {
                setSearchTerm('');
                handleFilterChange('category', '');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="passages-table-wrapper">
            <table className="passages-table">
              <thead>
                <tr>
                  <th className="select-all-th" style={{ width: '92px' }}>
                    <button
                      type="button"
                      onClick={handleSelectAllPassages}
                      className="select-all-pill-btn"
                    >
                      {isAllCurrentSelected ? 'Deselect' : 'Select All'}
                    </button>
                  </th>
                  <th style={{ width: '28%' }}>Passage Title &amp; Language</th>
                  <th>Content Preview</th>
                  <th className="action-th" style={{ width: '92px', textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {currentPassages.map((passage) => {
                  const isHindi = passage.language === 'hindi' || /[\u0900-\u097F]/.test(passage.content || '');
                  const wordCount = (passage.content || '').trim().split(/\s+/).filter(Boolean).length;
                  const isSelected = selectedPassageIds.includes(passage._id);

                  return (
                    <tr
                      key={passage._id}
                      className={isSelected ? 'row-selected' : ''}
                    >
                      <td className="checkbox-td">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectPassage(passage._id)}
                          className="row-checkbox"
                        />
                      </td>
                      <td className="title-td">
                        <div className="passage-title-group">
                          <strong className="p-title">{passage.title || 'Untitled Passage'}</strong>
                          <div className="p-meta-tags">
                            <span className={`p-lang-badge ${isHindi ? 'is-hindi' : 'is-english'}`}>
                              {isHindi ? 'Hindi' : 'English'}
                            </span>
                            <span className="p-word-count">{wordCount} words</span>
                            {passage.difficulty && <span className="p-word-count">{DIFFICULTY_LABELS[passage.difficulty]}</span>}
                            {passage.practiceSource && <span className="p-word-count">{SOURCE_LABELS[passage.practiceSource]}</span>}
                          </div>
                        </div>
                      </td>
                      <td className="content-preview-td">
                        <p className="p-content-snippet" title={passage.content}>
                          {passage.content}
                        </p>
                      </td>
                      <td className="passage-actions">
                        <button
                          onClick={() => handleEditClick(passage)}
                          className="directory-edit-btn"
                          title="Edit Passage Content"
                        >
                          <FontAwesomeIcon icon={faEdit} />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="pagination-section">
              <div className="pagination-info">
                <span>Page {currentPage} of {totalPages}</span>
              </div>

              <div className="pagination-controls">
                <button
                  onClick={handleFirstPage}
                  disabled={currentPage === 1}
                  className="pagination-button first-page"
                  title="First Page"
                >
                  <FontAwesomeIcon icon={faAngleDoubleLeft} />
                </button>
                
              <button
                  onClick={handlePrevPage}
                disabled={currentPage === 1}
                  className="pagination-button prev-page"
                  title="Previous Page"
                >
                  <FontAwesomeIcon icon={faAngleLeft} />
                </button>

                <div className="page-numbers">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`pagination-button page-number ${currentPage === pageNum ? 'active' : ''}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  className="pagination-button next-page"
                  title="Next Page"
                >
                  <FontAwesomeIcon icon={faAngleRight} />
              </button>
                
              <button
                  onClick={handleLastPage}
                disabled={currentPage === totalPages}
                  className="pagination-button last-page"
                  title="Last Page"
              >
                  <FontAwesomeIcon icon={faAngleDoubleRight} />
              </button>
              </div>

              <div className="page-jump">
                <span>Go to page:</span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  value={currentPage}
                  onChange={(e) => {
                    const page = parseInt(e.target.value);
                    if (page >= 1 && page <= totalPages) {
                      setCurrentPage(page);
                    }
                  }}
                  className="page-jump-input"
                />
                <span>of {totalPages}</span>
              </div>
            </div>
          )}
        </>
      )}
      </div>      {/* Export Options Modal */}
      {showExportOptions && (
        <div className="modal-overlay" onClick={() => setShowExportOptions(false)}>
          <div className="modal-content export-modal-modern" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-modern">
              <div className="modal-title-wrap">
                <div className="modal-icon-badge export-badge">
                  <FontAwesomeIcon icon={faDownload} />
                </div>
                <div>
                  <h3>Export Passages</h3>
                  <p>Download repository data in your preferred format</p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setShowExportOptions(false)}
                className="modal-close-icon-btn"
                title="Close"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <div className="modal-body-modern">
              <div className="export-status-banner">
                <FontAwesomeIcon icon={faCheck} />
                <span>Ready to export <strong>{filteredPassages.length} passages</strong> based on active filter criteria.</span>
              </div>
              
              <div className="export-cards-grid">
                <div className="export-format-card" onClick={exportToCSV}>
                  <div className="format-card-icon csv-icon">
                    <FontAwesomeIcon icon={faFileCsv} />
                  </div>
                  <div className="format-card-info">
                    <h4>Export as CSV (.csv)</h4>
                    <p>Best for Microsoft Excel, Google Sheets, and spreadsheet calculations.</p>
                  </div>
                  <span className="format-card-action">Download CSV →</span>
                </div>

                <div className="export-format-card" onClick={exportToJSON}>
                  <div className="format-card-icon json-icon">
                    <FontAwesomeIcon icon={faFileCode} />
                  </div>
                  <div className="format-card-info">
                    <h4>Export as JSON (.json)</h4>
                    <p>Structured backup containing full content, difficulty, language, and category mappings.</p>
                  </div>
                  <span className="format-card-action">Download JSON →</span>
                </div>
              </div>
            </div>

            <div className="modal-actions-modern">
              <button 
                type="button" 
                onClick={() => setShowExportOptions(false)}
                className="modal-secondary-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal - Compact, No Vertical Scroll, Separated Test & Course selectors */}
      {showImportModal && (
        <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
          <div className="modal-content import-modal-modern" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-modern">
              <div className="modal-title-wrap">
                <div className="modal-icon-badge import-badge">
                  <FontAwesomeIcon icon={faUpload} />
                </div>
                <div>
                  <h3>Import Passages</h3>
                  <p>Bulk upload CSV or JSON passages into repository</p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setShowImportModal(false)}
                className="modal-close-icon-btn"
                title="Close"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <div className="modal-body-modern">
              {/* File Dropzone - Compact */}
              <div 
                className={`import-dropzone ${importFile ? 'has-file' : ''}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />

                {importFile ? (
                  <div className="dropzone-file-selected">
                    <div className="selected-file-icon">
                      <FontAwesomeIcon icon={importFile.name.endsWith('.json') ? faFileCode : faFileCsv} />
                    </div>
                    <div className="selected-file-details">
                      <span className="selected-file-name">{importFile.name}</span>
                      <span className="selected-file-size">{(importFile.size / 1024).toFixed(1)} KB • Ready to import</span>
                    </div>
                    <button 
                      type="button" 
                      className="remove-file-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        resetImport();
                      }}
                      title="Remove file"
                    >
                      <FontAwesomeIcon icon={faTimes} />
                    </button>
                  </div>
                ) : (
                  <div className="dropzone-empty-prompt">
                    <div className="dropzone-upload-icon">
                      <FontAwesomeIcon icon={faUpload} />
                    </div>
                    <div className="dropzone-text-group">
                      <h4>Choose a file or click to browse</h4>
                      <p>Supports <strong>.CSV</strong> and <strong>.JSON</strong> format passages files</p>
                    </div>
                  </div>
                )}
              </div>

              {/* 2-Column Category Selector (Identical to AddPassage.tsx) */}
              <div className="import-categories-2col">
                {/* 1. Assign Exam Test Dropdown */}
                <div className="header-control-item dropdown-control-item">
                  <label>
                    <FontAwesomeIcon icon={faBullseye} className="filter-icon orange-icon" />
                    <span>Assign Exam Test (Optional)</span>
                  </label>
                  <div className="dropdown-container">
                    <button
                      type="button"
                      className={`custom-filter-dropdown-btn ${importSelectedTests.length > 0 ? 'has-active-val' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsImportTestDropOpen(!isImportTestDropOpen);
                        setIsImportCourseDropOpen(false);
                      }}
                    >
                      <span className="dropdown-btn-label">
                        {importSelectedTests.length > 0 
                          ? `${importSelectedTests.length} tests selected` 
                          : 'Select Exam Tests'}
                      </span>
                      <FontAwesomeIcon icon={faChevronDown} className={`dropdown-chevron ${isImportTestDropOpen ? 'is-open' : ''}`} />
                    </button>

                    {isImportTestDropOpen && (
                      <div className="filter-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                        <div className="dropdown-search-header">
                          <FontAwesomeIcon icon={faSearch} className="inner-search-icon" />
                          <input
                            type="text"
                            placeholder="Search exam tests..."
                            value={importTestSearch}
                            onChange={(e) => setImportTestSearch(e.target.value)}
                            autoFocus
                            className="dropdown-search-input"
                          />
                          {importTestSearch && (
                            <button type="button" className="inner-clear-btn" onClick={() => setImportTestSearch('')}>
                              <FontAwesomeIcon icon={faTimes} />
                            </button>
                          )}
                        </div>
                        <div className="dropdown-options-scroll">
                          {TEST_CATEGORIES.filter(c => c.name.toLowerCase().includes(importTestSearch.toLowerCase()) || c.id.toLowerCase().includes(importTestSearch.toLowerCase()) || c.group.toLowerCase().includes(importTestSearch.toLowerCase())).map((test) => {
                            const isChecked = importSelectedTests.includes(test.id);
                            return (
                              <div
                                key={test.id}
                                className={`dropdown-option-row ${isChecked ? 'is-selected' : ''}`}
                                onClick={() => {
                                  setImportSelectedTests(prev =>
                                    prev.includes(test.id) ? prev.filter(id => id !== test.id) : [...prev, test.id]
                                  );
                                }}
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
                    <span>Assign Course (Optional)</span>
                  </label>
                  <div className="dropdown-container">
                    <button
                      type="button"
                      className={`custom-filter-dropdown-btn ${importSelectedCourses.length > 0 ? 'has-active-val' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsImportCourseDropOpen(!isImportCourseDropOpen);
                        setIsImportTestDropOpen(false);
                      }}
                    >
                      <span className="dropdown-btn-label">
                        {importSelectedCourses.length > 0 
                          ? `${importSelectedCourses.length} courses selected` 
                          : 'Select Courses'}
                      </span>
                      <FontAwesomeIcon icon={faChevronDown} className={`dropdown-chevron ${isImportCourseDropOpen ? 'is-open' : ''}`} />
                    </button>

                    {isImportCourseDropOpen && (
                      <div className="filter-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                        <div className="dropdown-search-header">
                          <FontAwesomeIcon icon={faSearch} className="inner-search-icon" />
                          <input
                            type="text"
                            placeholder="Search courses..."
                            value={importCourseSearch}
                            onChange={(e) => setImportCourseSearch(e.target.value)}
                            autoFocus
                            className="dropdown-search-input"
                          />
                          {importCourseSearch && (
                            <button type="button" className="inner-clear-btn" onClick={() => setImportCourseSearch('')}>
                              <FontAwesomeIcon icon={faTimes} />
                            </button>
                          )}
                        </div>
                        <div className="dropdown-options-scroll">
                          {COURSE_CATEGORIES.filter(c => c.name.toLowerCase().includes(importCourseSearch.toLowerCase()) || c.id.toLowerCase().includes(importCourseSearch.toLowerCase())).map((course) => {
                            const isChecked = importSelectedCourses.includes(course.id);
                            return (
                              <div
                                key={course.id}
                                className={`dropdown-option-row ${isChecked ? 'is-selected' : ''}`}
                                onClick={() => {
                                  setImportSelectedCourses(prev =>
                                    prev.includes(course.id) ? prev.filter(id => id !== course.id) : [...prev, course.id]
                                  );
                                }}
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
              </div>

              {/* Selected Categories Tag Pills */}
              {(importSelectedTests.length > 0 || importSelectedCourses.length > 0) && (
                <div className="selected-categories-pills">
                  {importSelectedTests.map(testId => {
                    const testName = TEST_CATEGORIES.find(t => t.id === testId)?.name || testId;
                    return (
                      <span key={testId} className="category-pill-modern is-test-pill">
                        🎯 {testName}
                        <button 
                          type="button" 
                          onClick={() => setImportSelectedTests(prev => prev.filter(id => id !== testId))}
                          className="remove-pill-btn"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                  {importSelectedCourses.map(courseId => {
                    const courseName = COURSE_CATEGORIES.find(c => c.id === courseId)?.name || courseId;
                    return (
                      <span key={courseId} className="category-pill-modern is-course-pill">
                        🎓 {courseName}
                        <button 
                          type="button" 
                          onClick={() => setImportSelectedCourses(prev => prev.filter(id => id !== courseId))}
                          className="remove-pill-btn"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Import Progress / Results */}
              {importProgress && (
                <div className="import-results-card">
                  <h4>Import Summary</h4>
                  <div className="results-summary-row">
                    <div className="result-badge success-badge">
                      <FontAwesomeIcon icon={faCheck} />
                      <span>{importProgress.success} Successful</span>
                    </div>
                    <div className="result-badge failed-badge">
                      <FontAwesomeIcon icon={faTimes} />
                      <span>{importProgress.failed} Failed</span>
                    </div>
                  </div>
                  {importProgress.errors.length > 0 && (
                    <div className="error-list-wrap">
                      <h5>Errors encountered:</h5>
                      <ul>
                        {importProgress.errors.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="modal-actions-modern">
              <button 
                type="button" 
                onClick={() => setShowImportModal(false)}
                className="modal-secondary-btn"
              >
                Close
              </button>
              {importFile && (
                <button 
                  type="button" 
                  onClick={resetImport}
                  className="modal-secondary-btn"
                >
                  Reset
                </button>
              )}
              <button 
                type="button" 
                onClick={handleImport}
                disabled={!importFile || isImporting}
                className="modal-primary-btn"
              >
                {isImporting ? 'Importing...' : 'Start Import'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Confirmation Dialog */}
      {confirmationDialog.show && (
        <div className="modal-overlay">
          <div className={`modal-content confirmation-dialog ${confirmationDialog.type}`}>
            <div className="confirmation-header">
              {getConfirmationIcon()}
              <h3>{confirmationDialog.title}</h3>
            </div>
            <div className="confirmation-body">
              <p>{confirmationDialog.message}</p>
            </div>
            <div className="confirmation-actions">
              <button 
                onClick={hideConfirmationDialog} 
                className="cancel-btn"
              >
                {confirmationDialog.cancelText}
              </button>
              <button 
                onClick={executeConfirmationAction} 
                className={`confirm-btn ${confirmationDialog.type}`}
              >
                {confirmationDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Assign Modal */}
      {showQuickAssignModal && quickAssignPassage && (
        <div className="modal-overlay" onClick={closeQuickAssign}>
          <div className="modal-content quick-assign-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <div className="modal-header">
              <h3>Assign Passage to Categories</h3>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '13px', color: '#475569', marginBottom: '16px' }}>
                <strong>{quickAssignPassage.title}</strong>
              </p>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {/* Test Categories Dropdown */}
                <div style={{ flex: '1 1 220px' }}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '13px', marginBottom: '6px', color: '#0f172a' }}>Test Categories</label>
                  <div className="dropdown-container">
                    <div
                      className={`dropdown-header ${isQuickAssignTestDropOpen ? 'open' : ''}`}
                      onClick={(e) => { e.stopPropagation(); setIsQuickAssignTestDropOpen(!isQuickAssignTestDropOpen); setIsQuickAssignCourseDropOpen(false); }}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="dropdown-header-text">
                        {quickAssignTestCats.length > 0 ? `${quickAssignTestCats.length} selected` : 'Select tests'}
                      </div>
                      <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                    </div>
                    {isQuickAssignTestDropOpen && (
                      <div className="dropdown-content category-dropdown-content" style={{ display: 'block', zIndex: 1100 }}>
                        <div className="search-wrapper">
                          <input type="text" placeholder="Search tests..." value={quickAssignTestSearch}
                            onChange={(e) => setQuickAssignTestSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()} className="search-input" />
                        </div>
                        <div className="options-list" style={{ maxHeight: '160px', overflowY: 'auto' }}>
                          {TEST_CATEGORIES.filter(c => c.name.toLowerCase().includes(quickAssignTestSearch.toLowerCase()) || c.id.toLowerCase().includes(quickAssignTestSearch.toLowerCase()) || c.group.toLowerCase().includes(quickAssignTestSearch.toLowerCase())).map(cat => (
                            <div key={cat.id} className="option-item"
                              onClick={(e) => { e.stopPropagation(); setQuickAssignTestCats(prev => prev.includes(cat.name) ? prev.filter(n => n !== cat.name) : [...prev, cat.name]); }}>
                              <div className={`checkbox ${quickAssignTestCats.includes(cat.name) ? 'checked' : ''}`}>
                                {quickAssignTestCats.includes(cat.name) && <FontAwesomeIcon icon={faCheck} />}
                              </div>
                              <span className="option-name">{cat.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Course Categories Dropdown */}
                <div style={{ flex: '1 1 220px' }}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '13px', marginBottom: '6px', color: '#0f172a' }}>Course Categories</label>
                  <div className="dropdown-container">
                    <div
                      className={`dropdown-header ${isQuickAssignCourseDropOpen ? 'open' : ''}`}
                      onClick={(e) => { e.stopPropagation(); setIsQuickAssignCourseDropOpen(!isQuickAssignCourseDropOpen); setIsQuickAssignTestDropOpen(false); }}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="dropdown-header-text">
                        {quickAssignCourseCats.length > 0 ? `${quickAssignCourseCats.length} selected` : 'Select courses'}
                      </div>
                      <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                    </div>
                    {isQuickAssignCourseDropOpen && (
                      <div className="dropdown-content category-dropdown-content" style={{ display: 'block', zIndex: 1100 }}>
                        <div className="search-wrapper">
                          <input type="text" placeholder="Search courses..." value={quickAssignCourseSearch}
                            onChange={(e) => setQuickAssignCourseSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()} className="search-input" />
                        </div>
                        <div className="options-list" style={{ maxHeight: '160px', overflowY: 'auto' }}>
                          {COURSE_CATEGORIES.filter(c => c.name.toLowerCase().includes(quickAssignCourseSearch.toLowerCase()) || c.id.toLowerCase().includes(quickAssignCourseSearch.toLowerCase())).map(cat => (
                            <div key={cat.id} className="option-item"
                              onClick={(e) => { e.stopPropagation(); setQuickAssignCourseCats(prev => prev.includes(cat.name) ? prev.filter(n => n !== cat.name) : [...prev, cat.name]); }}>
                              <div className={`checkbox ${quickAssignCourseCats.includes(cat.name) ? 'checked' : ''}`}>
                                {quickAssignCourseCats.includes(cat.name) && <FontAwesomeIcon icon={faCheck} />}
                              </div>
                              <span className="option-name">{cat.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Selected Pills */}
              {([...quickAssignTestCats, ...quickAssignCourseCats]).length > 0 && (
                <div style={{ marginTop: '12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {[...quickAssignTestCats, ...quickAssignCourseCats].map(name => (
                    <span key={name} style={{ background: '#eff6ff', color: '#1e3a8a', border: '1px solid #bfdbfe', padding: '3px 10px', borderRadius: '12px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                      {name}
                      <button type="button"
                        onClick={() => { setQuickAssignTestCats(p => p.filter(n => n !== name)); setQuickAssignCourseCats(p => p.filter(n => n !== name)); }}
                        style={{ background: 'transparent', border: 'none', color: '#dc2626', cursor: 'pointer', padding: 0, fontSize: '11px', fontWeight: 'bold', lineHeight: 1 }}>×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button onClick={closeQuickAssign} className="cancel-btn">Cancel</button>
              <button
                onClick={handleQuickAssign}
                disabled={isQuickAssigning || (quickAssignTestCats.length === 0 && quickAssignCourseCats.length === 0)}
                className="import-action-btn"
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <FontAwesomeIcon icon={faLink} />
                {isQuickAssigning ? 'Assigning...' : 'Assign Passage'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast.show && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={hideToast}
        />
      )}
    </div>
  );
};

export default ViewPassages;

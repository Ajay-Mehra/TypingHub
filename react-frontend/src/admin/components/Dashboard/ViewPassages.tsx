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
  faLink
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
  action: (() => void) | null;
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
  field: 'title' | 'content' | 'createdAt' | 'wordCount';
  direction: 'asc' | 'desc';
}

const CATEGORY_DISPLAY_NAMES: { [key: string]: string } = {
  'create-test': 'Create Test',
  'typing-test': 'Typing Test',
  'ssc-cgl': 'SSC CGL',
  'ssc-chsl': 'SSC CHSL',
  'rrb-ntpc': 'RRB NTPC',
  'junior-assistant': 'Junior Assistant',
  'superintendent': 'Superintendent',
  'junior-court-assistant': 'Junior Court Assistant',
  'certificate-test': 'Certificate Test',
  'up-police': 'UP Police',
  'bihar-police': 'Bihar Police',
  'aiims-crc': 'AIIMS CRC',
  'allahabad-high-court': 'Allahabad High Court',
  'kvs-nvs': 'KVS / NVS (LDC / JSA)',
  'delhi-police-hcm': 'Delhi Police HCM',
  'epfo-ssa': 'EPFO SSA',
  'rsmssb-ldc': 'RSSB / RSMSSB LDC (Rajasthan)',
  'upsssc-ja': 'UPSSSC Junior Assistant (UP)',
  'mp-cpct': 'MP PEB / CPCT (MP)',
  'psssb-clerk': 'Punjab SSSC / PSSSB Clerk',
  'district-court': 'District Court Legal Typing',
  'supreme-court-jca': 'Supreme Court JCA',
  'delhi-high-court': 'Delhi High Court (DHC)',
  'patna-high-court': 'Patna High Court',
  'rajasthan-high-court': 'Rajasthan High Court (RHC)',
  'punjab-haryana-high-court': 'Punjab & Haryana High Court (PHHC)',
  'mp-high-court': 'MP High Court (MPH)',
  'bombay-high-court': 'Bombay High Court (BHC)',
  'ssc-cgl-course': 'SSC CGL Course',
  'ssc-chsl-course': 'SSC CHSL Course',
  'rrb-ntpc-course': 'RRB NTPC Course',
  'junior-assistant-course': 'Junior Assistant Course',
  'superintendent-course': 'Superintendent Course',
  'junior-court-assistant-course': 'Junior Court Assistant Course',
  'up-police-course': 'UP Police Course',
  'bihar-police-course': 'Bihar Police Course',
  'aiims-crc-course': 'AIIMS CRC Course',
  'allahabad-high-court-course': 'Allahabad High Court Course',
  'complete-typing-course': 'Complete Typing Course',
  'complete-typing': 'Complete Typing Course'
};

// Mirrors backend courseMapping — course id -> kebab-case equivalent stored alongside
const COURSE_MAPPING: { [courseId: string]: string } = {
  'ssc-cgl-course': 'ssc-cgl',
  'ssc-chsl-course': 'ssc-chsl',
  'rrb-ntpc-course': 'rrb-ntpc',
  'junior-assistant-course': 'junior-assistant',
  'superintendent-course': 'superintendent',
  'junior-court-assistant-course': 'junior-court-assistant',
  'up-police-course': 'up-police',
  'bihar-police-course': 'bihar-police',
  'aiims-crc-course': 'aiims-crc',
  'allahabad-high-court-course': 'allahabad-high-court',
  'complete-typing-course': 'complete-typing'
};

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

const getUniqueDisplayCategories = (testTypes: string[] | undefined) => {
  if (!testTypes || !Array.isArray(testTypes)) return [];
  const displayNames = testTypes.map(cat => CATEGORY_DISPLAY_NAMES[cat] || cat);
  return Array.from(new Set(displayNames));
};

const getKeysForDisplayName = (displayName: string) => {
  const keys = Object.keys(CATEGORY_DISPLAY_NAMES).filter(k => CATEGORY_DISPLAY_NAMES[k] === displayName);
  return Array.from(new Set([...keys, displayName]));
};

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
  const [pageSize, setPageSize] = useState(10);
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
  
  // Import Category Selection States
  const [importCategories, setImportCategories] = useState<string[]>([]);
  const [isImportDropdownOpen, setIsImportDropdownOpen] = useState(false);
  const [importCategorySearch, setImportCategorySearch] = useState('');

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
    field: 'createdAt',
    direction: 'desc'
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

        // Apply Category filter — direct ID + kebab equivalent + display name matching
        if (filters.category) {
          const catId = filters.category;
          const kebabEquivalent = COURSE_MAPPING[catId]; // e.g., 'ssc-cgl-course' -> 'ssc-cgl'
          const displayName = CATEGORY_DISPLAY_NAMES[catId]; // e.g., 'SSC CGL Course'
          filtered = filtered.filter(passage =>
            passage.testTypes && passage.testTypes.some((t: string) =>
              t === catId || t === kebabEquivalent || t === displayName
            )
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
          let aValue: any = a[sortOptions.field];
          let bValue: any = b[sortOptions.field];

          if (sortOptions.field === 'wordCount') {
            aValue = aValue || 0;
            bValue = bValue || 0;
          } else if (sortOptions.field === 'createdAt') {
            aValue = new Date(aValue).getTime();
            bValue = new Date(bValue).getTime();
          } else {
            aValue = String(aValue || '').toLowerCase();
            bValue = String(bValue || '').toLowerCase();
          }

          if (sortOptions.direction === 'asc') {
            return aValue > bValue ? 1 : -1;
          } else {
            return aValue < bValue ? 1 : -1;
          }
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
        setIsImportDropdownOpen(false);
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

  const executeConfirmationAction = () => {
    if (confirmationDialog.action) {
      confirmationDialog.action();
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
        action: () => {
          addDeleteRequest({
            itemId: passage._id,
            type: 'passage',
            itemName: passage.title
          });
          showToast('success', 'Deletion request submitted successfully!');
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

      // Call backend API to import passages with importCategories
      const response = await fetch('/api/passages/bulk-import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAccessToken() || ''}`
        },
        body: JSON.stringify({ 
          passages: importData,
          categories: importCategories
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
    setImportCategories([]);
    setImportCategorySearch('');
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

  const handleImportCategoryToggle = (categoryName: string) => {
    setImportCategories(prev => {
      if (prev.includes(categoryName)) {
        return prev.filter(name => name !== categoryName);
      } else {
        return [...prev, categoryName];
      }
    });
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

  const filteredImportCourseCategories = COURSE_CATEGORIES.filter(cat => 
    cat.name.toLowerCase().includes(importCategorySearch.toLowerCase())
  );
  
  const filteredImportTestCategories = TEST_CATEGORIES.filter(cat => 
    cat.name.toLowerCase().includes(importCategorySearch.toLowerCase())
  );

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
      <div className="view-passages-fixed-header">
        <div className="view-passages-header">
          <div className="view-passages-header-left">
            <div className="section-title-icon">
              <FontAwesomeIcon icon={faList} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>View Passages ({filteredPassages.length})</h2>
              <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#64748b' }}>Browse, edit, and manage all assigned passages</p>
            </div>
          </div>
          
          <div className="view-passages-header-right" style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', flexWrap: 'nowrap' }}>
            {/* 1. Page Size Selector (Leftmost) */}
            <div className="header-control-item">
              <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                Show Passages
              </label>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="page-size-select-btn"
                style={{ height: '32px', padding: '0 8px', fontSize: '12px', fontWeight: 400, cursor: 'pointer', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a' }}
                title="Passages per page"
              >
                {pageSizeOptions.map(size => (
                  <option key={size} value={size}>
                    {size} per page
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Header Course Category Dropdown */}
            <div className="header-category-dropdown">
              <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                Select Mock Course
              </label>
              <div className="dropdown-container">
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
                    {filters.category && COURSE_CATEGORIES.some(c => c.id === filters.category)
                      ? COURSE_CATEGORIES.find(c => c.id === filters.category)?.name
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
                        className={`option-item ${!filters.category ? 'selected' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFilterChange('category', '');
                          setIsCourseDropdownOpen(false);
                        }}
                      >
                        <span className="option-name" style={{ fontWeight: 400 }}>All Courses</span>
                      </div>
                      {COURSE_CATEGORIES.filter(c => c.name.toLowerCase().includes(courseSearchText.toLowerCase())).map((category) => (
                        <div 
                          key={category.id} 
                          className={`option-item ${filters.category === category.id ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFilterChange('category', filters.category === category.id ? '' : category.id);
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

            {/* 3. Header Test Category Dropdown */}
            <div className="header-category-dropdown">
              <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>
                Select Test Categories
              </label>
              <div className="dropdown-container">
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
                    {filters.category && TEST_CATEGORIES.some(c => c.id === filters.category)
                      ? TEST_CATEGORIES.find(c => c.id === filters.category)?.name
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
                        className={`option-item ${!filters.category ? 'selected' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFilterChange('category', '');
                          setIsTestDropdownOpen(false);
                        }}
                      >
                        <span className="option-name" style={{ fontWeight: 400 }}>All Tests</span>
                      </div>
                      {TEST_CATEGORIES.filter(c => c.name.toLowerCase().includes(testSearchText.toLowerCase())).map((category) => (
                        <div 
                          key={category.id} 
                          className={`option-item ${filters.category === category.id ? 'selected' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFilterChange('category', filters.category === category.id ? '' : category.id);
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

            {/* 4. Import Button */}
            <div className="header-control-item">
              <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>
                Action
              </label>
              <button
                onClick={() => setShowImportModal(true)}
                className="import-btn header-btn-same-height"
                title="Import Passages"
                style={{ height: '32px', fontSize: '12px', fontWeight: 400 }}
              >
                <FontAwesomeIcon icon={faUpload} />
                Import
              </button>
            </div>

            {/* 5. Export Button */}
            <div className="header-control-item">
              <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>
                Action
              </label>
              <button
                onClick={() => setShowExportOptions(true)}
                className="export-btn header-btn-same-height"
                title="Export Passages"
                style={{ height: '32px', fontSize: '12px', fontWeight: 400 }}
              >
                <FontAwesomeIcon icon={faDownload} />
                Export
              </button>
            </div>

            {/* 6. Delete Selected Button (ALWAYS SHOWN) */}
            <div className="header-control-item">
              <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>
                Action
              </label>
              <button
                onClick={handleBulkDeletePassages}
                disabled={selectedPassageIds.length === 0 || isBulkDeleting}
                className="delete-btn-header header-btn-same-height"
                style={{
                  height: '32px',
                  fontSize: '12px',
                  background: selectedPassageIds.length > 0 ? '#ef4444' : '#f1f5f9',
                  color: selectedPassageIds.length > 0 ? '#ffffff' : '#94a3b8',
                  border: selectedPassageIds.length > 0 ? '1px solid #ef4444' : '1px solid #cbd5e1',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 400,
                  cursor: selectedPassageIds.length > 0 ? 'pointer' : 'not-allowed'
                }}
                title="Delete Selected Passages"
              >
                <FontAwesomeIcon icon={faTrash} />
                {isBulkDeleting ? 'Deleting...' : `Delete Selected ${selectedPassageIds.length > 0 ? `(${selectedPassageIds.length})` : ''}`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="view-passages-scrollable-content">

      {/* Passages Table */}
      {currentPassages.length === 0 ? (
        <div className="no-passages">
          <p>No passages available</p>
        </div>
      ) : (
        <>
          <div className="passages-table-wrapper" style={{ border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden', background: '#ffffff' }}>
            <table className="passages-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                  <th style={{ textAlign: 'left', padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
                      <button
                        type="button"
                        onClick={handleSelectAllPassages}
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
                        {isAllCurrentSelected ? 'Deselect All' : 'Select All'}
                      </button>
                      <span style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>Title & Content Preview</span>
                    </div>
                  </th>
                  <th style={{ width: '90px', textAlign: 'center', padding: '12px 16px' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {currentPassages.map((passage) => (
                  <tr
                    key={passage._id}
                    style={{ background: selectedPassageIds.includes(passage._id) ? '#eff6ff' : undefined }}
                  >
                    <td style={{ textAlign: 'left', padding: '10px 16px', overflow: 'hidden' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '22px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                        <input
                          type="checkbox"
                          checked={selectedPassageIds.includes(passage._id)}
                          onChange={() => handleToggleSelectPassage(passage._id)}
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
                        onClick={() => handleEditClick(passage)}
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
                ))}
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
      </div>

      {/* Export Options Modal */}
      {showExportOptions && (
        <div className="modal-overlay">
          <div className="modal-content export-modal">
            <div className="modal-header">
              <h3>Export Passages</h3>
            </div>
            <div className="modal-body">
              <p>Choose export format for {filteredPassages.length} passages:</p>
              <div className="export-options">
                <button onClick={exportToCSV} className="export-option">
                  <FontAwesomeIcon icon={faFileCsv} />
                  <span>Export as CSV</span>
                  <small>Compatible with Excel and other spreadsheet applications</small>
                </button>
                <button onClick={exportToJSON} className="export-option">
                  <FontAwesomeIcon icon={faFileCode} />
                  <span>Export as JSON</span>
                  <small>Structured data format for developers</small>
                </button>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                onClick={() => setShowExportOptions(false)}
                className="cancel-btn"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="modal-overlay">
          <div className="modal-content import-modal" style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <h3>Import Passages</h3>
            </div>
            <div className="modal-body">
              <div className="import-section">
                <h4>Select File</h4>
                <p>Supported formats: CSV, JSON</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileSelect}
                  className="file-input"
                />
                {importFile && (
                  <div className="file-info">
                    <FontAwesomeIcon icon={faCheck} />
                    <span>{importFile.name} ({(importFile.size / 1024).toFixed(1)} KB)</span>
                  </div>
                )}
              </div>

              {/* Category selector for auto-assignments during import */}
              <div className="assign-passage" style={{ padding: 0, minHeight: 'auto', marginTop: '16px', marginBottom: '16px' }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: '8px', fontSize: '13px' }}>
                  Auto-Assign Categories to Imported Passages (Optional)
                </label>
                <div className="dropdown-container">
                  <div 
                    className={`dropdown-header ${isImportDropdownOpen ? 'open' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsImportDropdownOpen(!isImportDropdownOpen);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="dropdown-header-text">
                      {importCategories.length > 0 
                        ? `${importCategories.length} categories selected` 
                        : 'Select categories'}
                    </div>
                    <FontAwesomeIcon icon={faChevronDown} className="dropdown-arrow" />
                  </div>
                  
                  {isImportDropdownOpen && (
                    <div className="dropdown-content category-dropdown-content" style={{ display: 'block', zIndex: 1000 }}>
                      <div className="search-wrapper">
                        <input
                          type="text"
                          placeholder="Search categories..."
                          value={importCategorySearch}
                          onChange={(e) => setImportCategorySearch(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="search-input"
                        />
                      </div>
                      <div className="options-list" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                        <div className="optgroup-label" style={{ padding: '6px 8px', fontWeight: 'bold', fontSize: '11px', background: '#f8fafc', color: '#64748b' }}>Test Categories</div>
                        {filteredImportTestCategories.map((category) => (
                          <div 
                            key={category.id} 
                            className="option-item"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleImportCategoryToggle(category.name);
                            }}
                          >
                            <div className={`checkbox ${importCategories.includes(category.name) ? 'checked' : ''}`}>
                              {importCategories.includes(category.name) && (
                                <FontAwesomeIcon icon={faCheck} />
                              )}
                            </div>
                            <span className="option-name">{category.name}</span>
                          </div>
                        ))}

                        <div className="optgroup-label" style={{ padding: '6px 8px', fontWeight: 'bold', fontSize: '11px', background: '#f8fafc', color: '#64748b' }}>Course Categories</div>
                        {filteredImportCourseCategories.map((category) => (
                          <div 
                            key={category.id} 
                            className="option-item"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleImportCategoryToggle(category.name);
                            }}
                          >
                            <div className={`checkbox ${importCategories.includes(category.name) ? 'checked' : ''}`}>
                              {importCategories.includes(category.name) && (
                                <FontAwesomeIcon icon={faCheck} />
                              )}
                            </div>
                            <span className="option-name">{category.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {importCategories.length > 0 && (
                  <div className="selected-categories-pills" style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {importCategories.map(catName => (
                      <span 
                        key={catName} 
                        className="category-pill" 
                        style={{
                          background: '#eff6ff',
                          color: '#1e3a8a',
                          border: '1px solid #bfdbfe',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '11px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontWeight: 600
                        }}
                      >
                        {catName}
                        <button 
                          type="button"
                          onClick={() => handleImportCategoryToggle(catName)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#dc2626',
                            cursor: 'pointer',
                            padding: 0,
                            fontSize: '10px',
                            fontWeight: 'bold',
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

              {importProgress && (
                <div className="import-results">
                  <h4>Import Results</h4>
                  <div className="results-summary">
                    <div className="result-item success">
                      <FontAwesomeIcon icon={faCheck} />
                      <span>{importProgress.success} successful</span>
                    </div>
                    <div className="result-item failed">
                      <FontAwesomeIcon icon={faTimes} />
                      <span>{importProgress.failed} failed</span>
                    </div>
                  </div>
                  {importProgress.errors.length > 0 && (
                    <div className="error-list">
                      <h5>Errors:</h5>
                      <ul>
                        {importProgress.errors.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

            <div className="modal-actions">
                <button 
                  onClick={() => setShowImportModal(false)}
                  className="cancel-btn"
                >
                  Close
                </button>
                <button 
                  onClick={resetImport}
                  className="reset-btn"
                >
                  Reset
                </button>
                <button 
                  onClick={handleImport}
                  disabled={!importFile || isImporting}
                  className="import-action-btn"
                >
                  {isImporting ? 'Importing...' : 'Import Passages'}
                </button>
              </div>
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
                          {TEST_CATEGORIES.filter(c => c.name.toLowerCase().includes(quickAssignTestSearch.toLowerCase())).map(cat => (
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
                          {COURSE_CATEGORIES.filter(c => c.name.toLowerCase().includes(quickAssignCourseSearch.toLowerCase())).map(cat => (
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
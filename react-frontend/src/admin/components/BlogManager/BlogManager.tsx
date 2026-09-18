import React, { useEffect, useState, useRef, ChangeEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faNewspaper,
  faPlus,
  faEdit,
  faTrash,
  faTimes,
  faImage,
  faTags,
  faClock,
  faEye,
  faUser,
  faChevronLeft,
  faChevronRight,
  faSpinner,
  faStar,
  faSearch,
  faChartBar,
  faUndo,
  faCheckCircle,
  faComments,
  faBroom,
  faFolderPlus
} from '@fortawesome/free-solid-svg-icons';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { 
  wordModules, 
  FontStyle, 
  SizeStyle, 
  LineHeight, 
  TEXT_PALETTE, 
  HIGHLIGHT_PALETTE, 
  SPECIAL_CHARS,
  insertTableGrid
} from './quillWordSetup';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import './BlogManager.css';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import { deleteDirectlyOrRequest } from '../../utils/contentDeletion';

const parseTagList = (raw: string): string[] =>
  raw.split(',').map((tag) => tag.trim()).filter((tag) => tag.length > 0);

const isEmptyHtml = (html?: string): boolean => {
  const text = (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return !text;
};

const toDatetimeLocal = (iso?: string): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const mediaUrl = (src?: string): string => {
  if (!src) return '';
  if (/^(https?:|data:|blob:)/i.test(src)) return src;
  const origin = API_CONFIG.STATIC_URL.replace(/\/uploads\/?$/, '');
  return `${origin}${src.startsWith('/') ? src : `/${src}`}`;
};

const clickRibbonControl = (selector: string) => {
  const el = document.querySelector(`#word-ribbon-toolbar ${selector}`) as HTMLElement | null;
  el?.click();
};

const setRibbonSelect = (selector: string, value: string) => {
  const el = document.querySelector(`#word-ribbon-toolbar ${selector}`) as HTMLSelectElement | null;
  if (!el) return;
  el.value = value;
  el.dispatchEvent(new Event('change', { bubbles: true }));
};

// Quill registration, table module, toolbar and handlers all live in
// quillWordSetup.ts — imported above for its side effects and wordModules.

interface Comment {
  _id: string;
  user: string;
  email?: string;
  text: string;
  date: string;
  approved: boolean;
}

interface Blog {
  _id: string;
  title: string;
  content: string;
  image?: string;
  category: string;
  tags: string[];
  readTime: number;
  views: number;
  likes: number;
  author: string;
  status: string;
  featured: boolean;
  trashed: boolean;
  trashedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  publishedAt?: string;
  comments?: Comment[];
  createdAt: string;
  updatedAt: string;
  slug?: string;
}

interface BlogCategory {
  _id: string;
  id: string;
  name: string;
  isDefault: boolean;
}

interface AnalyticsSummary {
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
  trashedBlogs: number;
  featuredBlogs: number;
  totalViews: number;
  totalLikes: number;
  topBlogs: { _id: string; title: string; slug: string; views: number; likes: number }[];
}

const BlogManager: React.FC = () => {
  const { user } = useAuth();
  const superAdmin = isSuperAdminUser(user);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Blog>>({
    category: 'typing-tips',
    tags: [],
    author: 'TypingHub',
    status: 'published',
    featured: false,
    metaTitle: '',
    metaDescription: '',
    ogImage: '',
    publishedAt: '',
    slug: '',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const blogsPerPage = 10;
  const [toast, setToast] = useState<{ show: boolean; type: ToastType; message: string }>({ show: false, type: 'info', message: '' });
  const [tagsInput, setTagsInput] = useState('');

  // New states
  const [adminSearch, setAdminSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBlogs, setSelectedBlogs] = useState<Set<string>>(new Set());
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [commentsModal, setCommentsModal] = useState<Blog | null>(null);
  const [showTrash, setShowTrash] = useState(false);
  const [formTab, setFormTab] = useState<'basic' | 'media' | 'seo'>('basic');
  const [previewLightboxUrl, setPreviewLightboxUrl] = useState<string | null>(null);
  const [commentFilterTab, setCommentFilterTab] = useState<'all' | 'pending' | 'approved'>('all');
  const [showCommentsCenter, setShowCommentsCenter] = useState(false);
  const [commentsCenterSearch, setCommentsCenterSearch] = useState('');
  const [commentsCenterPage, setCommentsCenterPage] = useState(1);
  const [editorRibbonTab, setEditorRibbonTab] = useState<'home' | 'insert' | 'layout' | 'view'>('home');

  // Dynamic categories
  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const quillRef = useRef<ReactQuill>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const [floatingMenu, setFloatingMenu] = useState<{
    visible: boolean;
    top: number;
    left: number;
    isContextMenu?: boolean;
  } | null>(null);

  const defaultCategories = [
    { id: 'typing-tips', name: 'Typing Tips & Tricks' },
    { id: 'speed-accuracy', name: 'Speed & Accuracy' },
    { id: 'learn-typing', name: 'Learn Typing' },
    { id: 'practice-drills', name: 'Practice & Drills' },
    { id: 'test-exam-guide', name: 'Test & Exam Guide' },
    { id: 'motivation-challenges', name: 'Motivation & Challenges' }
  ];

  const statusOptions = [
    { id: 'draft', name: 'Draft' },
    { id: 'published', name: 'Published' },
    { id: 'archived', name: 'Archived' }
  ];

  const fetchBlogs = async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    setError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };
      const loadPage = async (page: number) => {
        let url = `${API_CONFIG.BASE_URL}/blogs?includeTrash=true&limit=100&page=${page}&status=${encodeURIComponent(statusFilter)}`;
        if (adminSearch) url += `&search=${encodeURIComponent(adminSearch)}`;
        const response = await fetch(url, { headers });
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `Failed to fetch blogs (${response.status})`);
        }
        return response.json();
      };

      const first = await loadPage(1);
      const collected = [...(first.blogs || [])];
      const totalPages = Math.max(1, Number(first.totalPages) || 1);
      for (let page = 2; page <= Math.min(totalPages, 20); page++) {
        const chunk = await loadPage(page);
        collected.push(...(chunk.blogs || []));
      }
      setBlogs(collected);
      setError(null);
    } catch (err: any) {
      console.error('Error fetching blogs:', err);
      setError(err.message || 'Failed to load blogs');
    } finally {
      if (isInitial) setInitialLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const token = getAccessToken();
      if (!token) return;
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/analytics/summary`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setAnalytics(await response.json());
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/categories`);
      if (response.ok) {
        setBlogCategories(await response.json());
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const token = getAccessToken();
      if (!token) return;
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/categories`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: newCategoryName.trim() })
      });
      if (response.ok) {
        setNewCategoryName('');
        fetchCategories();
        showToast('success', 'Category added');
      } else {
        const data = await response.json();
        showToast('error', data.message || 'Failed to add category');
      }
    } catch (err) {
      showToast('error', 'Failed to add category');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm('Delete this category? Posts that still use it must be moved first.')) return;
    try {
      const token = getAccessToken();
      if (!token) return;
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        fetchCategories();
        showToast('success', 'Category deleted');
      } else {
        const data = await response.json();
        showToast('error', data.message || 'Failed to delete');
      }
    } catch (err) {
      showToast('error', 'Failed to delete category');
    }
  };

  const handlePreviewDraft = () => {
    const previewData = {
      title: form.title || 'Untitled Blog',
      content: form.content || '',
      category: form.category || 'typing-tips',
      tags: form.tags || [],
      image: form.image || '',
      ogImage: form.ogImage || form.image || '',
      author: form.author || 'TypingHub Editorial',
      readTime: Number(form.readTime) || 0,
      createdAt: new Date().toISOString(),
      views: 0,
      likes: 0
    };
    localStorage.setItem('draft_blog_preview', JSON.stringify(previewData));
    window.open('/blog/preview?preview=true', '_blank');
  };

  useEffect(() => {
    fetchAnalytics();
    fetchCategories();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchBlogs(blogs.length === 0 && !adminSearch);
    }, adminSearch ? 280 : 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminSearch, statusFilter]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTagsInput(e.target.value);
  };

  const handleContentChange = (value: string) => {
    setForm({ ...form, content: value });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageUploading(true);
      try {
        const token = getAccessToken();
        if (!token) throw new Error('Authentication required');

        const formData = new FormData();
        formData.append('image', e.target.files[0]);

        const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/upload-image`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || 'Failed to upload image');
        }

        const data = await response.json();
        setForm(f => ({ ...f, image: data.url }));
        setFormError(null);
      } catch (err: any) {
        console.error('Error uploading image:', err);
        setFormError(err.message || 'Failed to upload image');
      } finally {
        setImageUploading(false);
      }
    }
  };

  const showToast = (type: ToastType, message: string) => {
    setToast({ show: true, type, message });
  };
  const hideToast = () => {
    setToast(prev => ({ ...prev, show: false }));
  };

  const handleCleanSpaces = () => {
    if (!form.content) return;
    const cleaned = form.content
      .replace(/(&nbsp;){2,}/g, '&nbsp; ')
      .replace(/[ \t]{2,}/g, ' ');
    setForm(prev => ({ ...prev, content: cleaned }));
    showToast('success', 'Extra double spaces cleaned successfully!');
  };

  useEffect(() => {
    const container = editorContainerRef.current;
    if (!container) return;

    const handleSelection = () => {
      const quill = quillRef.current?.getEditor();
      if (!quill) return;
      const range = quill.getSelection();
      if (range && range.length > 0) {
        const bounds = quill.getBounds(range.index, range.length);
        if (bounds) {
          const top = Math.max(10, bounds.top - 48);
          const left = Math.max(10, Math.min(bounds.left, container.clientWidth - 390));
          setFloatingMenu({
            visible: true,
            top,
            left,
            isContextMenu: false
          });
          return;
        }
      }
      setFloatingMenu((prev) => (prev?.isContextMenu ? prev : null));
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      const rect = container.getBoundingClientRect();
      const top = Math.max(10, e.clientY - rect.top);
      const left = Math.max(10, Math.min(e.clientX - rect.left, container.clientWidth - 260));
      setFloatingMenu({
        visible: true,
        top,
        left,
        isContextMenu: true
      });
    };

    const handleDocumentClick = (e: MouseEvent) => {
      if (container && !container.contains(e.target as Node)) {
        setFloatingMenu(null);
      }
    };

    const editorElem = container.querySelector('.ql-editor');
    if (editorElem) {
      editorElem.addEventListener('mouseup', handleSelection);
      editorElem.addEventListener('keyup', handleSelection);
      editorElem.addEventListener('contextmenu', handleContextMenu as any);
    }
    document.addEventListener('mousedown', handleDocumentClick);

    return () => {
      if (editorElem) {
        editorElem.removeEventListener('mouseup', handleSelection);
        editorElem.removeEventListener('keyup', handleSelection);
        editorElem.removeEventListener('contextmenu', handleContextMenu as any);
      }
      document.removeEventListener('mousedown', handleDocumentClick);
    };
  }, [form.content]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const submitData: Record<string, unknown> = {
        ...form,
        tags: parseTagList(tagsInput),
        ogImage: form.ogImage || form.image || ''
      };
      if (!form.title?.trim()) {
        throw new Error('Title is required');
      }
      if (isEmptyHtml(form.content)) {
        throw new Error('Write some article content before saving');
      }
      if (!submitData.readTime && submitData.content) {
        const plainText = String(submitData.content).replace(/<[^>]+>/g, '');
        submitData.readTime = Math.ceil(plainText.split(/\s+/).length / 200);
      }
      if (form.publishedAt) {
        const scheduled = new Date(form.publishedAt);
        submitData.publishedAt = Number.isNaN(scheduled.getTime()) ? undefined : scheduled.toISOString();
      } else {
        delete submitData.publishedAt;
      }
      if (typeof submitData.slug === 'string') {
        submitData.slug = submitData.slug.trim();
        if (!submitData.slug) delete submitData.slug;
      }

      const response = await fetch(
        editingId ? `${API_CONFIG.BASE_URL}/blogs/${editingId}` : `${API_CONFIG.BASE_URL}/blogs`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(submitData)
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to ${editingId ? 'update' : 'create'} blog`);
      }

      showToast('success', `Blog ${editingId ? 'updated' : 'created'} successfully!`);
      fetchBlogs();
      fetchAnalytics();
      resetForm();
    } catch (err: any) {
      console.error('Error saving blog:', err);
      setFormError(err.message || 'Failed to save blog');
      showToast('error', err.message || 'Failed to save blog');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({
      category: 'typing-tips', tags: [], author: 'TypingHub', status: 'published',
      featured: false, metaTitle: '', metaDescription: '', ogImage: '', publishedAt: '', slug: ''
    });
    setTagsInput('');
    setEditingId(null);
    setShowForm(false);
    setFormError(null);
    setFormTab('basic');
  };

  const decodeHtml = (html: string): string => {
    if (!html) return '';
    let text = html;
    if (text.includes('&lt;') || text.includes('&gt;')) {
      const textarea = document.createElement('textarea');
      textarea.innerHTML = text;
      text = textarea.value;
    }
    return text;
  };

  const getExcerpt = (html: string): string => {
    if (!html) return '';
    const decoded = decodeHtml(html);
    const stripped = decoded.replace(/<[^>]+>/g, '');
    const cleaned = stripped.replace(/[\s\u00a0]+/g, ' ').trim();
    if (cleaned.length > 140) {
      return cleaned.substring(0, 140) + '...';
    }
    return cleaned;
  };

  const handleEdit = (blog: Blog) => {
    setForm({
      title: blog.title,
      content: decodeHtml(blog.content),
      image: blog.image,
      category: blog.category,
      tags: blog.tags,
      readTime: blog.readTime,
      author: blog.author,
      status: blog.status,
      featured: blog.featured || false,
      metaTitle: blog.metaTitle || '',
      metaDescription: blog.metaDescription || '',
      ogImage: blog.ogImage || '',
      publishedAt: toDatetimeLocal(blog.publishedAt),
      slug: blog.slug || '',
    });
    setTagsInput((blog.tags || []).join(', '));
    setEditingId(blog._id);
    setShowForm(true);
    setFormTab('basic');
    setFormError(null);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Move this blog to trash?')) return;
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to delete blog');

      showToast('success', 'Blog moved to trash');
      fetchBlogs();
      fetchAnalytics();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete blog');
    }
  };

  const handleRestore = async (id: string) => {
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${id}/restore`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to restore');
      showToast('success', 'Blog restored');
      fetchBlogs();
      fetchAnalytics();
    } catch (err: any) {
      showToast('error', err.message || 'Failed to restore');
    }
  };

  const handlePermanentDelete = async (id: string) => {
    const blog = blogs.find(b => b._id === id);
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'blog',
        itemId: id,
        itemName: blog?.title || 'Blog',
        confirmMessage: 'Permanently delete this blog? This cannot be undone!',
        executeDelete: async () => {
          const token = getAccessToken();
          if (!token) throw new Error('Authentication required');
          const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${id}/permanent`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (!response.ok) throw new Error('Failed to permanently delete');
          fetchBlogs();
          fetchAnalytics();
        }
      });
      if (result === 'deleted') showToast('success', 'Blog permanently deleted');
      if (result === 'requested') showToast('success', 'Deletion request sent to Super Admin');
    } catch (err: any) {
      showToast('error', err.message || 'Failed to delete');
    }
  };

  const handleToggleFeatured = async (id: string) => {
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${id}/featured`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to toggle featured');
      const data = await response.json();
      showToast('success', data.message);
      fetchBlogs();
      fetchAnalytics();
    } catch (err: any) {
      showToast('error', err.message || 'Failed');
    }
  };

  const handleBulkAction = async (action: 'trash' | 'restore' | 'delete') => {
    if (selectedBlogs.size === 0) return;
    if (action === 'delete' && !superAdmin) {
      showToast('error', 'Permanent bulk delete is Super Admin only. Request deletion on a single post.');
      return;
    }
    const labels = { trash: 'trash', restore: 'restore', delete: 'permanently delete' };
    if (!window.confirm(`${labels[action]} ${selectedBlogs.size} selected blog(s)?`)) return;

    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/bulk-actions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ blogIds: Array.from(selectedBlogs), action })
      });
      if (!response.ok) throw new Error('Bulk action failed');
      showToast('success', `Bulk ${action} completed`);
      setSelectedBlogs(new Set());
      fetchBlogs();
      fetchAnalytics();
    } catch (err: any) {
      showToast('error', err.message || 'Bulk action failed');
    }
  };

  // Comment moderation
  const handleApproveComment = async (blogId: string, commentId: string) => {
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${blogId}/comments/${commentId}/approve`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to approve comment');
      }
      showToast('success', 'Comment approved successfully');

      // Update local state directly for instant UI update
      setBlogs(prevBlogs => prevBlogs.map(b => {
        if (b._id === blogId) {
          return {
            ...b,
            comments: b.comments?.map(c => c._id === commentId ? { ...c, approved: true } : c)
          };
        }
        return b;
      }));

      if (commentsModal?._id === blogId) {
        const updated = { ...commentsModal, comments: commentsModal.comments?.map(c => c._id === commentId ? { ...c, approved: true } : c) };
        setCommentsModal(updated as Blog);
      }
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const handleDeleteComment = async (blogId: string, commentId: string) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${blogId}/comments/${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete comment');
      }
      showToast('success', 'Comment deleted successfully');

      // Update local state directly for instant UI update
      setBlogs(prevBlogs => prevBlogs.map(b => {
        if (b._id === blogId) {
          return {
            ...b,
            comments: b.comments?.filter(c => c._id !== commentId)
          };
        }
        return b;
      }));

      if (commentsModal?._id === blogId) {
        setCommentsModal({ ...commentsModal, comments: commentsModal.comments?.filter(c => c._id !== commentId) });
      }
    } catch (err: any) {
      showToast('error', err.message);
    }
  };

  const toggleSelectBlog = (id: string) => {
    setSelectedBlogs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedBlogs.size === paginatedBlogs.length) {
      setSelectedBlogs(new Set());
    } else {
      setSelectedBlogs(new Set(paginatedBlogs.map(b => b._id)));
    }
  };

  const filteredBlogs = blogs.filter(b => showTrash ? b.trashed : !b.trashed);
  const paginatedBlogs = filteredBlogs.slice((currentPage - 1) * blogsPerPage, currentPage * blogsPerPage);
  const totalPages = Math.ceil(filteredBlogs.length / blogsPerPage);
  const trashedCount = blogs.filter(b => b.trashed).length;

  const getAllCommentsWithBlog = () => {
    const list: { comment: Comment; blogId: string; blogTitle: string; blogSlug?: string }[] = [];
    blogs.forEach(b => {
      if (b.comments && b.comments.length > 0) {
        b.comments.forEach(c => {
          list.push({
            comment: c,
            blogId: b._id,
            blogTitle: b.title,
            blogSlug: b.slug
          });
        });
      }
    });
    return list.sort((a, b) => new Date(b.comment.date).getTime() - new Date(a.comment.date).getTime());
  };

  const allCommentsList = getAllCommentsWithBlog();
  const pendingCommentsCount = allCommentsList.filter(item => !item.comment.approved).length;

  const filteredCommentsCenter = allCommentsList.filter(item => {
    if (commentFilterTab === 'pending' && item.comment.approved) return false;
    if (commentFilterTab === 'approved' && !item.comment.approved) return false;

    if (commentsCenterSearch.trim()) {
      const q = commentsCenterSearch.toLowerCase();
      const matchName = item.comment.user.toLowerCase().includes(q);
      const matchEmail = (item.comment.email || '').toLowerCase().includes(q);
      const matchText = item.comment.text.toLowerCase().includes(q);
      const matchBlog = item.blogTitle.toLowerCase().includes(q);
      return matchName || matchEmail || matchText || matchBlog;
    }
    return true;
  });

  const commentsPerPage = 10;
  const paginatedCommentsCenter = filteredCommentsCenter.slice(
    (commentsCenterPage - 1) * commentsPerPage,
    commentsCenterPage * commentsPerPage
  );
  const totalCommentsPages = Math.ceil(filteredCommentsCenter.length / commentsPerPage) || 1;

  return (
    <div className="blog-mgr-page">
      {/* 1. FIXED HEADER CARD — Matching AddPassage, ViewPassages & ProductManager */}
      <div className="blog-mgr-fixed-header">
        <div className="blog-mgr-header-row">
          {/* Left Title Lockup */}
          <div className="blog-mgr-header-left">
            <div className="bm-title-icon-blue">
              <FontAwesomeIcon icon={faNewspaper} />
            </div>
            <div className="bm-title-lockup">
              <h2>Blog Manager</h2>
              <p>Create, edit, and manage blog posts with rich content and analytics</p>
            </div>
          </div>

          {/* Right Header Action Buttons & Status Filter */}
          {!showForm && (
            <div className="blog-mgr-header-right">
              <button
                className={`analytics-btn-header ${showCommentsCenter ? 'active' : ''}`}
                onClick={() => { setShowCommentsCenter(!showCommentsCenter); setShowTrash(false); setShowAnalytics(false); setCommentsCenterPage(1); }}
                title="Global Comments Control Center"
              >
                <FontAwesomeIcon icon={faComments} /> Comments Center {pendingCommentsCount > 0 && <span style={{ background: '#ef4444', color: '#fff', fontSize: '10px', padding: '1px 6px', borderRadius: '10px', marginLeft: '4px', fontWeight: 700 }}>{pendingCommentsCount} Pending</span>}
              </button>

              <button
                className={`analytics-btn-header ${showAnalytics ? 'active' : ''}`}
                onClick={() => { setShowAnalytics(!showAnalytics); setShowCommentsCenter(false); if (!analytics) fetchAnalytics(); }}
                title="Toggle Analytics Dashboard"
              >
                <FontAwesomeIcon icon={faChartBar} /> Analytics
              </button>

              <button
                className={`trash-btn-header ${showTrash ? 'active' : ''}`}
                onClick={() => { setShowTrash(!showTrash); setCurrentPage(1); }}
                title="View Trashed / Deleted Posts"
              >
                <FontAwesomeIcon icon={faBroom} /> Trash {trashedCount > 0 ? `(${trashedCount})` : ''}
              </button>

              {!showTrash && (
                <button
                  className="add-blog-btn-header"
                  onClick={() => { setShowForm(true); setEditingId(null); setFormTab('basic'); setTagsInput(''); setForm({ category: 'typing-tips', tags: [], author: 'TypingHub', status: 'published', featured: false, metaTitle: '', metaDescription: '', ogImage: '', publishedAt: '', slug: '' }); }}
                >
                  <FontAwesomeIcon icon={faPlus} /> Add New Blog
                </button>
              )}

              {!showTrash && (
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                  className="bm-select-btn"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. UNIFIED SCROLLABLE CONTENT CARD */}
      <div className="blog-mgr-scrollable-content">
        {initialLoading && <LoadingSpinner fullScreen text="Loading blogs..." />}
        {error && <div className="error-message" style={{ marginBottom: 10, color: '#dc2626', fontSize: 13 }}>{error}</div>}

        {!showForm && !showCommentsCenter && !initialLoading && (
          <div className="bm-search-bar-row">
            <div className="bm-search-wrapper">
              <FontAwesomeIcon icon={faSearch} className="bm-search-icon" />
              <input
                type="text"
                placeholder="Search blogs by title, content, tags..."
                value={adminSearch}
                onChange={(e) => { setAdminSearch(e.target.value); setCurrentPage(1); }}
              />
            </div>
          </div>
        )}

        {/* FULL-PAGE GLOBAL COMMENTS CONTROL CENTER VIEW */}
        {showCommentsCenter && !showForm && (
          <div className="bm-comments-center-view" style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '18px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(15,23,42,0.05)' }}>
            <div className="bm-comments-center-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #e2e8f0' }}>
              <div className="bm-comments-header-info">
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FontAwesomeIcon icon={faComments} style={{ color: '#1e3a8a' }} /> Global Comments Control Center
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '12.5px', color: '#64748b' }}>
                  Moderate, search, approve, and filter all user comments across the website with pagination.
                </p>
              </div>
              <button onClick={() => setShowCommentsCenter(false)} className="back-button" style={{ height: '32px', padding: '0 14px', fontSize: '12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>
                <FontAwesomeIcon icon={faChevronLeft} /> Back to Blog List
              </button>
            </div>

            {/* Filter Tabs & Search Row */}
            <div className="bm-comments-filter-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '14px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <div className="comments-tabs" style={{ display: 'flex', gap: '8px' }}>
                <button
                  className={`comments-tab-btn ${commentFilterTab === 'all' ? 'active' : ''}`}
                  onClick={() => { setCommentFilterTab('all'); setCommentsCenterPage(1); }}
                >
                  All Comments ({allCommentsList.length})
                </button>
                <button
                  className={`comments-tab-btn ${commentFilterTab === 'pending' ? 'active' : ''}`}
                  onClick={() => { setCommentFilterTab('pending'); setCommentsCenterPage(1); }}
                >
                  ⏳ Pending Approval ({pendingCommentsCount})
                </button>
                <button
                  className={`comments-tab-btn ${commentFilterTab === 'approved' ? 'active' : ''}`}
                  onClick={() => { setCommentFilterTab('approved'); setCommentsCenterPage(1); }}
                >
                  ✓ Approved ({allCommentsList.length - pendingCommentsCount})
                </button>
              </div>

              <div className="bm-search-wrapper" style={{ flex: 1, maxWidth: '380px' }}>
                <FontAwesomeIcon icon={faSearch} className="bm-search-icon" />
                <input
                  type="text"
                  placeholder="Search comments by user, email, text or blog..."
                  value={commentsCenterSearch}
                  onChange={(e) => { setCommentsCenterSearch(e.target.value); setCommentsCenterPage(1); }}
                />
              </div>
            </div>

            {/* Comments Paginated Grid */}
            {paginatedCommentsCenter.length === 0 ? (
              <div className="no-items-text" style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>
                No comments found matching your filter or search query.
              </div>
            ) : (
              <div className="bm-comments-grid" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {paginatedCommentsCenter.map(item => (
                  <div key={item.comment._id} className={`comment-item ${item.comment.approved ? 'is-approved' : 'is-pending'}`}>
                    <div className="comment-user-row">
                      <div className="comment-avatar">
                        {(item.comment.user || 'A').charAt(0).toUpperCase()}
                      </div>
                      <div className="comment-user-info">
                        <div className="comment-name-badge">
                          <strong className="comment-user-name">{item.comment.user}</strong>
                          {item.comment.email && <span className="comment-email">({item.comment.email})</span>}
                        </div>
                        <span className="comment-date">
                          <FontAwesomeIcon icon={faClock} /> {new Date(item.comment.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </span>
                      </div>
                      <span className={`comment-status-pill ${item.comment.approved ? 'approved' : 'pending'}`}>
                        {item.comment.approved ? '✓ Approved' : '⏳ Pending Approval'}
                      </span>
                    </div>

                    <div style={{ margin: '4px 0 8px', fontSize: '12px', color: '#1e3a8a', fontWeight: 600 }}>
                      📄 Article: <strong>{item.blogTitle}</strong>
                    </div>

                    <div className="comment-text-box">
                      <p className="comment-text">{item.comment.text}</p>
                    </div>

                    <div className="comment-actions-bar">
                      {!item.comment.approved && (
                        <button onClick={() => handleApproveComment(item.blogId, item.comment._id)} className="comment-action-btn approve">
                          <FontAwesomeIcon icon={faCheckCircle} /> Approve Comment
                        </button>
                      )}
                      <button onClick={() => handleDeleteComment(item.blogId, item.comment._id)} className="comment-action-btn delete">
                        <FontAwesomeIcon icon={faTrash} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Comments Pagination Bar */}
            {totalCommentsPages > 1 && (
              <div className="pagination-bar" style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                <button
                  disabled={commentsCenterPage === 1}
                  onClick={() => setCommentsCenterPage(p => Math.max(1, p - 1))}
                  className="page-btn"
                >
                  <FontAwesomeIcon icon={faChevronLeft} /> Prev
                </button>
                <span className="page-info" style={{ fontSize: '12.5px', fontWeight: 600, color: '#475569' }}>
                  Page {commentsCenterPage} of {totalCommentsPages} ({filteredCommentsCenter.length} total comments)
                </span>
                <button
                  disabled={commentsCenterPage === totalCommentsPages}
                  onClick={() => setCommentsCenterPage(p => Math.min(totalCommentsPages, p + 1))}
                  className="page-btn"
                >
                  Next <FontAwesomeIcon icon={faChevronRight} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Analytics Dashboard Drawer */}
        {showAnalytics && analytics && (
          <div className="bm-analytics-drawer">
            <div className="bm-analytics-header">
              <h4>📊 Blog Platform Performance &amp; Analytics Summary</h4>
              <button
                type="button"
                onClick={() => setShowAnalytics(false)}
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 13 }}
              >
                ✕ Close
              </button>
            </div>
            <div className="bm-analytics-grid">
              <div className="bm-analytics-card">
                <div className="bm-analytics-num">{analytics.totalBlogs}</div>
                <div className="bm-analytics-sub">Total Posts</div>
              </div>
              <div className="bm-analytics-card">
                <div className="bm-analytics-num" style={{ color: '#059669' }}>{analytics.publishedBlogs}</div>
                <div className="bm-analytics-sub">Live Published</div>
              </div>
              <div className="bm-analytics-card">
                <div className="bm-analytics-num" style={{ color: '#d97706' }}>{analytics.draftBlogs}</div>
                <div className="bm-analytics-sub">Drafts</div>
              </div>
              <div className="bm-analytics-card">
                <div className="bm-analytics-num" style={{ color: '#2563eb' }}>{analytics.featuredBlogs}</div>
                <div className="bm-analytics-sub">Featured</div>
              </div>
              <div className="bm-analytics-card">
                <div className="bm-analytics-num" style={{ color: '#7c3aed' }}>{(analytics.totalViews || 0).toLocaleString()}</div>
                <div className="bm-analytics-sub">Total Views</div>
              </div>
              <div className="bm-analytics-card">
                <div className="bm-analytics-num" style={{ color: '#dc2626' }}>{(analytics.totalLikes || 0).toLocaleString()}</div>
                <div className="bm-analytics-sub">Total Likes</div>
              </div>
            </div>
          </div>
        )}

        {/* Trash Archive Sub-Banner */}
        {showTrash && (
          <div className="bm-trash-banner">
            <div>
              <strong>🗑️ Trash Archive:</strong> Displaying soft-deleted blog posts. You can restore or permanently delete them.
            </div>
            <button
              type="button"
              onClick={() => setShowTrash(false)}
              className="bm-action-btn"
              style={{ height: '26px', fontSize: '11px', padding: '0 8px', background: '#ffffff', border: '1px solid #fecaca', color: '#dc2626' }}
            >
              Exit Trash View
            </button>
          </div>
        )}

        {/* Blog Form Page */}
        {showForm && (
          <div className="pm-form-page-container" style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '16px', marginBottom: '16px' }}>
            {/* Integrated Tabs Bar */}
            <div className="pm-integrated-tabs" style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #cbd5e1', paddingBottom: '10px', marginBottom: '16px' }}>
              <button
                type="button"
                className={`pm-page-tab ${formTab === 'basic' ? 'active' : ''}`}
                onClick={() => setFormTab('basic')}
                style={{
                  padding: '6px 14px',
                  fontSize: '12.5px',
                  fontWeight: 650,
                  borderRadius: '6px',
                  border: '1px solid',
                  borderColor: formTab === 'basic' ? '#1e3a8a' : '#cbd5e1',
                  background: formTab === 'basic' ? '#1e3a8a' : '#f8fafc',
                  color: formTab === 'basic' ? '#ffffff' : '#475569',
                  cursor: 'pointer'
                }}
              >
                <FontAwesomeIcon icon={faEdit} /> 1. Content &amp; Basic Info
              </button>

              <button
                type="button"
                className={`pm-page-tab ${formTab === 'media' ? 'active' : ''}`}
                onClick={() => setFormTab('media')}
                style={{
                  padding: '6px 14px',
                  fontSize: '12.5px',
                  fontWeight: 650,
                  borderRadius: '6px',
                  border: '1px solid',
                  borderColor: formTab === 'media' ? '#1e3a8a' : '#cbd5e1',
                  background: formTab === 'media' ? '#1e3a8a' : '#f8fafc',
                  color: formTab === 'media' ? '#ffffff' : '#475569',
                  cursor: 'pointer'
                }}
              >
                <FontAwesomeIcon icon={faImage} /> 2. Media &amp; Cover Photo
              </button>

              <button
                type="button"
                className={`pm-page-tab ${formTab === 'seo' ? 'active' : ''}`}
                onClick={() => setFormTab('seo')}
                style={{
                  padding: '6px 14px',
                  fontSize: '12.5px',
                  fontWeight: 650,
                  borderRadius: '6px',
                  border: '1px solid',
                  borderColor: formTab === 'seo' ? '#1e3a8a' : '#cbd5e1',
                  background: formTab === 'seo' ? '#1e3a8a' : '#f8fafc',
                  color: formTab === 'seo' ? '#ffffff' : '#475569',
                  cursor: 'pointer'
                }}
              >
                <FontAwesomeIcon icon={faSearch} /> 3. SEO, Schedule &amp; Status
              </button>
            </div>

            <form onSubmit={handleSubmit} className="blog-form">
              {/* Title + editor stay mounted so font/size survive tab switches. */}
              <div className="form-tab-pane bm-editor-always">
                  <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px', marginBottom: '14px' }}>
                    <div className="form-group">
                      <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>Blog Title *</label>
                      <input
                        name="title"
                        placeholder="Enter catchy blog title..."
                        value={form.title || ''}
                        onChange={handleChange}
                        required
                        disabled={submitting}
                        style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                      />
                    </div>
                    <div className="form-group">
                      <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>Category *</label>
                      <select
                        name="category"
                        value={form.category || 'typing-tips'}
                        onChange={handleChange}
                        required
                        disabled={submitting}
                        style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 10px', fontSize: '13px' }}
                      >
                        {(blogCategories.length > 0 ? blogCategories.map((cat: BlogCategory) => ({ id: cat.id, name: cat.name })) : defaultCategories).map((cat: { id: string; name: string }) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Rich Text Editor with Microsoft Word-Style Desktop Ribbon Toolbar */}
                  <div className="form-group" style={{ marginBottom: '14px' }}>
                    {/* Word Desktop-Style Ribbon Container */}
                    <div className="word-ribbon-container">
                      
                      {/* Top Ribbon Tabs: HOME | INSERT | PAGE LAYOUT | VIEW */}
                      <div className="word-ribbon-tabs-bar">
                        <button 
                          type="button" 
                          className={`ribbon-tab-btn ${editorRibbonTab === 'home' ? 'active' : ''}`}
                          onClick={() => setEditorRibbonTab('home')}
                        >
                          HOME
                        </button>
                        <button 
                          type="button" 
                          className={`ribbon-tab-btn ${editorRibbonTab === 'insert' ? 'active' : ''}`}
                          onClick={() => setEditorRibbonTab('insert')}
                        >
                          INSERT
                        </button>
                        <button 
                          type="button" 
                          className={`ribbon-tab-btn ${editorRibbonTab === 'layout' ? 'active' : ''}`}
                          onClick={() => setEditorRibbonTab('layout')}
                        >
                          PAGE LAYOUT
                        </button>
                        <button 
                          type="button" 
                          className={`ribbon-tab-btn ${editorRibbonTab === 'view' ? 'active' : ''}`}
                          onClick={() => setEditorRibbonTab('view')}
                        >
                          VIEW &amp; TOOLS
                        </button>
                      </div>

                      {/* Ribbon Tools Body (ID: word-ribbon-toolbar for Quill Module binding) */}
                      <div id="word-ribbon-toolbar" className="word-ribbon-toolbar-body">
                        
                        {/* ── 1. HOME TAB PANEL ── */}
                        <div className={`ribbon-tab-pane ${editorRibbonTab === 'home' ? 'is-visible' : 'is-hidden'}`}>
                          
                          {/* Group: Clipboard */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <button className="ql-undo" title="Undo (Ctrl+Z)"></button>
                              <button className="ql-redo" title="Redo (Ctrl+Y)"></button>
                              <button className="ql-clean" title="Clear Formatting"></button>
                            </div>
                            <span className="ribbon-group-label">Clipboard</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Font */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools ribbon-font-tools">
                              <div className="ribbon-row-top">
                                <select className="ql-font" defaultValue="arial">
                                  {FontStyle.whitelist.map((f: string) => (
                                    <option key={f} value={f}>{f}</option>
                                  ))}
                                </select>
                                <select className="ql-size" defaultValue="16px">
                                  {SizeStyle.whitelist.map((s: string) => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                                <button className="ql-growfont" title="Increase Font Size (A▲)"></button>
                                <button className="ql-shrinkfont" title="Decrease Font Size (A▼)"></button>
                              </div>
                              <div className="ribbon-row-bottom">
                                <button className="ql-bold" title="Bold (Ctrl+B)"></button>
                                <button className="ql-italic" title="Italic (Ctrl+I)"></button>
                                <button className="ql-underline" title="Underline (Ctrl+U)"></button>
                                <button className="ql-strike" title="Strikethrough"></button>
                                <button className="ql-script" value="sub" title="Subscript (X₂)"></button>
                                <button className="ql-script" value="super" title="Superscript (X²)"></button>
                                <select className="ql-color" title="Font Color">
                                  {TEXT_PALETTE.map((c, i) => (
                                    <option key={i} value={typeof c === 'string' ? c : ''}>{typeof c === 'string' ? c : 'Default'}</option>
                                  ))}
                                </select>
                                <select className="ql-background" title="Highlight Color">
                                  {HIGHLIGHT_PALETTE.map((c, i) => (
                                    <option key={i} value={typeof c === 'string' ? c : ''}>{typeof c === 'string' ? c : 'None'}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                            <span className="ribbon-group-label">Font</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Paragraph */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools ribbon-para-tools">
                              <div className="ribbon-row-top">
                                <button className="ql-list" value="bullet" title="Bullets List"></button>
                                <button className="ql-list" value="ordered" title="Numbered List"></button>
                                <button className="ql-list" value="check" title="Task List"></button>
                                <button className="ql-align" value="" title="Align Left"></button>
                                <button className="ql-align" value="center" title="Align Center"></button>
                                <button className="ql-align" value="right" title="Align Right"></button>
                                <button className="ql-align" value="justify" title="Justify"></button>
                              </div>
                              <div className="ribbon-row-bottom">
                                <button className="ql-indent" value="-1" title="Decrease Indent"></button>
                                <button className="ql-indent" value="+1" title="Increase Indent"></button>
                                <select className="ql-lineheight" title="Line Spacing">
                                  {LineHeight.whitelist.map((lh: string) => (
                                    <option key={lh} value={lh}>{lh}</option>
                                  ))}
                                </select>
                                <button className="ql-blockquote" title="Insert Blockquote (Quote)"></button>
                              </div>
                            </div>
                            <span className="ribbon-group-label">Paragraph</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Styles Gallery (Word Quick Styles) */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools ribbon-styles-gallery">
                              <button className="ql-header ribbon-style-card" value="" title="Normal Body Text">
                                <span className="style-card-preview">Aa</span>
                                <span className="style-card-name">Normal</span>
                              </button>
                              <button className="ql-header ribbon-style-card" value="1" title="Main Article Heading (H1)">
                                <span className="style-card-preview h1-p">Aa</span>
                                <span className="style-card-name">Heading 1</span>
                              </button>
                              <button className="ql-header ribbon-style-card" value="2" title="Section Heading (H2)">
                                <span className="style-card-preview h2-p">Aa</span>
                                <span className="style-card-name">Heading 2</span>
                              </button>
                              <button className="ql-header ribbon-style-card" value="3" title="Sub-section (H3)">
                                <span className="style-card-preview h3-p">Aa</span>
                                <span className="style-card-name">Heading 3</span>
                              </button>
                              <select className="ql-header" title="More Heading Levels" defaultValue="">
                                <option value="1">H1</option>
                                <option value="2">H2</option>
                                <option value="3">H3</option>
                                <option value="4">H4</option>
                                <option value="5">H5</option>
                                <option value="6">H6</option>
                                <option value="">Normal</option>
                              </select>
                            </div>
                            <span className="ribbon-group-label">Styles</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Quick Insert (Inside Home tab for fast authoring) */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <button className="ql-image" title="Upload / Insert Image"></button>
                              <button 
                                type="button" 
                                className="ql-table-better" 
                                title="Insert Table Grid"
                                onClick={() => insertTableGrid(quillRef.current?.getEditor())}
                              ></button>
                              <button className="ql-link" title="Insert Hyperlink (Ctrl+K)"></button>
                              <button className="ql-video" title="Embed YouTube Video"></button>
                              <button className="ql-code-block" title="Insert Code Block"></button>
                            </div>
                            <span className="ribbon-group-label">Quick Insert</span>
                          </div>

                        </div>

                        {/* ── 2. INSERT TAB PANEL ── */}
                        <div className={`ribbon-tab-pane ${editorRibbonTab === 'insert' ? 'is-visible' : 'is-hidden'}`}>
                          
                          {/* Group: Tables */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <button 
                                type="button" 
                                className="ql-table-better" 
                                title="Insert Table Grid" 
                                onClick={() => insertTableGrid(quillRef.current?.getEditor())}
                                style={{ padding: '0 8px', width: 'auto', gap: '5px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
                              >
                                <FontAwesomeIcon icon={faNewspaper} />
                                <span>Table</span>
                              </button>
                            </div>
                            <span className="ribbon-group-label">Tables</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Media */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <button
                                type="button"
                                title="Upload or Insert Image File"
                                style={{ padding: '0 8px', width: 'auto', gap: '5px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
                                onClick={() => clickRibbonControl('button.ql-image')}
                              >
                                <FontAwesomeIcon icon={faImage} />
                                <span>Picture</span>
                              </button>
                              <button
                                type="button"
                                title="Embed Online Video"
                                style={{ padding: '0 8px', width: 'auto', gap: '5px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
                                onClick={() => clickRibbonControl('button.ql-video')}
                              >
                                <FontAwesomeIcon icon={faClock} />
                                <span>Video</span>
                              </button>
                            </div>
                            <span className="ribbon-group-label">Media</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Links & Blocks */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <button
                                type="button"
                                title="Insert Hyperlink (Ctrl+K)"
                                style={{ padding: '0 8px', width: 'auto', gap: '4px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
                                onClick={() => clickRibbonControl('button.ql-link')}
                              >
                                <span>Link</span>
                              </button>
                              <button
                                type="button"
                                title="Blockquote"
                                style={{ padding: '0 8px', width: 'auto', gap: '4px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
                                onClick={() => clickRibbonControl('button.ql-blockquote')}
                              >
                                <span>Quote</span>
                              </button>
                              <button
                                type="button"
                                title="Code Block"
                                style={{ padding: '0 8px', width: 'auto', gap: '4px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
                                onClick={() => clickRibbonControl('button.ql-code-block')}
                              >
                                <span>Code Block</span>
                              </button>
                              <button
                                type="button"
                                title="Inline Code"
                                style={{ padding: '0 8px', width: 'auto', gap: '4px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
                                onClick={() => clickRibbonControl('button.ql-code')}
                              >
                                <span>Code</span>
                              </button>
                            </div>
                            <span className="ribbon-group-label">Links &amp; Quotes</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Symbols */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <select className="ql-insertChar" title="Special Symbols &amp; Characters">
                                <option value="">Symbol Ω</option>
                                {SPECIAL_CHARS.map((ch: string) => (
                                  <option key={ch} value={ch}>{ch}</option>
                                ))}
                              </select>
                            </div>
                            <span className="ribbon-group-label">Symbols</span>
                          </div>

                        </div>

                        {/* ── 3. PAGE LAYOUT TAB PANEL ── */}
                        <div className={`ribbon-tab-pane ${editorRibbonTab === 'layout' ? 'is-visible' : 'is-hidden'}`}>
                          
                          {/* Group: Spacing & Cleanup */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools" style={{ gap: '8px' }}>
                              <button 
                                type="button" 
                                onClick={handleCleanSpaces} 
                                className="ribbon-custom-action-btn" 
                                title="Clean Extra Double Spaces"
                                style={{ whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center' }}
                              >
                                <FontAwesomeIcon icon={faBroom} /> Clean Extra Spaces
                              </button>
                              <button
                                type="button"
                                title="Clear Formatting"
                                style={{ padding: '0 8px', width: 'auto', whiteSpace: 'nowrap' }}
                                onClick={() => clickRibbonControl('button.ql-clean')}
                              >
                                Clear Format
                              </button>
                            </div>
                            <span className="ribbon-group-label">Spacing &amp; Cleanup</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Paragraph Layout */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <select
                                title="Line Spacing"
                                defaultValue=""
                                onChange={(e) => setRibbonSelect('select.ql-lineheight', e.target.value)}
                              >
                                <option value="" disabled>Line spacing</option>
                                {LineHeight.whitelist.map((lh: string) => (
                                  <option key={lh} value={lh}>{lh}</option>
                                ))}
                              </select>
                              <button type="button" title="Align Left" style={{ padding: '0 8px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-align[value=""]')}>Left</button>
                              <button type="button" title="Align Center" style={{ padding: '0 8px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-align[value="center"]')}>Center</button>
                              <button type="button" title="Justify" style={{ padding: '0 8px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-align[value="justify"]')}>Justify</button>
                              <button type="button" title="Decrease Indent" style={{ padding: '0 8px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-indent[value="-1"]')}>Outdent</button>
                              <button type="button" title="Increase Indent" style={{ padding: '0 8px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-indent[value="+1"]')}>Indent</button>
                            </div>
                            <span className="ribbon-group-label">Paragraph Layout</span>
                          </div>

                          <div className="ribbon-divider" />

                          {/* Group: Heading Hierarchy */}
                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <button type="button" title="Heading 1" style={{ padding: '0 6px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-header[value="1"]')}>H1</button>
                              <button type="button" title="Heading 2" style={{ padding: '0 6px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-header[value="2"]')}>H2</button>
                              <button type="button" title="Heading 3" style={{ padding: '0 6px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-header[value="3"]')}>H3</button>
                              <button type="button" title="Normal Paragraph" style={{ padding: '0 6px', width: 'auto' }} onClick={() => clickRibbonControl('button.ql-header[value=""]')}>Normal</button>
                            </div>
                            <span className="ribbon-group-label">Heading Hierarchy</span>
                          </div>

                        </div>

                        {/* ── 4. VIEW & TOOLS TAB PANEL ── */}
                        <div className={`ribbon-tab-pane ${editorRibbonTab === 'view' ? 'is-visible' : 'is-hidden'}`}>
                          <div className="ribbon-group">
                            <div className="ribbon-metrics-strip">
                              <div className="ribbon-metric-pill">
                                <span className="m-label">Word Count:</span>
                                <strong className="m-val">{form.content ? form.content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length : 0} words</strong>
                              </div>
                              <div className="ribbon-metric-pill">
                                <span className="m-label">Est. Read Time:</span>
                                <strong className="m-val">{Math.max(1, Math.ceil((form.content ? form.content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length : 0) / 200))} min</strong>
                              </div>
                              <div className="ribbon-metric-pill">
                                <span className="m-label">Total Characters:</span>
                                <strong className="m-val">{form.content ? form.content.replace(/<[^>]+>/g, '').length : 0} chars</strong>
                              </div>
                            </div>
                            <span className="ribbon-group-label">Article Diagnostics</span>
                          </div>

                          <div className="ribbon-divider" />

                          <div className="ribbon-group">
                            <div className="ribbon-group-tools">
                              <button 
                                type="button" 
                                onClick={handlePreviewDraft} 
                                className="ribbon-custom-action-btn"
                                style={{ whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                              >
                                <FontAwesomeIcon icon={faEye} style={{ fontSize: '11px' }} /> Preview Article
                              </button>
                            </div>
                            <span className="ribbon-group-label">Quick Actions</span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Editor Canvas Wrapper with Word Floating Mini-Toolbar & Right-Click Context Menu */}
                    <div className="word-editor-wrapper" ref={editorContainerRef}>
                      <ReactQuill
                        ref={quillRef}
                        value={form.content || ''}
                        onChange={handleContentChange}
                        modules={wordModules}
                        placeholder="Write your blog article content here..."
                        theme="snow"
                        className="blog-quill-editor"
                      />

                      {/* Microsoft Word Floating Mini-Toolbar & Right-Click Context Menu */}
                      {floatingMenu?.visible && (
                        <div 
                          className="word-floating-mini-toolbar"
                          style={{
                            top: `${floatingMenu.top}px`,
                            left: `${floatingMenu.left}px`,
                          }}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <div className="mini-toolbar-row">
                            {/* Font select */}
                            <select 
                              className="mini-select mini-font-select"
                              onChange={(e) => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) quill.format('font', e.target.value, 'user');
                              }}
                              defaultValue="arial"
                            >
                              {FontStyle.whitelist.map((f: string) => (
                                <option key={f} value={f}>{f}</option>
                              ))}
                            </select>

                            {/* Size select */}
                            <select 
                              className="mini-select mini-size-select"
                              onChange={(e) => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) quill.format('size', e.target.value, 'user');
                              }}
                              defaultValue="16px"
                            >
                              {SizeStyle.whitelist.map((s: string) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>

                            {/* Formatting Buttons */}
                            <button 
                              type="button" 
                              className="mini-btn" 
                              title="Bold (Ctrl+B)"
                              onClick={() => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) {
                                  const fmt = quill.getFormat();
                                  quill.format('bold', !fmt.bold, 'user');
                                }
                              }}
                            >
                              <strong>B</strong>
                            </button>

                            <button 
                              type="button" 
                              className="mini-btn" 
                              title="Italic (Ctrl+I)"
                              onClick={() => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) {
                                  const fmt = quill.getFormat();
                                  quill.format('italic', !fmt.italic, 'user');
                                }
                              }}
                            >
                              <em>I</em>
                            </button>

                            <button 
                              type="button" 
                              className="mini-btn" 
                              title="Underline (Ctrl+U)"
                              onClick={() => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) {
                                  const fmt = quill.getFormat();
                                  quill.format('underline', !fmt.underline, 'user');
                                }
                              }}
                            >
                              <u>U</u>
                            </button>

                            <button 
                              type="button" 
                              className="mini-btn" 
                              title="Highlight Marker"
                              onClick={() => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) {
                                  const fmt = quill.getFormat();
                                  quill.format('background', fmt.background ? false : '#ffff00', 'user');
                                }
                              }}
                            >
                              🖍️
                            </button>

                            <button 
                              type="button" 
                              className="mini-btn" 
                              title="Text Color (Red)"
                              onClick={() => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) {
                                  const fmt = quill.getFormat();
                                  quill.format('color', fmt.color === '#c00000' ? false : '#c00000', 'user');
                                }
                              }}
                            >
                              <span style={{ color: '#c00000', fontWeight: 800 }}>A</span>
                            </button>

                            <button 
                              type="button" 
                              className="mini-btn" 
                              title="Insert Link (Ctrl+K)"
                              onClick={() => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) {
                                  const url = prompt('Enter Hyperlink URL:');
                                  if (url) quill.format('link', url, 'user');
                                }
                              }}
                            >
                              🔗
                            </button>

                            <button 
                              type="button" 
                              className="mini-btn" 
                              title="Clear Format"
                              onClick={() => {
                                const quill = quillRef.current?.getEditor();
                                if (quill) {
                                  const range = quill.getSelection();
                                  if (range) quill.removeFormat(range.index, range.length, 'user');
                                }
                              }}
                            >
                              Tx
                            </button>
                          </div>

                          {floatingMenu.isContextMenu && (
                            <div className="word-context-menu-box">
                              <button 
                                type="button" 
                                className="context-menu-item"
                                onClick={() => {
                                  document.execCommand('copy');
                                  setFloatingMenu(null);
                                }}
                              >
                                📋 Copy
                              </button>
                              <button 
                                type="button" 
                                className="context-menu-item"
                                onClick={() => {
                                  document.execCommand('cut');
                                  setFloatingMenu(null);
                                }}
                              >
                                ✂️ Cut
                              </button>
                              <div className="context-menu-divider" />
                              <button 
                                type="button" 
                                className="context-menu-item"
                                onClick={() => {
                                  insertTableGrid(quillRef.current?.getEditor());
                                  setFloatingMenu(null);
                                }}
                              >
                                📊 Insert Table Grid
                              </button>
                              <button 
                                type="button" 
                                className="context-menu-item"
                                onClick={() => {
                                  const quill = quillRef.current?.getEditor();
                                  if (quill) {
                                    const url = prompt('Enter Hyperlink URL:');
                                    if (url) quill.format('link', url, 'user');
                                  }
                                  setFloatingMenu(null);
                                }}
                              >
                                🔗 Hyperlink (Ctrl+K)
                              </button>
                              <button 
                                type="button" 
                                className="context-menu-item"
                                onClick={() => {
                                  handleCleanSpaces();
                                  setFloatingMenu(null);
                                }}
                              >
                                🧹 Clean Extra Spaces
                              </button>
                              <button 
                                type="button" 
                                className="context-menu-item"
                                onClick={() => {
                                  const quill = quillRef.current?.getEditor();
                                  if (quill) {
                                    const range = quill.getSelection();
                                    if (range) quill.removeFormat(range.index, range.length, 'user');
                                  }
                                  setFloatingMenu(null);
                                }}
                              >
                                🗑️ Clear All Formatting
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Word Desktop-Style Status Bar at the bottom of the editor */}
                    <div className="word-editor-status-bar">
                      <div className="status-bar-left">
                        <span>Page 1 of 1</span>
                        <span className="status-sep">|</span>
                        <span><strong>{form.content ? form.content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length : 0}</strong> words</span>
                        <span className="status-sep">|</span>
                        <span><strong>{form.content ? form.content.replace(/<[^>]+>/g, '').length : 0}</strong> characters</span>
                      </div>
                      <div className="status-bar-right">
                        <span>Read Time: ~{Math.max(1, Math.ceil((form.content ? form.content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length : 0) / 200))} min</span>
                        <span className="status-sep">|</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>
              </div>

              {formTab === 'basic' && (
                <div className="form-tab-pane">
                  <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div className="form-group">
                      <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>
                        <FontAwesomeIcon icon={faTags} /> Tags (comma separated)
                      </label>
                      <input
                        name="tags"
                        placeholder="typing, practice, tips, ssc"
                        value={tagsInput}
                        onChange={handleTagsChange}
                        disabled={submitting}
                        style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                      />
                    </div>

                    <div className="form-group">
                      <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>
                        <FontAwesomeIcon icon={faUser} /> Author
                      </label>
                      <input
                        name="author"
                        placeholder="TypingHub"
                        value={form.author || 'TypingHub'}
                        onChange={handleChange}
                        disabled={submitting}
                        style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                      />
                    </div>
                  </div>

                  {/* Category Manager - Collapsible */}
                  <div className="category-manager-section" style={{ marginTop: '8px' }}>
                    <button type="button" className="cat-mgr-toggle" onClick={() => setShowCategoryManager(!showCategoryManager)}>
                      <FontAwesomeIcon icon={faFolderPlus} /> Manage Custom Categories {showCategoryManager ? '▲' : '▼'}
                    </button>
                    {showCategoryManager && (
                      <div className="cat-mgr-panel">
                        <div className="cat-mgr-list">
                          {(blogCategories.length > 0 ? blogCategories : defaultCategories.map(c => ({ ...c, _id: c.id, isDefault: true }))).map((cat: any) => (
                            <div key={cat.id} className="cat-mgr-item">
                              <span className="cat-mgr-name">{cat.name}</span>
                              <span className="cat-mgr-id">({cat.id})</span>
                              {cat.isDefault && <span className="cat-mgr-badge">Default</span>}
                              {!cat.isDefault && (
                                <button type="button" className="cat-mgr-delete" onClick={() => handleDeleteCategory(cat._id)}>
                                  <FontAwesomeIcon icon={faTimes} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="cat-mgr-add">
                          <input
                            type="text"
                            placeholder="New category name..."
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            className="cat-mgr-input"
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())}
                          />
                          <button type="button" className="cat-mgr-add-btn" onClick={handleAddCategory}>
                            <FontAwesomeIcon icon={faPlus} /> Add Category
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── TAB 2: MEDIA & COVER PHOTO ── */}
              {formTab === 'media' && (
                <div className="form-tab-pane">
                  <div className="form-group">
                    <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>
                      <FontAwesomeIcon icon={faImage} /> Cover Photo Image URL
                    </label>
                    <input
                      name="image"
                      type="text"
                      placeholder="https://images.unsplash.com/... or upload file below"
                      value={form.image || ''}
                      onChange={handleChange}
                      disabled={submitting}
                      style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                    />
                  </div>

                  <div className="form-group">
                    <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>
                      Or Upload Direct Cover Image File
                    </label>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                      onChange={handleImageUpload}
                      disabled={submitting || imageUploading}
                      style={{ height: '36px', padding: '4px 10px', fontSize: '12px' }}
                    />
                    {imageUploading && <div className="uploading-text" style={{ fontSize: '12px', color: '#2563eb', marginTop: '4px' }}><FontAwesomeIcon icon={faSpinner} spin /> Uploading file...</div>}
                  </div>

                  {/* Image Live Preview Box */}
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '12px', marginTop: '10px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#1e3a8a', display: 'block', marginBottom: '8px' }}>
                      Cover Photo Live Preview (Click image to enlarge)
                    </label>
                    {form.image ? (
                      <div
                        style={{ width: '220px', height: '140px', borderRadius: '6px', overflow: 'hidden', border: '1px solid #cbd5e1', cursor: 'pointer', background: '#ffffff' }}
                        onClick={() => form.image && setPreviewLightboxUrl(mediaUrl(form.image))}
                        title="Click to view enlarged image"
                      >
                        <img src={mediaUrl(form.image)} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { (e.target as HTMLImageElement).src = '/images/Main_LOGO.webp'; }} />
                      </div>
                    ) : (
                      <div style={{ width: '220px', height: '100px', borderRadius: '6px', border: '1px dashed #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '12px' }}>
                        No Cover Image Selected
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── TAB 3: SEO, SCHEDULE & STATUS ── */}
              {formTab === 'seo' && (
                <div className="form-tab-pane">
                  <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div className="form-group">
                      <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>Meta Title (SEO Google Search)</label>
                      <input
                        name="metaTitle"
                        placeholder="Leave empty to use blog title"
                        value={form.metaTitle || ''}
                        onChange={handleChange}
                        disabled={submitting}
                        maxLength={70}
                        style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                      />
                      <span style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{(form.metaTitle || '').length}/70 chars</span>
                    </div>

                    <div className="form-group">
                      <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>Publish Status</label>
                      <select
                        name="status"
                        value={form.status || 'published'}
                        onChange={handleChange}
                        disabled={submitting}
                        style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 10px', fontSize: '13px' }}
                      >
                        {statusOptions.map(status => (
                          <option key={status.id} value={status.id}>{status.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>Meta Description (SEO Snippet)</label>
                    <textarea
                      name="metaDescription"
                      placeholder="Brief description for search engines (max 160 chars)"
                      value={form.metaDescription || ''}
                      onChange={handleChange}
                      rows={3}
                      disabled={submitting}
                      maxLength={160}
                      style={{ padding: '8px 12px', fontSize: '13px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    />
                    <span style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{(form.metaDescription || '').length}/160 chars</span>
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>Social share image (OG)</label>
                    <input
                      name="ogImage"
                      placeholder="Leave empty to use the cover image"
                      value={form.ogImage || ''}
                      onChange={handleChange}
                      disabled={submitting}
                      style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                    />
                    <span style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      WhatsApp / Facebook preview. Empty uses the cover image.
                    </span>
                  </div>

                  <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div className="form-group">
                      <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>Scheduled Publish Date &amp; Time</label>
                      <input
                        name="publishedAt"
                        type="datetime-local"
                        value={form.publishedAt || ''}
                        onChange={handleChange}
                        disabled={submitting}
                        style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                      />
                    </div>

                    <div className="form-group">
                      <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>
                        <FontAwesomeIcon icon={faClock} /> Estimated Read Time (min)
                      </label>
                      <input
                        name="readTime"
                        type="number"
                        placeholder="Auto-calculated from content"
                        value={form.readTime || ''}
                        onChange={handleChange}
                        min="1"
                        disabled={submitting}
                        style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '12.5px', fontWeight: 650, color: '#1e293b', marginBottom: '4px' }}>Public URL slug</label>
                    <input
                      name="slug"
                      placeholder="auto-from-title (edit only if you need a custom URL)"
                      value={form.slug || ''}
                      onChange={handleChange}
                      disabled={submitting}
                      style={{ height: '36px', borderRadius: '6px', border: '1px solid #cbd5e1', padding: '0 12px', fontSize: '13px' }}
                    />
                    <span style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                      Live path: /blog/{form.slug || 'your-title'}
                    </span>
                  </div>

                  {/* Featured Post Toggle Badge */}
                  <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '10px 14px', marginTop: '10px' }}>
                    <div
                      onClick={() => setForm(p => ({ ...p, featured: !p.featured }))}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 650,
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: form.featured ? '#fef9c3' : '#ffffff',
                        color: form.featured ? '#854d0e' : '#475569',
                        border: form.featured ? '1px solid #fef08a' : '1px solid #cbd5e1',
                        userSelect: 'none'
                      }}
                      title="Click to toggle Featured Blog status"
                    >
                      <span>{form.featured ? '⭐ Featured Post (Highlighted on Blog Page)' : '☆ Standard Post'}</span>
                    </div>
                  </div>
                </div>
              )}

              {formError && <div className="error-message" style={{ marginTop: '10px', color: '#dc2626', fontSize: '13px' }}>{formError}</div>}

              {/* Bottom Submit Action Bar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '16px',
                  paddingTop: '12px',
                  borderTop: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  padding: '10px 14px',
                  borderRadius: '6px'
                }}
              >
                <span style={{ fontSize: '12.5px', color: '#475569', fontWeight: 600 }}>
                  Word Count: <strong style={{ color: '#1e3a8a' }}>{form.content ? form.content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length : 0} words</strong>
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="submit"
                    style={{
                      height: '36px',
                      padding: '0 20px',
                      fontSize: '12.5px',
                      fontWeight: 650,
                      background: '#1e3a8a',
                      color: '#ffffff',
                      border: '1px solid #1e3a8a',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    disabled={submitting}
                  >
                    <FontAwesomeIcon icon={submitting ? faSpinner : (editingId ? faEdit : faPlus)} spin={submitting} />
                    {submitting ? 'Saving...' : (editingId ? 'Update Blog' : 'Save & Publish Blog')}
                  </button>

                  <button
                    type="button"
                    onClick={handlePreviewDraft}
                    style={{
                      height: '36px',
                      padding: '0 14px',
                      fontSize: '12.5px',
                      fontWeight: 650,
                      background: '#eff6ff',
                      color: '#1e3a8a',
                      border: '1px solid #bfdbfe',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                    disabled={submitting}
                  >
                    <FontAwesomeIcon icon={faEye} /> Preview
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="back-button"
                    style={{ height: '36px', padding: '0 14px', fontSize: '12px', fontWeight: 600 }}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Bulk Actions Bar */}
        {selectedBlogs.size > 0 && !showForm && (
          <div className="bm-bulk-actions-bar">
            <div className="bm-bulk-info">
              <span className="bm-bulk-badge">{selectedBlogs.size}</span>
              <span className="bm-bulk-text">Selected Posts</span>
            </div>
            <div className="bm-bulk-actions-group">
              {showTrash ? (
                <>
                  <button onClick={() => handleBulkAction('restore')} className="bm-bulk-btn restore-btn">
                    <FontAwesomeIcon icon={faUndo} /> Restore Selected
                  </button>
                  <button onClick={() => handleBulkAction('delete')} className="bm-bulk-btn perm-delete-btn">
                    <FontAwesomeIcon icon={faTrash} /> Delete Permanently
                  </button>
                </>
              ) : (
                <button onClick={() => handleBulkAction('trash')} className="bm-bulk-btn trash-btn">
                  <FontAwesomeIcon icon={faTrash} /> Move to Trash
                </button>
              )}
              <button onClick={() => setSelectedBlogs(new Set())} className="bm-bulk-btn clear-btn">
                <FontAwesomeIcon icon={faTimes} /> Deselect All
              </button>
            </div>
          </div>
        )}



        {/* Select All Checkbox and Results Subheader */}
        {!showForm && !showCommentsCenter && !initialLoading && paginatedBlogs.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '10px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#1e3a8a', fontFamily: "'Roboto Serif', serif" }}>
              {showTrash
                ? `Trashed Posts (${filteredBlogs.length})`
                : statusFilter === 'all'
                  ? `All Posts (${filteredBlogs.length})`
                  : `${statusFilter.charAt(0).toUpperCase()}${statusFilter.slice(1)} Posts (${filteredBlogs.length})`}
            </span>
            <label style={{ fontSize: '12px', color: '#64748b', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', userSelect: 'none' }}>
              <input
                type="checkbox"
                checked={selectedBlogs.size === paginatedBlogs.length && paginatedBlogs.length > 0}
                onChange={toggleSelectAll}
                style={{ width: '15px', height: '15px', cursor: 'pointer', flexShrink: 0, accentColor: '#1e3a8a' }}
              />
              <span>Select All Current Page</span>
            </label>
          </div>
        )}

        {/* Blog Cards */}
        {!showForm && !showCommentsCenter && !initialLoading && paginatedBlogs.length === 0 && (
          <div className="no-items-text">
            {showTrash ? 'Trash is empty.' : 'No blog posts found. Click "Add New Blog" to create your first post.'}
          </div>
        )}

        {!showForm && !showCommentsCenter && !initialLoading && (
          <div className="bm-blog-cards-list">
            {paginatedBlogs.map(blog => (
              <div key={blog._id} className={`bm-blog-card ${blog.trashed ? 'trashed' : ''} ${blog.featured ? 'featured' : ''}`}>
                {/* Checkbox */}
                <input
                  type="checkbox"
                  checked={selectedBlogs.has(blog._id)}
                  onChange={() => toggleSelectBlog(blog._id)}
                  className="bm-card-checkbox"
                />

                {/* Cover Photo */}
                <div className="bm-card-img-box">
                  {blog.image ? (
                    <img src={mediaUrl(blog.image)} alt={blog.title} onError={(e) => { (e.target as HTMLImageElement).src = '/images/Main_LOGO.webp'; }} />
                  ) : (
                    <div className="bm-card-no-img">No Image</div>
                  )}
                </div>

                {/* Body Details */}
                <div className="bm-card-body">
                  <div className="bm-card-badges-row">
                    <span className="bm-badge category">{blog.category?.replace('-', ' ').toUpperCase()}</span>
                    <span className={`bm-badge status ${blog.status}`}>{blog.status}</span>
                    {blog.featured && <span className="bm-badge featured">⭐ Featured</span>}
                    {blog.trashed && <span className="bm-badge trashed">🗑️ Trashed</span>}
                  </div>

                  <h3 className="bm-card-title">{blog.title}</h3>

                  <p className="bm-card-excerpt">
                    {getExcerpt(blog.content)}
                  </p>

                  {blog.tags && blog.tags.length > 0 && (
                    <div className="bm-card-tags">
                      {blog.tags.map((t, idx) => (
                        <span key={idx} className="bm-tag-pill">#{t}</span>
                      ))}
                    </div>
                  )}

                  <div className="bm-card-meta-row">
                    <span>👤 {blog.author}</span>
                    <span>•</span>
                    <span>📅 {new Date(blog.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <span>•</span>
                    <span>⏱️ {blog.readTime || 'Auto'} min</span>
                    <span>•</span>
                    <span>👁️ {blog.views || 0} views</span>
                    <span>•</span>
                    <span>❤️ {blog.likes || 0} likes</span>
                    {blog.comments && blog.comments.length > 0 && (
                      <>
                        <span>•</span>
                        <span>💬 {blog.comments.length} comments</span>
                      </>
                    )}
                  </div>

                  <div className="bm-card-actions">
                    {!blog.trashed ? (
                      <>
                        <button onClick={() => handleEdit(blog)} className="edit-btn" disabled={submitting}>
                          <FontAwesomeIcon icon={faEdit} /> Edit
                        </button>
                        {blog.slug && blog.status === 'published' && (
                          <a
                            href={`/blog/${blog.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="edit-btn"
                            style={{ textDecoration: 'none' }}
                          >
                            <FontAwesomeIcon icon={faEye} /> View
                          </a>
                        )}
                        <button
                          onClick={() => handleToggleFeatured(blog._id)}
                          className="edit-btn"
                          style={{ background: blog.featured ? '#fef9c3' : '#ffffff', color: blog.featured ? '#854d0e' : '#1e3a8a', borderColor: blog.featured ? '#fef08a' : '#cbd5e1' }}
                          disabled={submitting}
                        >
                          <FontAwesomeIcon icon={faStar} /> {blog.featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button onClick={() => setCommentsModal(blog)} className="edit-btn" disabled={submitting}>
                          <FontAwesomeIcon icon={faComments} /> Comments ({blog.comments?.length || 0})
                        </button>
                        <button onClick={() => handleDelete(blog._id)} className="delete-btn" disabled={submitting}>
                          <FontAwesomeIcon icon={faTrash} /> Trash
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => handleRestore(blog._id)} className="restore-btn" disabled={submitting}>
                          <FontAwesomeIcon icon={faUndo} /> Restore Post
                        </button>
                        <button onClick={() => handlePermanentDelete(blog._id)} className="delete-btn" disabled={submitting}>
                          <FontAwesomeIcon icon={faTrash} /> Delete Forever
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modern Pagination Bar */}
        {!showForm && !showCommentsCenter && totalPages > 1 && !initialLoading && (
          <div className="bm-pagination-bar">
            <div className="bm-pagination-info">
              Showing <strong>{(currentPage - 1) * blogsPerPage + 1}–{Math.min(currentPage * blogsPerPage, filteredBlogs.length)}</strong> of <strong>{filteredBlogs.length}</strong> posts (Page {currentPage} of {totalPages})
            </div>
            <div className="bm-pagination-controls">
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="bm-page-nav-btn"
                title="First Page"
              >
                « First
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="bm-page-nav-btn"
                title="Previous Page"
              >
                <FontAwesomeIcon icon={faChevronLeft} /> Previous
              </button>

              {/* Page Numbers */}
              <div className="bm-page-numbers-row">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={`bm-page-num-btn ${currentPage === pageNum ? 'is-active' : ''}`}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="bm-page-nav-btn"
                title="Next Page"
              >
                Next <FontAwesomeIcon icon={faChevronRight} />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="bm-page-nav-btn"
                title="Last Page"
              >
                Last »
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Comments Modal */}
      {commentsModal && (
        <div className="comments-modal-overlay" onClick={() => setCommentsModal(null)}>
          <div className="comments-modal" onClick={e => e.stopPropagation()}>
            <div className="comments-modal-header">
              <div className="comments-modal-title">
                <FontAwesomeIcon icon={faComments} className="comments-header-icon" />
                <div>
                  <h3>Community Comments</h3>
                  <span className="comments-blog-title">{commentsModal.title}</span>
                </div>
              </div>
              <button onClick={() => setCommentsModal(null)} className="comments-modal-close" title="Close Modal">
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            {/* Filter Bar */}
            <div className="comments-filter-bar">
              <div className="comments-tabs">
                <button
                  className={`comments-tab-btn ${commentFilterTab === 'all' ? 'active' : ''}`}
                  onClick={() => setCommentFilterTab('all')}
                >
                  All ({commentsModal.comments?.length || 0})
                </button>
                <button
                  className={`comments-tab-btn ${commentFilterTab === 'pending' ? 'active' : ''}`}
                  onClick={() => setCommentFilterTab('pending')}
                >
                  ⏳ Pending ({(commentsModal.comments || []).filter(c => !c.approved).length})
                </button>
                <button
                  className={`comments-tab-btn ${commentFilterTab === 'approved' ? 'active' : ''}`}
                  onClick={() => setCommentFilterTab('approved')}
                >
                  ✓ Approved ({(commentsModal.comments || []).filter(c => c.approved).length})
                </button>
              </div>
            </div>

            <div className="comments-modal-body">
              {(!commentsModal.comments || commentsModal.comments.length === 0) ? (
                <div className="no-comments-box">
                  <FontAwesomeIcon icon={faComments} className="no-comments-icon" />
                  <p className="no-comments-text">No comments submitted for this article yet.</p>
                </div>
              ) : (
                commentsModal.comments
                  .filter(c => {
                    if (commentFilterTab === 'pending') return !c.approved;
                    if (commentFilterTab === 'approved') return c.approved;
                    return true;
                  })
                  .map(comment => (
                    <div key={comment._id} className={`comment-item ${comment.approved ? 'is-approved' : 'is-pending'}`}>
                      <div className="comment-user-row">
                        <div className="comment-avatar">
                          {(comment.user || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div className="comment-user-info">
                          <div className="comment-name-badge">
                            <strong className="comment-user-name">{comment.user}</strong>
                            {comment.email && <span className="comment-email">({comment.email})</span>}
                          </div>
                          <span className="comment-date">
                            <FontAwesomeIcon icon={faClock} /> {new Date(comment.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                          </span>
                        </div>
                        <span className={`comment-status-pill ${comment.approved ? 'approved' : 'pending'}`}>
                          {comment.approved ? '✓ Approved' : '⏳ Pending Approval'}
                        </span>
                      </div>

                      <div className="comment-text-box">
                        <p className="comment-text">{comment.text}</p>
                      </div>

                      <div className="comment-actions-bar">
                        {!comment.approved && (
                          <button onClick={() => handleApproveComment(commentsModal._id, comment._id)} className="comment-action-btn approve">
                            <FontAwesomeIcon icon={faCheckCircle} /> Approve Comment
                          </button>
                        )}
                        <button onClick={() => handleDeleteComment(commentsModal._id, comment._id)} className="comment-action-btn delete">
                          <FontAwesomeIcon icon={faTrash} /> Delete
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {previewLightboxUrl && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setPreviewLightboxUrl(null)}
        >
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setPreviewLightboxUrl(null)}
              style={{
                position: 'absolute',
                top: '-12px',
                right: '-12px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#dc2626',
                color: '#ffffff',
                border: '2px solid #ffffff',
                fontSize: '16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
              }}
            >
              ✕
            </button>
            <img
              src={previewLightboxUrl}
              alt="Enlarged Cover Preview"
              style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: '8px', objectFit: 'contain', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
              onError={(e) => { (e.target as HTMLImageElement).src = '/images/Main_LOGO.webp'; }}
            />
          </div>
        </div>
      )}

      <Toast
        type={toast.type}
        message={toast.message}
        show={toast.show}
        onClose={hideToast}
        duration={3500}
      />
    </div>
  );
};

export default BlogManager;

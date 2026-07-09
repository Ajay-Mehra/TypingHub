import React, { useEffect, useState, useRef, ChangeEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faNewspaper,
  faPlus,
  faEdit,
  faTrash,
  faTimes,
  faInfoCircle,
  faImage,
  faTags,
  faClock,
  faEye,
  faHeart,
  faUser,
  faCalendarAlt,
  faChevronLeft,
  faChevronRight,
  faSpinner,
  faStar,
  faSearch,
  faChartBar,
  faUndo,
  faCheckCircle,
  faExclamationCircle,
  faComments,
  faFilter,
  faBroom,
  faFolderPlus
} from '@fortawesome/free-solid-svg-icons';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import Toast, { ToastType } from '../../../components/Toast/Toast';
import LoadingSpinner from '../../../components/LoadingSpinner/LoadingSpinner';
import './BlogManager.css';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';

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
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const blogsPerPage = 10;
  const [toast, setToast] = useState<{ show: boolean; type: ToastType; message: string }>({ show: false, type: 'info', message: '' });

  // New states
  const [adminSearch, setAdminSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedBlogs, setSelectedBlogs] = useState<Set<string>>(new Set());
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showSEO, setShowSEO] = useState(false);
  const [commentsModal, setCommentsModal] = useState<Blog | null>(null);
  const [showTrash, setShowTrash] = useState(false);

  // Dynamic categories
  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const quillRef = useRef<ReactQuill>(null);

  const defaultCategories = [
    { id: 'typing-tips', name: 'Typing Tips' },
    { id: 'exam-prep', name: 'Exam Preparation' },
    { id: 'success-stories', name: 'Success Stories' },
    { id: 'speed-techniques', name: 'Speed Techniques' },
    { id: 'practice-exercises', name: 'Practice Exercises' }
  ];

  const statusOptions = [
    { id: 'draft', name: 'Draft' },
    { id: 'published', name: 'Published' },
    { id: 'archived', name: 'Archived' }
  ];

  // React Quill modules with custom image handler
  const quillModules = {
    toolbar: {
      container: [
        [{ header: [1, 2, 3, 4, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['blockquote', 'code-block'],
        ['link', 'image'],
        [{ color: [] }, { background: [] }],
        [{ align: [] }],
        ['clean']
      ],
      handlers: {
        image: function () {
          const input = document.createElement('input');
          input.setAttribute('type', 'file');
          input.setAttribute('accept', 'image/*');
          input.click();
          input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;
            const token = getAccessToken();
            if (!token) { alert('Authentication required'); return; }

            const formData = new FormData();
            formData.append('image', file);
            try {
              const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/upload-image`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
              });
              if (!response.ok) throw new Error('Image upload failed');
              const data = await response.json();
              const quill = quillRef.current?.getEditor();
              if (quill) {
                const range = quill.getSelection(true);
                quill.insertEmbed(range.index, 'image', data.url);
                quill.setSelection(range.index + 1);
              }
            } catch (err) {
              console.error('Image upload error:', err);
              alert('Failed to upload image');
            }
          };
        }
      }
    },
  };

  const quillFormats = [
    'header', 'bold', 'italic', 'underline', 'strike',
    'list', 'blockquote', 'code-block', 'link', 'image',
    'color', 'background', 'align'
  ];

  const fetchBlogs = async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    setError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      let url = `${API_CONFIG.BASE_URL}/blogs?includeTrash=true`;
      if (adminSearch) url += `&search=${encodeURIComponent(adminSearch)}`;
      if (statusFilter !== 'all') url += `&status=${statusFilter}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch blogs (${response.status})`);
      }

      const data = await response.json();
      setBlogs(data.blogs || data);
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
    if (!window.confirm('Delete this category?')) return;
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
    const previewWindow = window.open('', '_blank');
    if (!previewWindow) return;
    const title = form.title || 'Untitled Blog';
    const content = form.content || '';
    const category = form.category || 'Uncategorized';
    const tags = form.tags || [];
    const image = form.image || '';

    previewWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${title} - Preview</title>
        <meta charset="utf-8">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Georgia', serif; background: #f8f9fa; color: #1a1a2e; padding: 20px; max-width: 800px; margin: 0 auto; }
          .preview-banner { background: #ff9800; color: white; padding: 12px 20px; border-radius: 8px 8px 0 0; font-weight: bold; text-align: center; font-size: 14px; }
          .category-badge { display: inline-block; background: #e3f2fd; color: #1565c0; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 20px 0 10px; }
          h1 { font-size: 32px; line-height: 1.3; margin-bottom: 12px; }
          .meta { color: #666; font-size: 14px; margin-bottom: 24px; }
          .cover-img { width: 100%; max-height: 400px; object-fit: cover; border-radius: 12px; margin-bottom: 24px; }
          .content { font-size: 17px; line-height: 1.8; }
          .content h1, .content h2, .content h3 { margin: 24px 0 12px; }
          .content p { margin-bottom: 16px; }
          .content img { max-width: 100%; border-radius: 8px; margin: 16px 0; }
          .tags { margin-top: 32px; padding-top: 16px; border-top: 1px solid #ddd; display: flex; flex-wrap: wrap; gap: 8px; }
          .tag { background: #f0f0f0; padding: 4px 12px; border-radius: 16px; font-size: 13px; color: #555; }
        </style>
      </head>
      <body>
        <div class="preview-banner">\uD83D\uDCDD DRAFT PREVIEW — Not published yet</div>
        <div class="category-badge">${category.replace('-', ' ')}</div>
        <h1>${title}</h1>
        <div class="meta">By ${form.author || 'TypingHub'} • ${form.readTime || '?'} min read</div>
        ${image ? `<img class="cover-img" src="${image}" alt="${title}">` : ''}
        <div class="content">${content}</div>
        ${tags.length > 0 ? `<div class="tags">${tags.map(t => `<span class="tag">#${t}</span>`).join('')}</div>` : ''}
      </body>
      </html>
    `);
    previewWindow.document.close();
  };

  useEffect(() => {
    fetchBlogs(true);
    fetchAnalytics();
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [adminSearch, statusFilter]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    setForm({ ...form, tags });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const submitData = { ...form };
      if (!submitData.readTime && submitData.content) {
        const plainText = submitData.content.replace(/<[^>]+>/g, '');
        submitData.readTime = Math.ceil(plainText.split(/\s+/).length / 200);
      }
      if (!submitData.publishedAt) submitData.publishedAt = undefined as any;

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
      featured: false, metaTitle: '', metaDescription: '', ogImage: '', publishedAt: ''
    });
    setEditingId(null);
    setShowForm(false);
    setFormError(null);
    setShowSEO(false);
  };

  const handleEdit = (blog: Blog) => {
    setForm({
      title: blog.title,
      content: blog.content,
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
      publishedAt: blog.publishedAt ? new Date(blog.publishedAt).toISOString().slice(0, 16) : '',
    });
    setEditingId(blog._id);
    setShowForm(true);
    setFormError(null);
    setShowSEO(false);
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
    if (!window.confirm('Permanently delete this blog? This cannot be undone!')) return;
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      const response = await fetch(`${API_CONFIG.BASE_URL}/blogs/${id}/permanent`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to permanently delete');
      showToast('success', 'Blog permanently deleted');
      fetchBlogs();
      fetchAnalytics();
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
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed');
      showToast('success', 'Comment approved');
      if (commentsModal?._id === blogId) {
        const updated = { ...commentsModal, comments: commentsModal.comments?.map(c => c._id === commentId ? { ...c, approved: true } : c) };
        setCommentsModal(updated as Blog);
      }
      fetchBlogs();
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
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed');
      showToast('success', 'Comment deleted');
      if (commentsModal?._id === blogId) {
        setCommentsModal({ ...commentsModal, comments: commentsModal.comments?.filter(c => c._id !== commentId) });
      }
      fetchBlogs();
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

  return (
    <div className="blog-mgr-page">
      {/* Sticky Header */}
      <div className="blog-mgr-fixed-header">
        <div className="page-header-section">
          <h2>
            <FontAwesomeIcon icon={faNewspaper} />
            Blog Manager
          </h2>
          <p className="page-description">Create, edit, and manage blog posts with rich content, SEO optimization, and analytics</p>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="blog-mgr-scrollable-content">
        {initialLoading && <LoadingSpinner fullScreen text="Loading blogs..." />}
        {error && <div className="error-message">{error}</div>}

        {/* Analytics Toggle Button */}
        {!showForm && !initialLoading && (
          <div className="blog-mgr-toolbar">
            <button
              className={`toolbar-btn ${showAnalytics ? 'active' : ''}`}
              onClick={() => { setShowAnalytics(!showAnalytics); if (!analytics) fetchAnalytics(); }}
            >
              <FontAwesomeIcon icon={faChartBar} /> Analytics
            </button>
            <button
              className={`toolbar-btn ${showTrash ? 'active' : ''}`}
              onClick={() => { setShowTrash(!showTrash); setCurrentPage(1); }}
            >
              <FontAwesomeIcon icon={faBroom} /> Trash {trashedCount > 0 && `(${trashedCount})`}
            </button>
          </div>
        )}

        {/* Analytics Dashboard */}
        {showAnalytics && analytics && (
          <div className="analytics-panel">
            <div className="analytics-grid">
              <div className="analytics-card">
                <div className="analytics-value">{analytics.totalBlogs}</div>
                <div className="analytics-label">Total Blogs</div>
              </div>
              <div className="analytics-card published">
                <div className="analytics-value">{analytics.publishedBlogs}</div>
                <div className="analytics-label">Published</div>
              </div>
              <div className="analytics-card draft">
                <div className="analytics-value">{analytics.draftBlogs}</div>
                <div className="analytics-label">Drafts</div>
              </div>
              <div className="analytics-card featured">
                <div className="analytics-value">{analytics.featuredBlogs}</div>
                <div className="analytics-label">Featured</div>
              </div>
              <div className="analytics-card views">
                <div className="analytics-value">{analytics.totalViews.toLocaleString()}</div>
                <div className="analytics-label">Total Views</div>
              </div>
              <div className="analytics-card likes">
                <div className="analytics-value">{analytics.totalLikes.toLocaleString()}</div>
                <div className="analytics-label">Total Likes</div>
              </div>
            </div>
            {analytics.topBlogs.length > 0 && (
              <div className="top-blogs-section">
                <h4>Top 5 Blogs by Views</h4>
                <div className="top-blogs-list">
                  {analytics.topBlogs.map((b, i) => (
                    <div key={b._id} className="top-blog-item">
                      <span className="top-rank">#{i + 1}</span>
                      <span className="top-title">{b.title}</span>
                      <span className="top-stats"><FontAwesomeIcon icon={faEye} /> {b.views} &nbsp; <FontAwesomeIcon icon={faHeart} /> {b.likes}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Add New Blog Button */}
        {!showForm && !initialLoading && !showTrash && (
          <button
            className="add-new-btn"
            onClick={() => { setShowForm(true); setEditingId(null); setForm({ category: 'typing-tips', tags: [], author: 'TypingHub', status: 'published', featured: false, metaTitle: '', metaDescription: '', ogImage: '', publishedAt: '' }); }}
          >
            <FontAwesomeIcon icon={faPlus} />
            Add New Blog
          </button>
        )}

        {/* Blog Form */}
        {showForm && (
          <div className="form-section">
            <div className="section-title">
              <h3>
                <FontAwesomeIcon icon={editingId ? faEdit : faPlus} />
                {editingId ? 'Edit Blog Post' : 'Add New Blog Post'}
              </h3>
            </div>

            <div className="info-section">
              <h4><FontAwesomeIcon icon={faInfoCircle} /> Guidelines</h4>
              <ul>
                <li>Use a clear and descriptive title for better SEO</li>
                <li>Use the rich text editor to format your content (headings, bold, lists, links, images)</li>
                <li>Add relevant tags for better discoverability</li>
                <li>Upload an eye-catching cover image (recommended 1200x630px)</li>
                <li>Fill in SEO fields so your blog ranks on Google</li>
                <li>Set as Featured to pin it on the blog page</li>
                <li>Schedule publish date for future auto-publishing</li>
              </ul>
            </div>

            <form onSubmit={handleSubmit} className="blog-form">
              {/* Title and Category */}
              <div className="form-row">
                <div className="form-group" style={{ flex: 2 }}>
                  <label>Title *</label>
                  <input
                    name="title"
                    placeholder="Enter blog title..."
                    value={form.title || ''}
                    onChange={handleChange}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={form.category || 'typing-tips'}
                    onChange={handleChange}
                    required
                    disabled={submitting}
                  >
                    {(blogCategories.length > 0 ? blogCategories.map((cat: BlogCategory) => ({ id: cat.id, name: cat.name })) : defaultCategories).map((cat: { id: string; name: string }) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Rich Text Editor */}
              <div className="form-group">
                <label>Content * (Rich Text Editor)</label>
                <ReactQuill
                  ref={quillRef}
                  value={form.content || ''}
                  onChange={handleContentChange}
                  modules={quillModules}
                  formats={quillFormats}
                  placeholder="Write your blog content here... Use the toolbar for formatting."
                  theme="snow"
                  className="blog-quill-editor"
                />
              </div>

              {/* Category Manager - Collapsible */}
              <div className="category-manager-section">
                <button type="button" className="cat-mgr-toggle" onClick={() => setShowCategoryManager(!showCategoryManager)}>
                  <FontAwesomeIcon icon={faFolderPlus} /> Manage Categories {showCategoryManager ? '▲' : '▼'}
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
                        <FontAwesomeIcon icon={faPlus} /> Add
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Tags and Read Time */}
              <div className="form-row">
                <div className="form-group" style={{ flex: 2 }}>
                  <label><FontAwesomeIcon icon={faTags} /> Tags (comma separated)</label>
                  <input
                    name="tags"
                    placeholder="typing, practice, tips"
                    value={form.tags?.join(', ') || ''}
                    onChange={handleTagsChange}
                    disabled={submitting}
                  />
                </div>
                <div className="form-group">
                  <label><FontAwesomeIcon icon={faClock} /> Read Time (min)</label>
                  <input
                    name="readTime"
                    type="number"
                    placeholder="Auto-calculated"
                    value={form.readTime || ''}
                    onChange={handleChange}
                    min="1"
                    disabled={submitting}
                  />
                </div>
              </div>

              {/* Author, Status, Featured */}
              <div className="form-row form-row-3">
                <div className="form-group">
                  <label><FontAwesomeIcon icon={faUser} /> Author</label>
                  <input
                    name="author"
                    placeholder="TypingHub"
                    value={form.author || 'TypingHub'}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={form.status || 'published'}
                    onChange={handleChange}
                    disabled={submitting}
                  >
                    {statusOptions.map(status => (
                      <option key={status.id} value={status.id}>{status.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Schedule Publish</label>
                  <input
                    name="publishedAt"
                    type="datetime-local"
                    value={form.publishedAt || ''}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                </div>
              </div>

              {/* Featured toggle */}
              <div className="form-group featured-toggle">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={form.featured || false}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    disabled={submitting}
                  />
                  <FontAwesomeIcon icon={faStar} /> Featured Blog (pinned at top)
                </label>
              </div>

              {/* Image Upload */}
              <div className="form-group">
                <label><FontAwesomeIcon icon={faImage} /> Cover Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={submitting || imageUploading}
                />
                {imageUploading && <div className="uploading-text"><FontAwesomeIcon icon={faSpinner} spin /> Uploading...</div>}
                {form.image && (
                  <div className="image-preview">
                    <img src={form.image} alt="Preview" />
                  </div>
                )}
              </div>

              {/* SEO Section - Collapsible */}
              <div className="seo-section">
                <button type="button" className="seo-toggle-btn" onClick={() => setShowSEO(!showSEO)}>
                  <FontAwesomeIcon icon={faSearch} />
                  SEO Settings {showSEO ? '▲' : '▼'}
                </button>
                {showSEO && (
                  <div className="seo-fields">
                    <div className="form-group">
                      <label>Meta Title (shown in Google search)</label>
                      <input
                        name="metaTitle"
                        placeholder="Leave empty to use blog title"
                        value={form.metaTitle || ''}
                        onChange={handleChange}
                        disabled={submitting}
                        maxLength={70}
                      />
                      <span className="char-count">{(form.metaTitle || '').length}/70</span>
                    </div>
                    <div className="form-group">
                      <label>Meta Description (shown in Google search)</label>
                      <textarea
                        name="metaDescription"
                        placeholder="Brief description for search engines (max 160 chars)"
                        value={form.metaDescription || ''}
                        onChange={handleChange}
                        rows={3}
                        disabled={submitting}
                        maxLength={160}
                      />
                      <span className="char-count">{(form.metaDescription || '').length}/160</span>
                    </div>
                    <div className="form-group">
                      <label>OG Image URL (social media share preview)</label>
                      <input
                        name="ogImage"
                        placeholder="https://... or leave empty to use cover image"
                        value={form.ogImage || ''}
                        onChange={handleChange}
                        disabled={submitting}
                      />
                    </div>
                  </div>
                )}
              </div>

              {formError && <div className="error-message">{formError}</div>}

              {/* Action Buttons */}
              <div className="button-group">
                <button type="submit" className="submit-btn" disabled={submitting}>
                  <FontAwesomeIcon icon={submitting ? faSpinner : (editingId ? faEdit : faPlus)} spin={submitting} />
                  {submitting ? 'Saving...' : (editingId ? 'Update Blog' : 'Add Blog')}
                </button>
                <button type="button" className="preview-btn" onClick={handlePreviewDraft} disabled={submitting}>
                  <FontAwesomeIcon icon={faEye} /> Preview
                </button>
                <button type="button" onClick={resetForm} className="cancel-btn" disabled={submitting}>
                  <FontAwesomeIcon icon={faTimes} />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Bulk Actions Bar */}
        {selectedBlogs.size > 0 && !showForm && (
          <div className="bulk-actions-bar">
            <span>{selectedBlogs.size} selected</span>
            {showTrash ? (
              <>
                <button onClick={() => handleBulkAction('restore')} className="bulk-btn restore-btn">
                  <FontAwesomeIcon icon={faUndo} /> Restore
                </button>
                <button onClick={() => handleBulkAction('delete')} className="bulk-btn perm-delete-btn">
                  <FontAwesomeIcon icon={faTrash} /> Delete Forever
                </button>
              </>
            ) : (
              <button onClick={() => handleBulkAction('trash')} className="bulk-btn trash-btn">
                <FontAwesomeIcon icon={faTrash} /> Move to Trash
              </button>
            )}
            <button onClick={() => setSelectedBlogs(new Set())} className="bulk-btn clear-btn">
              <FontAwesomeIcon icon={faTimes} /> Clear
            </button>
          </div>
        )}

        {/* Admin Search & Filter */}
        {!showForm && !initialLoading && (
          <div className="admin-filter-bar">
            <div className="admin-search-box">
              <FontAwesomeIcon icon={faSearch} className="admin-search-icon" />
              <input
                type="text"
                placeholder="Search blogs by title, content, tags..."
                value={adminSearch}
                onChange={(e) => { setAdminSearch(e.target.value); setCurrentPage(1); }}
                className="admin-search-input"
              />
            </div>
            {!showTrash && (
              <div className="admin-filter-group">
                <FontAwesomeIcon icon={faFilter} />
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                  className="admin-filter-select"
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            )}
          </div>
        )}

        {/* Blogs List Header */}
        {!initialLoading && (
          <div className="list-header-section">
            <h3>
              <FontAwesomeIcon icon={faNewspaper} />
              {showTrash ? `Trash (${trashedCount})` : `All Blog Posts (${filteredBlogs.length})`}
            </h3>
            {paginatedBlogs.length > 0 && (
              <label className="select-all-label">
                <input
                  type="checkbox"
                  checked={selectedBlogs.size === paginatedBlogs.length && paginatedBlogs.length > 0}
                  onChange={toggleSelectAll}
                />
                Select All
              </label>
            )}
          </div>
        )}

        {/* Blog Cards */}
        {!initialLoading && paginatedBlogs.length === 0 && (
          <div className="no-items-text">
            {showTrash ? 'Trash is empty.' : 'No blog posts found. Click "Add New Blog" to create your first post.'}
          </div>
        )}

        {!initialLoading && paginatedBlogs.map(blog => (
          <div key={blog._id} className={`item-card ${blog.trashed ? 'trashed-card' : ''} ${blog.featured ? 'featured-card' : ''}`}>
            {/* Checkbox */}
            <div className="blog-card-checkbox">
              <input
                type="checkbox"
                checked={selectedBlogs.has(blog._id)}
                onChange={() => toggleSelectBlog(blog._id)}
              />
            </div>

            <div className="item-details">
              <div className="item-name">
                {blog.featured && <FontAwesomeIcon icon={faStar} className="featured-star" title="Featured" />}
                {blog.title}
              </div>

              <div className="item-info">
                <span className="label">Slug:</span>
                <span className="value slug-value">{blog.slug || '-'}</span>
              </div>

              <div className="item-info">
                <span className="label">Category:</span>
                <span className="value">
                  <span className="blog-cat-badge">{blog.category?.replace('-', ' ').toUpperCase()}</span>
                </span>
              </div>

              <div className="item-info">
                <span className="label">Status:</span>
                <span className="value">
                  <span className={`status-pill ${blog.status}`}>{blog.status}</span>
                  {blog.trashed && <span className="status-pill trashed">trashed</span>}
                </span>
              </div>

              <div className="item-info">
                <span className="label"><FontAwesomeIcon icon={faUser} /> Author:</span>
                <span className="value">{blog.author}</span>
              </div>

              <div className="item-info">
                <span className="label"><FontAwesomeIcon icon={faClock} /> Read Time:</span>
                <span className="value">{blog.readTime || 'Auto'} min</span>
              </div>

              <div className="item-info">
                <span className="label"><FontAwesomeIcon icon={faEye} /> Views:</span>
                <span className="value">{blog.views || 0}</span>
              </div>

              <div className="item-info">
                <span className="label"><FontAwesomeIcon icon={faHeart} /> Likes:</span>
                <span className="value">{blog.likes || 0}</span>
              </div>

              <div className="item-info">
                <span className="label"><FontAwesomeIcon icon={faComments} /> Comments:</span>
                <span className="value">
                  {blog.comments?.length || 0}
                  {blog.comments?.filter(c => !c.approved).length ? (
                    <span className="pending-badge"> ({blog.comments.filter(c => !c.approved).length} pending)</span>
                  ) : null}
                </span>
              </div>

              <div className="item-info">
                <span className="label"><FontAwesomeIcon icon={faCalendarAlt} /> Created:</span>
                <span className="value">{new Date(blog.createdAt).toLocaleDateString()}</span>
              </div>

              {blog.tags && blog.tags.length > 0 && (
                <div className="blog-tags-row">
                  {blog.tags.map((tag, index) => (
                    <span key={index} className="blog-tag-pill">#{tag}</span>
                  ))}
                </div>
              )}

              <div className="blog-snippet">
                {blog.content.replace(/<[^>]+>/g, '').substring(0, 150)}{blog.content.length > 150 ? '...' : ''}
              </div>
            </div>

            {blog.image && (
              <div className="blog-card-image-gov">
                <img src={blog.image} alt={blog.title} />
              </div>
            )}

            {/* Actions */}
            <div className="item-actions">
              {!blog.trashed && (
                <>
                  <button onClick={() => handleEdit(blog)} className="action-btn edit-btn" disabled={submitting}>
                    <FontAwesomeIcon icon={faEdit} /> Edit
                  </button>
                  <button
                    onClick={() => handleToggleFeatured(blog._id)}
                    className={`action-btn feature-btn ${blog.featured ? 'is-featured' : ''}`}
                    disabled={submitting}
                  >
                    <FontAwesomeIcon icon={faStar} /> {blog.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    onClick={() => setCommentsModal(blog)}
                    className="action-btn comments-btn"
                    disabled={submitting}
                  >
                    <FontAwesomeIcon icon={faComments} /> Comments ({blog.comments?.length || 0})
                  </button>
                  <button onClick={() => handleDelete(blog._id)} className="action-btn delete-btn" disabled={submitting}>
                    <FontAwesomeIcon icon={faTrash} /> Trash
                  </button>
                </>
              )}
              {blog.trashed && (
                <>
                  <button onClick={() => handleRestore(blog._id)} className="action-btn restore-btn" disabled={submitting}>
                    <FontAwesomeIcon icon={faUndo} /> Restore
                  </button>
                  <button onClick={() => handlePermanentDelete(blog._id)} className="action-btn perm-delete-btn" disabled={submitting}>
                    <FontAwesomeIcon icon={faTrash} /> Delete Forever
                  </button>
                </>
              )}
            </div>
          </div>
        ))}

        {/* Pagination */}
        {totalPages > 1 && !initialLoading && (
          <div className="pagination-container-gov">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="pagination-btn-gov"
            >
              <FontAwesomeIcon icon={faChevronLeft} /> Previous
            </button>
            <span className="pagination-info-gov">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="pagination-btn-gov"
            >
              Next <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </div>
        )}
      </div>

      {/* Comments Modal */}
      {commentsModal && (
        <div className="comments-modal-overlay" onClick={() => setCommentsModal(null)}>
          <div className="comments-modal" onClick={e => e.stopPropagation()}>
            <div className="comments-modal-header">
              <h3><FontAwesomeIcon icon={faComments} /> Comments — {commentsModal.title}</h3>
              <button onClick={() => setCommentsModal(null)} className="comments-modal-close">
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
            <div className="comments-modal-body">
              {(!commentsModal.comments || commentsModal.comments.length === 0) && (
                <p className="no-comments-text">No comments yet.</p>
              )}
              {commentsModal.comments?.map(comment => (
                <div key={comment._id} className={`comment-item ${comment.approved ? 'approved' : 'pending'}`}>
                  <div className="comment-header">
                    <strong>{comment.user}</strong>
                    {comment.email && <span className="comment-email">({comment.email})</span>}
                    <span className="comment-date">{new Date(comment.date).toLocaleString()}</span>
                    <span className={`comment-status ${comment.approved ? 'approved' : 'pending'}`}>
                      {comment.approved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                  <div className="comment-actions">
                    {!comment.approved && (
                      <button onClick={() => handleApproveComment(commentsModal._id, comment._id)} className="comment-action-btn approve">
                        <FontAwesomeIcon icon={faCheckCircle} /> Approve
                      </button>
                    )}
                    <button onClick={() => handleDeleteComment(commentsModal._id, comment._id)} className="comment-action-btn delete">
                      <FontAwesomeIcon icon={faTrash} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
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

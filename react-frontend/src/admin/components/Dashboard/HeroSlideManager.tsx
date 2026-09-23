import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faEdit, 
  faTrash, 
  faBroadcastTower, 
  faStopCircle, 
  faNewspaper,
  faLink,
  faSearch,
  faSave,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import { deleteDirectlyOrRequest } from '../../utils/contentDeletion';
import './HeroSlideManager.css';
import './CourseCouponDepartment.css';

interface HeroSlide {
  _id: string;
  tag: string;
  tagClass: string;
  text: string;
  link?: string;
  isActive: boolean;
  order: number;
}

const renderHighlightedText = (text: string) => {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    const marked = part.match(/^\*\*([^*]+)\*\*$/);
    if (marked) {
      return (
        <mark key={index} className="slide-text-mark">
          {marked[1]}
        </mark>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

const previewCtaLabel = (link?: string): string => {
  const clean = (link || '').toLowerCase();
  if (!clean) return '';
  if (clean.includes('t.me') || clean.includes('telegram')) return 'Join Telegram';
  return 'Open Link';
};

const HeroSlideManager: React.FC = () => {
  const { user } = useAuth();
  const superAdmin = isSuperAdminUser(user);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<HeroSlide>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchText, setSearchText] = useState('');

  const triggerAlert = (type: 'success' | 'error', msg: string) => {
    if (type === 'success') {
      setSuccess(msg);
      setError(null);
      setTimeout(() => setSuccess(null), 3000);
    } else {
      setError(msg);
      setSuccess(null);
      setTimeout(() => setError(null), 4000);
    }
  };

  const fetchSlides = async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const url = `${API_CONFIG.BASE_URL}/hero-slides`;
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch slides (${response.status})`);
      }

      const data = await response.json();
      setSlides(data.map((s: any) => ({ ...s, _id: s._id || s.id })).sort((a: HeroSlide, b: HeroSlide) => a.order - b.order));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch slides');
    } finally {
      if (isInitial) setInitialLoading(false);
    }
  };

  useEffect(() => { fetchSlides(true); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    if (!form.tag || !form.text) {
      triggerAlert('error', 'Tag label and slide text are required');
      setSubmitting(false);
      return;
    }
    
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');
      
      const payload = {
        tag: form.tag,
        tagClass: form.tagClass || '',
        text: form.text,
        link: form.link || '',
        isActive: editingId ? (form.isActive ?? true) : true,
        order: editingId ? (form.order ?? 0) : slides.length
      };
      
      const response = await fetch(
        editingId ? `${API_CONFIG.BASE_URL}/hero-slides/${editingId}` : `${API_CONFIG.BASE_URL}/hero-slides`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to save slide (${response.status})`);
      }
      
      setForm({});
      setEditingId(null);
      setShowForm(false);
      fetchSlides();
      triggerAlert('success', editingId ? 'News slide updated successfully' : 'New news slide created successfully');
    } catch (err: any) {
      triggerAlert('error', err.message || 'Failed to save slide');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (slide: HeroSlide) => {
    setForm({
      tag: slide.tag,
      tagClass: slide.tagClass,
      text: slide.text,
      link: slide.link || '',
      isActive: slide.isActive,
      order: slide.order
    });
    setEditingId(slide._id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    const slide = slides.find(s => s._id === id);
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'hero_slide',
        itemId: id,
        itemName: slide?.text || slide?.tag || 'Hero slide',
        confirmMessage: 'Delete this slide ticker?',
        executeDelete: async () => {
          const token = getAccessToken();
          if (!token) throw new Error('Authentication required');
          const response = await fetch(`${API_CONFIG.BASE_URL}/hero-slides/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to delete slide');
          }
          fetchSlides();
        }
      });
      if (result === 'deleted') triggerAlert('success', 'Slide deleted successfully');
      if (result === 'requested') triggerAlert('success', 'Deletion request sent to Super Admin');
    } catch (err: any) {
      triggerAlert('error', err.message || 'Failed to delete slide');
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    const previousIsActive = slide.isActive;
    setSlides(prev => prev.map(s => s._id === slide._id ? { ...s, isActive: !s.isActive } : s));
    try {
      const token = getAccessToken();
      if (!token) throw new Error('Authentication required');

      const response = await fetch(`${API_CONFIG.BASE_URL}/hero-slides/${slide._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...slide, isActive: !slide.isActive })
      });
      if (!response.ok) {
        throw new Error('Failed to update active status');
      }
      triggerAlert('success', `Slide ${!slide.isActive ? 'activated' : 'deactivated'} successfully`);
    } catch (err: any) {
      setSlides(prev => prev.map(s => s._id === slide._id ? { ...s, isActive: previousIsActive } : s));
      triggerAlert('error', err.message || 'Failed to update active status');
    }
  };

  const tagClassOptions = [
    { value: '', label: 'Default' },
    { value: 'live', label: 'Live' },
    { value: 'results', label: 'Results' },
    { value: 'news', label: 'News' },
    { value: 'important', label: 'Important' },
    { value: 'new', label: 'New' },
    { value: 'update', label: 'Update' },
    { value: 'urgent', label: 'Urgent' },
    { value: 'announcement', label: 'Announcement' },
    { value: 'alert', label: 'Alert' },
    { value: 'info', label: 'Info' },
    { value: 'success', label: 'Success' },
    { value: 'warning', label: 'Warning' },
    { value: 'telegram', label: 'Telegram' }
  ];

  const filteredSlides = slides.filter(s => 
    !searchText || 
    s.text.toLowerCase().includes(searchText.toLowerCase()) ||
    s.tag.toLowerCase().includes(searchText.toLowerCase())
  );

  const activeSlidesCount = slides.filter(s => s.isActive).length;

  return (
    <div className="hero-slide-mgr-container">
      {/* Alert Boxes */}
      {success && <div className="admin-alert alert-success">{success}</div>}
      {error && <div className="admin-alert alert-error">{error}</div>}

      {/* Top Filter Bar */}
      <p className="hero-slide-where-hint">
        Active slides scroll in the thin bar on the <strong>public homepage hero</strong> (under the main heading). They do not appear on exam pages. Coupons and live competition alerts are added to the same bar automatically.
      </p>
      <div className="hero-slide-filter-bar">
        <div className="cc-filter-bar-left">
          <div className="cc-search-wrap">
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input 
              type="text" 
              placeholder="Search ticker slides by text or tag..." 
              className="cc-search-input"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
            {activeSlidesCount} of {slides.length} Broadcasts Active
          </span>
        </div>

        <div className="cc-filter-bar-right">
          <button 
            type="button" 
            className="cc-primary-btn"
            onClick={() => {
              if (showForm) {
                setShowForm(false);
                setEditingId(null);
                setForm({});
              } else {
                setForm({});
                setEditingId(null);
                setShowForm(true);
              }
            }}
          >
            <FontAwesomeIcon icon={showForm ? faArrowLeft : faPlus} />
            <span>{showForm ? 'Close Form' : 'Add News Slide'}</span>
          </button>
        </div>
      </div>

      {/* Add / Edit Slide Form */}
      {showForm && (
        <div className="hero-slide-form-card">
          <div className="cc-form-header">
            <div className="cc-form-title">
              <FontAwesomeIcon icon={editingId ? faEdit : faPlus} />
              <span>{editingId ? 'Edit Hero News Slide' : 'Create New Hero News Slide'}</span>
            </div>
            <button type="button" className="cc-secondary-btn" onClick={() => { setShowForm(false); setEditingId(null); }}>
              Cancel
            </button>
          </div>

          <p className="hero-slide-color-hint">
            Wrap any words in double asterisks to color them on the homepage ticker, for example Join <code>**Telegram**</code> for daily exam updates. Pick a badge theme so the tag and the button stand out — Telegram theme turns the button blue.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="cc-form-grid">
              <div className="cc-form-group">
                <label>Tag Label *</label>
                <input 
                  type="text" 
                  name="tag" 
                  placeholder="e.g. TELEGRAM, NEWS, URGENT" 
                  value={form.tag || ''} 
                  onChange={handleChange} 
                  required 
                />
              </div>

              <div className="cc-form-group">
                <label>Tag Badge Theme Color</label>
                <select name="tagClass" value={form.tagClass || ''} onChange={handleChange}>
                  {tagClassOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="cc-form-group" style={{ gridColumn: 'span 2' }}>
                <label>Destination Hyperlink (Optional)</label>
                <input 
                  type="text" 
                  name="link" 
                  placeholder="https://t.me/TypingHubOfficial or /ssc-cgl" 
                  value={form.link || ''} 
                  onChange={handleChange} 
                />
              </div>
            </div>

            <div className="cc-form-group" style={{ marginBottom: '14px' }}>
              <label>Slide Announcement Text *</label>
              <textarea 
                name="text" 
                placeholder="Exam ki tyari jaldi karni hai? **Telegram join** kar lo daily updates ke liye." 
                value={form.text || ''} 
                onChange={handleChange} 
                required 
              />
            </div>

            {(form.tag || form.text) && (
              <div>
                <span className="hero-slide-ticker-preview-label">Homepage ticker preview</span>
                <div className="hero-slide-ticker-preview" aria-hidden="true">
                  {form.tag ? (
                    <span className={`slide-tag-badge ${form.tagClass || ''}`}>
                      {form.tag}
                    </span>
                  ) : null}
                  <span className="hero-slide-preview-text">
                    {renderHighlightedText(form.text || '')}
                  </span>
                  {form.link ? (
                    <span className={`hero-slide-preview-cta tone-${form.tagClass || (String(form.link).toLowerCase().includes('t.me') || String(form.link).toLowerCase().includes('telegram') ? 'telegram' : 'info')}`}>
                      {previewCtaLabel(form.link)}
                    </span>
                  ) : null}
                </div>
              </div>
            )}

            <div className="cc-form-actions">
              <button type="submit" className="cc-primary-btn" disabled={submitting}>
                <FontAwesomeIcon icon={faSave} />
                <span>{submitting ? 'Saving...' : editingId ? 'Update Slide' : 'Save Slide'}</span>
              </button>
              <button type="button" className="cc-secondary-btn" onClick={() => { setShowForm(false); setEditingId(null); }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Slides Table */}
      <div className="hero-slide-table-card">
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead>
              <tr>
                <th style={{ width: '160px', whiteSpace: 'nowrap' }}>Tag Style</th>
                <th>Announcement Headline</th>
                <th>Link Target</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSlides.map((slide) => {
                const colorName = tagClassOptions.find(opt => opt.value === slide.tagClass)?.label || 'Default';
                return (
                  <tr key={slide._id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className={`slide-tag-badge ${slide.tagClass}`}>
                        {slide.tag || colorName}
                      </span>
                    </td>
                    <td>
                      <div className="slide-text-cell">
                        <strong>{renderHighlightedText(slide.text)}</strong>
                      </div>
                    </td>
                    <td>
                      {slide.link ? (
                        <span className="slide-link-tag">
                          <FontAwesomeIcon icon={faLink} />
                          <span>{slide.link}</span>
                        </span>
                      ) : (
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>None</span>
                      )}
                    </td>
                    <td>
                      <span className={`cc-status-pill ${slide.isActive ? 'active' : 'inactive'}`}>
                        {slide.isActive ? 'Broadcasting' : 'Paused'}
                      </span>
                    </td>
                    <td>
                      <div className="cc-action-group" style={{ justifyContent: 'flex-end' }}>
                        <button 
                          type="button" 
                          className="cc-action-btn"
                          title={slide.isActive ? 'Pause broadcast' : 'Activate broadcast'}
                          onClick={() => handleToggleActive(slide)}
                        >
                          <FontAwesomeIcon icon={slide.isActive ? faStopCircle : faBroadcastTower} style={{ color: slide.isActive ? '#ea580c' : '#16a34a' }} />
                        </button>
                        <button 
                          type="button" 
                          className="cc-action-btn"
                          title="Edit Slide"
                          onClick={() => handleEdit(slide)}
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </button>
                        <button 
                          type="button" 
                          className="cc-action-btn del"
                          title="Delete Slide"
                          onClick={() => handleDelete(slide._id)}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredSlides.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    {initialLoading ? 'Loading news slides...' : 'No news ticker slides found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HeroSlideManager;

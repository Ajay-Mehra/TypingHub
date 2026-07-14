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
  faTag
} from '@fortawesome/free-solid-svg-icons';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import './HeroSlideManager.css';

interface HeroSlide {
  _id: string;
  tag: string;
  tagClass: string;
  text: string;
  link?: string;
  isActive: boolean;
  order: number;
}

const HeroSlideManager: React.FC = () => {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<HeroSlide>>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchSlides = async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    try {
      const token = getAccessToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }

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
    
    // Required fields check
    if (!form.tag || !form.text) {
      const missingFields = [];
      if (!form.tag) missingFields.push('Tag');
      if (!form.text) missingFields.push('Text');
      
      setError(`Please fill all required fields: ${missingFields.join(', ')}`);
      setSubmitting(false);
      return;
    }
    
    try {
      const token = getAccessToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }
      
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
        throw new Error(errorData.message || `Failed to ${editingId ? 'update' : 'create'} slide (${response.status})`);
      }
      
      setForm({});
      setEditingId(null);
      fetchSlides();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save slide');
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
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this slide?')) return;
    try {
      const token = getAccessToken();
      if (!token) {
        throw new Error('Authentication required');
      }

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
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to delete slide');
    }
  };

  const handleToggleActive = async (slide: HeroSlide) => {
    const previousIsActive = slide.isActive;
    // Optimistic update
    setSlides(prev => prev.map(s => s._id === slide._id ? { ...s, isActive: !s.isActive } : s));
    try {
      const token = getAccessToken();
      if (!token) {
        throw new Error('Authentication required');
      }
      const response = await fetch(`${API_CONFIG.BASE_URL}/hero-slides/${slide._id}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ...slide, isActive: !slide.isActive })
        }
      );
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update active status');
      }
      fetchSlides();
      setError(null);
    } catch (err: any) {
      // Revert on error
      setSlides(prev => prev.map(s => s._id === slide._id ? { ...s, isActive: previousIsActive } : s));
      setError(err.message || 'Failed to update active status');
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
    { value: 'warning', label: 'Warning' }
  ];

  return (
    <div className="live-exams-page">
      <div className="live-exams-fixed-header">
        {/* Header removed as per LiveExams design */}
      </div>
      
      <div className="live-exams-scrollable-content">
        {error && <div className="error-message">{error}</div>}
        
        <div className="form-section">
          <div className="section-title">
            <h3>{editingId ? 'Edit News Slide' : 'Add New News Slide'}</h3>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Tag Label</label>
                <input 
                  name="tag" 
                  placeholder="e.g., NEWS, UPDATE" 
                  value={form.tag || ''} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              
              <div className="form-group">
                <label>Tag Style</label>
                <select
                  name="tagClass"
                  value={form.tagClass || ''}
                  onChange={handleChange}
                >
                  {tagClassOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="form-group">
              <label>Slide Text</label>
              <textarea 
                name="text" 
                placeholder="Enter the slide text that will appear in the ticker..." 
                value={form.text || ''} 
                onChange={handleChange} 
                required 
                style={{ height: 80, resize: 'vertical', maxWidth: '600px' }} 
              />
            </div>
            
            <div className="form-group">
              <label>Link (Optional)</label>
              <input 
                name="link" 
                placeholder="/blog, /competition-results" 
                value={form.link || ''} 
                onChange={handleChange} 
              />
            </div>
            
            <div className="button-group">
              <button type="submit" className="submit-btn" disabled={submitting}>
                <FontAwesomeIcon icon={faPlus} />
                {submitting ? 'Saving...' : editingId ? 'Update Slide' : 'Add Slide'}
              </button>
              
              {editingId && (
                <button 
                  type="button" 
                  onClick={() => { setForm({}); setEditingId(null); setError(null); }} 
                  className="cancel-btn"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
        
        <div className="section-title">
          <h3>All News Slides</h3>
        </div>
        
        {initialLoading ? (
          <div className="loading-text">Loading...</div>
        ) : slides.length === 0 ? (
          <div className="no-exams-text">No slides created yet. Add your first slide above.</div>
        ) : (
          <div className="slides-table-container">
            <div className="slides-table">
              <div className="slides-table-header">
                <div className="table-cell header-cell">Tag & Color</div>
                <div className="table-cell header-cell">Text</div>
                <div className="table-cell header-cell">Actions</div>
              </div>
              {slides.map((slide, index) => {
                const colorName = tagClassOptions.find(opt => opt.value === slide.tagClass)?.label || 'Default';
                return (
                  <div key={slide._id} className="slides-table-row">
                    <div className="table-cell">
                      <span className={`slide-tag-badge ${slide.tagClass}`}>
                        {colorName}
                      </span>
                    </div>
                    <div className="table-cell text-cell">
                      <span className="slide-text-truncated" title={slide.text}>{slide.text}</span>
                    </div>
                    <div className="table-cell actions-cell">
                      <button 
                        onClick={() => handleToggleActive(slide)} 
                        className={`table-action-btn toggle-btn ${slide.isActive ? 'stop' : ''}`}
                      >
                        <FontAwesomeIcon icon={slide.isActive ? faStopCircle : faBroadcastTower} />
                        {slide.isActive ? 'Active' : 'Activate'}
                      </button>
                      <button 
                        onClick={() => handleEdit(slide)} 
                        className="table-action-btn edit-btn"
                      >
                        <FontAwesomeIcon icon={faEdit} />
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(slide._id)} 
                        className="table-action-btn delete-btn"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroSlideManager;

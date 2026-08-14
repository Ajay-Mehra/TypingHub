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

const HeroSlideManager: React.FC = () => {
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
      setShowForm(false);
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
    setShowForm(true);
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
        
        {/* Unified Single Container Card */}
        <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          
          {/* Header row of the container card */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className="section-title-icon" style={{ width: '28px', height: '28px', borderRadius: '5px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', flexShrink: 0, background: '#1e3a8a' }}>
                <FontAwesomeIcon icon={faNewspaper} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#1e3a8a' }}>News Slides ({slides.length})</h3>
                <p style={{ margin: '1px 0 0 0', fontSize: '11px', color: '#64748b' }}>Manage global sliding announcements & ads</p>
              </div>
            </div>
            
            {/* Toggle Add Slide Button */}
            {!showForm && (
              <button
                className="add-btn-primary"
                onClick={() => { setForm({}); setEditingId(null); setShowForm(true); setError(null); }}
                style={{ height: '32px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <FontAwesomeIcon icon={faPlus} /> Add News Slide
              </button>
            )}
          </div>

          {/* Section 1: Add / Edit Form (rendered conditionally right above the table list) */}
          {showForm && (
            <div style={{ marginBottom: '24px', animation: 'slideDown 0.2s ease-out' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', borderBottom: '1px dashed #cbd5e1', paddingBottom: '8px' }}>
                <div className="section-title-icon" style={{ width: '20px', height: '20px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '10px', background: '#0d9488', flexShrink: 0 }}>
                  <FontAwesomeIcon icon={editingId ? faEdit : faPlus} />
                </div>
                <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: '#0d9488' }}>
                  {editingId ? 'Edit News Slide' : 'Add New News Slide'}
                </h4>
              </div>

              <form onSubmit={handleSubmit} id="news-slide-form" className="admin-form-box" style={{ background: '#f8fafc', padding: '16px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                <div className="form-row" style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#0f172a', marginBottom: '4px', display: 'block' }}>Tag Label</label>
                    <input 
                      name="tag" 
                      placeholder="e.g., NEWS, UPDATE" 
                      value={form.tag || ''} 
                      onChange={handleChange} 
                      required 
                      style={{ width: '100%', height: '32px', padding: '0 10px', fontSize: '12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                    />
                  </div>
                  
                  <div className="form-group" style={{ flex: 1 }}>
                    <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#0f172a', marginBottom: '4px', display: 'block' }}>Tag Style</label>
                    <select
                      name="tagClass"
                      value={form.tagClass || ''}
                      onChange={handleChange}
                      style={{ width: '100%', height: '32px', padding: '0 10px', fontSize: '12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none', background: '#ffffff' }}
                    >
                      {tagClassOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#0f172a', marginBottom: '4px', display: 'block' }}>Slide Text</label>
                  <textarea 
                    name="text" 
                    placeholder="Enter the slide text that will appear in the ticker..." 
                    value={form.text || ''} 
                    onChange={handleChange} 
                    required 
                    style={{ width: '100%', minHeight: '60px', padding: '8px 10px', fontSize: '12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none', resize: 'vertical' }} 
                  />
                </div>
                
                <div className="form-row" style={{ display: 'flex', gap: '16px', alignItems: 'flex-end' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label style={{ fontSize: '11.5px', fontWeight: 600, color: '#0f172a', marginBottom: '4px', display: 'block' }}>Link (Optional)</label>
                    <input 
                      name="link" 
                      placeholder="/blog, /competition-results" 
                      value={form.link || ''} 
                      onChange={handleChange} 
                      style={{ width: '100%', height: '32px', padding: '0 10px', fontSize: '12px', border: '1px solid #cbd5e1', borderRadius: '6px', outline: 'none' }}
                    />
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="submit" className="add-btn-primary" disabled={submitting} style={{ height: '32px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <FontAwesomeIcon icon={faPlus} />
                      <span>{submitting ? 'Saving...' : editingId ? 'Update Slide' : 'Save Slide'}</span>
                    </button>
                    <button 
                      type="button" 
                      onClick={() => { setForm({}); setEditingId(null); setShowForm(false); setError(null); }} 
                      className="add-btn-primary"
                      style={{ height: '32px', background: '#ffffff', color: '#475569', borderColor: '#cbd5e1' }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
              <hr style={{ border: 'none', borderBottom: '1px dashed #cbd5e1', margin: '20px 0 10px 0' }} />
            </div>
          )}

          {/* Section 2: All Slides List Table */}
          <div>
            <div className="admin-table-wrap">
              {initialLoading ? (
                <div className="loading-text">Loading...</div>
              ) : slides.length === 0 ? (
                <div className="no-exams-text">No slides created yet. Add your first slide above.</div>
              ) : (
                <table className="admin-data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ width: '140px', padding: '10px 12px' }}>Tag & Color</th>
                      <th style={{ padding: '10px 12px' }}>Text</th>
                      <th style={{ width: '300px', textAlign: 'center', padding: '10px 12px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slides.map((slide) => {
                      const colorName = tagClassOptions.find(opt => opt.value === slide.tagClass)?.label || 'Default';
                      return (
                        <tr key={slide._id}>
                          <td style={{ padding: '10px 12px', verticalAlign: 'middle' }}>
                            <span className={`slide-tag-badge ${slide.tagClass}`}>
                              {colorName}
                            </span>
                          </td>
                          <td style={{ padding: '10px 12px', verticalAlign: 'middle' }} className="text-cell">
                            <span className="slide-text-truncated" title={slide.text}>{slide.text}</span>
                          </td>
                          <td style={{ padding: '10px 12px', textAlign: 'center', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                              <button 
                                onClick={() => handleToggleActive(slide)} 
                                className={`table-action-btn toggle-btn ${slide.isActive ? 'stop' : ''}`}
                              >
                                <FontAwesomeIcon icon={slide.isActive ? faStopCircle : faBroadcastTower} />
                                <span>{slide.isActive ? 'Active' : 'Activate'}</span>
                              </button>
                              <button 
                                onClick={() => handleEdit(slide)} 
                                className="table-action-btn edit-btn"
                              >
                                <FontAwesomeIcon icon={faEdit} />
                                <span>Edit</span>
                              </button>
                              <button 
                                onClick={() => handleDelete(slide._id)} 
                                className="table-action-btn delete-btn"
                              >
                                <FontAwesomeIcon icon={faTrash} />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default HeroSlideManager;

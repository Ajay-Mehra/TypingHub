import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faEdit, 
  faTrash, 
  faBroadcastTower, 
  faStopCircle, 
  faCopy, 
  faInfoCircle,
  faTimes
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import { API_CONFIG } from '../../../config/api';
import { getAccessToken } from '../../../utils/authToken';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import { deleteDirectlyOrRequest } from '../../utils/contentDeletion';
import './LiveExams.css';

interface LiveExam {
  _id: string;
  name: string;
  date: string;
  isLive: boolean;
  examLink?: string;
  passage: string;
  timeLimit: number;
  startTime?: string;
  endTime?: string;
}

const LiveExams: React.FC = () => {
  const { user } = useAuth();
  const superAdmin = isSuperAdminUser(user);
  const [exams, setExams] = useState<LiveExam[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  // Update form state to not include timeLimit
  const [form, setForm] = useState<Partial<LiveExam>>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchExams = async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    try {
      const token = getAccessToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }

      const url = `${API_CONFIG.BASE_URL}/live-exams/admin`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to fetch exams (${response.status})`);
      }

      const data = await response.json();
      setExams(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch exams');
    } finally {
      if (isInitial) setInitialLoading(false);
    }
  };

  useEffect(() => { fetchExams(true); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]: name === 'timeLimit' ? Number(value) : value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    // Required fields check
    if (!form.name || !form.date || !form.passage || !form.timeLimit) {
      const missingFields = [];
      if (!form.name) missingFields.push('Name');
      if (!form.date) missingFields.push('Date');
      if (!form.passage) missingFields.push('Passage');
      if (!form.timeLimit) missingFields.push('Time Limit');
      
      setError(`Please fill all required fields: ${missingFields.join(', ')}`);
      setSubmitting(false);
      return;
    }
    
    try {
      const token = getAccessToken();
      
      if (!token) {
        throw new Error('Authentication required');
      }
      
      // Only send valid fields
      const payload = {
        name: form.name,
        date: form.date,
        isLive: editingId ? (form.isLive ?? false) : false,
        examLink: form.examLink || '',
        passage: form.passage,
        timeLimit: form.timeLimit,
        startTime: form.startTime || '',
        endTime: form.endTime || ''
      };
      
      const response = await fetch(
        editingId ? `${API_CONFIG.BASE_URL}/live-exams/${editingId}` : `${API_CONFIG.BASE_URL}/live-exams`,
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
        throw new Error(errorData.message || `Failed to ${editingId ? 'update' : 'create'} exam (${response.status})`);
      }
      
      setForm({});
      setEditingId(null);
      fetchExams();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to save exam');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (exam: LiveExam) => {
    setForm({
      name: exam.name,
      date: exam.date.slice(0, 10),
      isLive: exam.isLive,
      examLink: exam.examLink || '',
      passage: exam.passage,
      timeLimit: exam.timeLimit,
      startTime: exam.startTime || '',
      endTime: exam.endTime || ''
    });
    setEditingId(exam._id);
  };

  const handleDelete = async (id: string) => {
    const exam = exams.find(e => e._id === id);
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'live_exam',
        itemId: id,
        itemName: exam?.name || 'Live exam',
        confirmMessage: 'Delete this exam?',
        executeDelete: async () => {
          const token = getAccessToken();
          if (!token) throw new Error('Authentication required');
          const response = await fetch(`${API_CONFIG.BASE_URL}/live-exams/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to delete exam');
          }
          fetchExams();
          setError(null);
        }
      });
      if (result === 'requested') {
        setError(null);
        setSuccess('Deletion request sent to Super Admin');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to delete exam');
    }
  };

  const handleToggleLive = async (exam: LiveExam) => {
    const previousIsLive = exam.isLive;
    // Optimistic update — flip UI instantly
    setExams(prev => prev.map(e => e._id === exam._id ? { ...e, isLive: !e.isLive } : e));
    try {
      const token = getAccessToken();
      if (!token) {
        throw new Error('Authentication required');
      }
      const response = await fetch(`${API_CONFIG.BASE_URL}/live-exams/${exam._id}/toggle-live`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update live status');
      }
      // Refetch from backend to confirm real state
      fetchExams();
      setError(null);
    } catch (err: any) {
      // Revert on ANY error (CORS, network, server not restarted, etc.)
      setExams(prev => prev.map(e => e._id === exam._id ? { ...e, isLive: previousIsLive } : e));
      setError(err.message || 'Failed to update live status');
    }
  };

  const copyExamLink = (id: string) => {
    const link = `${window.location.origin}/live-exam/${id}`;
    navigator.clipboard.writeText(link);
    alert('Exam link copied to clipboard!');
  };

  return (
    <div className="live-exams-page">
      <div className="live-exams-fixed-header">
        {/* Header removed as requested */}
      </div>
      
      <div className="live-exams-scrollable-content">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}
        
        <div className="form-section">
          <div className="section-title">
            <h3>{editingId ? 'Edit Live Exam' : 'Add New Exam'}</h3>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Exam Name</label>
                <input 
                  name="name" 
                  placeholder="Enter exam name" 
                  value={form.name || ''} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              
              <div className="form-group">
                <label>Official Exam Date</label>
                <input 
                  name="date" 
                  type="date" 
                  value={form.date || ''} 
                  onChange={handleChange} 
                  required 
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Time Limit (minutes)</label>
                <input 
                  name="timeLimit" 
                  type="number" 
                  min={1} 
                  placeholder="30" 
                  value={form.timeLimit || ''} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>Exam Link</label>
                <input 
                  name="examLink" 
                  placeholder="/live-exam/exam-name-or-id" 
                  value={form.examLink || ''} 
                  onChange={handleChange} 
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Start Time</label>
                <input 
                  name="startTime" 
                  type="time" 
                  value={form.startTime || ''} 
                  onChange={handleChange} 
                />
              </div>
              
              <div className="form-group">
                <label>End Time</label>
                <input 
                  name="endTime" 
                  type="time" 
                  value={form.endTime || ''} 
                  onChange={handleChange} 
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Exam Passage</label>
              <textarea 
                name="passage" 
                placeholder="Enter the typing passage for this exam..." 
                value={form.passage || ''} 
                onChange={handleChange} 
                required 
                style={{ height: 100, resize: 'vertical' }} 
              />
            </div>
            
            <div className="button-group">
              <button type="submit" className="submit-btn" disabled={submitting}>
                <FontAwesomeIcon icon={faPlus} />
                {submitting ? 'Saving...' : editingId ? 'Update Exam' : 'Add Exam'}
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
          <h3>All Live Exams</h3>
        </div>
        
        {initialLoading ? (
          <div className="loading-text">Loading...</div>
        ) : exams.length === 0 ? (
          <div className="no-exams-text">No exams created yet. Add your first exam above.</div>
        ) : (
          <div className="exams-grid">
            {exams.map((exam, index) => {
              // Staggered accent colors
              const colors = ['blue', 'green', 'orange', 'purple'];
              const colorClass = colors[index % colors.length];
              
              return (
                <div key={exam._id} className={`exam-card ${colorClass}`}>
                  <div className="exam-header">
                    <div className="exam-name">{exam.name}</div>
                    <div className={`exam-status ${exam.isLive ? 'live' : 'not-live'}`}>
                      <span className="exam-status-dot"></span>
                      {exam.isLive ? 'Live Now' : 'Not Live'}
                    </div>
                  </div>

                  <div className="exam-details">
                    <div className="exam-detail-item">
                      <span className="exam-detail-label">Official Exam Date</span>
                      <span className="exam-detail-value">{new Date(exam.date).toLocaleDateString()}</span>
                    </div>

                    {(exam.startTime && exam.endTime) && (
                      <div className="exam-detail-item">
                        <span className="exam-detail-label">Live Timing</span>
                        <span className="exam-detail-value">{formatTime(exam.startTime)} - {formatTime(exam.endTime)}</span>
                      </div>
                    )}

                    <div className="exam-detail-item">
                      <span className="exam-detail-label">Time Limit</span>
                      <span className="exam-detail-value">{exam.timeLimit} min</span>
                    </div>
                  </div>

                  <div className="exam-actions">
                    <button 
                      onClick={() => handleToggleLive(exam)} 
                      className={`action-btn live-toggle-btn ${exam.isLive ? 'stop' : ''}`}
                    >
                      <FontAwesomeIcon icon={exam.isLive ? faStopCircle : faBroadcastTower} />
                      {exam.isLive ? 'Live' : 'Start'}
                    </button>
                    
                    <button 
                      onClick={() => handleEdit(exam)} 
                      className="action-btn edit-btn"
                    >
                      <FontAwesomeIcon icon={faEdit} />
                      Edit
                    </button>
                    
                    <button 
                      onClick={() => handleDelete(exam._id)} 
                      className="action-btn delete-btn"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveExams;

// Helper to format 'HH:mm' to 'h:mm AM/PM'
function formatTime(time: string) {
  if (!time) return '';
  const [h, m] = time.split(':');
  const hour = parseInt(h, 10);
  const minute = parseInt(m, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`;
} 

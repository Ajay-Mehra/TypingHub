import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft, 
  faPlus, 
  faEdit, 
  faTrash, 
  faTag, 
  faToggleOn, 
  faToggleOff, 
  faCalendarAlt, 
  faTicketAlt,
  faGraduationCap,
  faCheckCircle,
  faSlidersH,
  faSearch,
  faList,
  faSave,
  faKeyboard,
  faShieldAlt,
  faGavel,
  faTrain,
  faFileAlt,
  faBookOpen,
  faUniversity,
  faUserTie,
  faBriefcase,
  faHospital,
  faRocket,
  faBox,
  faStar,
  faGlobe,
  faDesktop,
  faDatabase,
  faCode,
  faPercent,
  faTasks,
  faCalculator,
  faLightbulb,
  faLock,
  faBell,
  faHeart,
  faFlag
} from '@fortawesome/free-solid-svg-icons';
import { courseService, Course, Coupon } from '../../../services/courseService';
import './DepartmentPages.css';
import './CourseCouponDepartment.css';

const iconMap: Record<string, any> = {
  faKeyboard,
  faShieldAlt,
  faGavel,
  faTrain,
  faFileAlt,
  faGraduationCap,
  faBookOpen,
  faUniversity,
  faUserTie,
  faBriefcase,
  faHospital,
  faRocket,
  faBox,
  faStar,
  faGlobe,
  faDesktop,
  faDatabase,
  faCode,
  faPercent,
  faTasks,
  faCalculator,
  faLightbulb,
  faLock,
  faBell,
  faHeart,
  faFlag
};

const CourseCouponDepartment: React.FC = () => {
  const navigate = useNavigate();
  const [activePanel, setActivePanel] = useState<'cards' | 'courses' | 'coupons'>('cards');
  
  // Courses states
  const [courses, setCourses] = useState<Course[]>([]);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState<Partial<Course>>({
    courseId: '',
    title: '',
    description: '',
    originalPrice: 249,
    discountedPrice: 79,
    validityMonths: 6,
    category: 'SSC',
    color: '#1e3a8a',
    features: [],
    featured: false,
    isActive: true,
    icon: 'faKeyboard'
  });
  const [featureInput, setFeatureInput] = useState('');

  // Coupons states
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [couponForm, setCouponForm] = useState<Partial<Coupon>>({
    code: '',
    discountType: 'percentage',
    discountValue: 10,
    validFrom: new Date().toISOString().split('T')[0],
    validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    isActive: true,
    appliesTo: ['all'],
    maxUses: 1000
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Search & Selection states for Courses
  const [courseSearchText, setCourseSearchText] = useState('');
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [courseFilterCategory, setCourseFilterCategory] = useState('');

  // Search & Selection states for Coupons
  const [couponSearchText, setCouponSearchText] = useState('');
  const [selectedCouponIds, setSelectedCouponIds] = useState<string[]>([]);

  // Fetch all initial data
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const coursesData = await courseService.getAdminCourses();
      setCourses(coursesData);
      
      const couponsData = await courseService.getAllCoupons();
      setCoupons(couponsData);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to load courses or coupons data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const triggerAlert = (type: 'success' | 'error', msg: string) => {
    if (type === 'success') {
      setSuccess(msg);
      setTimeout(() => setSuccess(null), 3000);
    } else {
      setError(msg);
      setTimeout(() => setError(null), 4000);
    }
  };

  // --- COURSE HANDLERS ---
  const handleCourseFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setCourseForm(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setCourseForm(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setCourseForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAddFeature = () => {
    if (!featureInput.trim()) return;
    setCourseForm(prev => ({
      ...prev,
      features: [...(prev.features || []), featureInput.trim()]
    }));
    setFeatureInput('');
  };

  const handleRemoveFeature = (index: number) => {
    setCourseForm(prev => ({
      ...prev,
      features: (prev.features || []).filter((_, idx) => idx !== index)
    }));
  };

  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.courseId || !courseForm.title || !courseForm.description) {
      triggerAlert('error', 'Please fill in all required course fields');
      return;
    }
    
    try {
      setLoading(true);
      if (editingCourse) {
        const updated = await courseService.updateCourse(editingCourse._id, courseForm);
        setCourses(courses.map(c => c._id === editingCourse._id ? updated : c));
        triggerAlert('success', 'Course updated successfully!');
      } else {
        const created = await courseService.createCourse(courseForm);
        setCourses([created, ...courses]);
        triggerAlert('success', 'Course created successfully!');
      }
      setShowCourseForm(false);
      setEditingCourse(null);
      resetCourseForm();
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || 'Failed to save course');
    } finally {
      setLoading(false);
    }
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseForm({ ...course });
    setShowCourseForm(true);
  };

  const handleDeleteCourse = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      setLoading(true);
      await courseService.deleteCourse(id);
      setCourses(courses.filter(c => c._id !== id));
      triggerAlert('success', 'Course deleted successfully');
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || 'Failed to delete course');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCourseActive = async (course: Course) => {
    try {
      const updated = await courseService.updateCourse(course._id, { isActive: !course.isActive });
      setCourses(courses.map(c => c._id === course._id ? updated : c));
      triggerAlert('success', `Course status updated to ${updated.isActive ? 'Active' : 'Inactive'}`);
    } catch (err: any) {
      triggerAlert('error', 'Failed to toggle course active status');
    }
  };

  const resetCourseForm = () => {
    setCourseForm({
      courseId: '',
      title: '',
      description: '',
      originalPrice: 249,
      discountedPrice: 79,
      validityMonths: 6,
      category: 'SSC',
      color: '#1e3a8a',
      features: [],
      featured: false,
      isActive: true,
      icon: 'faKeyboard'
    });
    setFeatureInput('');
  };

  // --- COUPON HANDLERS ---
  const handleCouponFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setCouponForm(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setCouponForm(prev => ({ ...prev, [name]: Number(value) }));
    } else if (name === 'appliesTo') {
      setCouponForm(prev => ({ ...prev, appliesTo: value.split(',').map(s => s.trim()) }));
    } else {
      setCouponForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponForm.code || !couponForm.discountValue || !couponForm.validFrom || !couponForm.validTo) {
      triggerAlert('error', 'Please fill in all required coupon fields');
      return;
    }

    try {
      setLoading(true);
      const created = await courseService.createCoupon(couponForm);
      setCoupons([created, ...coupons]);
      triggerAlert('success', 'Promo Coupon generated successfully!');
      setShowCouponForm(false);
      resetCouponForm();
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || 'Failed to create coupon');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke this coupon code?')) return;
    try {
      setLoading(true);
      await courseService.deleteCoupon(id);
      setCoupons(coupons.filter(c => c._id !== id));
      triggerAlert('success', 'Coupon deleted successfully');
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || 'Failed to delete coupon');
    } finally {
      setLoading(false);
    }
  };

  const resetCouponForm = () => {
    setCouponForm({
      code: '',
      discountType: 'percentage',
      discountValue: 10,
      validFrom: new Date().toISOString().split('T')[0],
      validTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      isActive: true,
      appliesTo: ['all'],
      maxUses: 1000
    });
  };

  const handleBack = () => {
    if (activePanel !== 'cards') {
      setActivePanel('cards');
    } else {
      navigate('/admin/dashboard');
    }
  };

  // --- COURSE SELECTION & FILTERING ---
  const filteredCourses = courses.filter(c => {
    const matchesSearch = !courseSearchText || 
      c.title.toLowerCase().includes(courseSearchText.toLowerCase()) ||
      c.courseId.toLowerCase().includes(courseSearchText.toLowerCase()) ||
      c.category.toLowerCase().includes(courseSearchText.toLowerCase());
    const matchesCategory = !courseFilterCategory || c.category === courseFilterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleToggleSelectCourse = (id: string) => {
    setSelectedCourseIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllCourses = () => {
    if (selectedCourseIds.length === filteredCourses.length) {
      setSelectedCourseIds([]);
    } else {
      setSelectedCourseIds(filteredCourses.map(c => c._id));
    }
  };

  const handleBulkDeleteCourses = async () => {
    if (selectedCourseIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedCourseIds.length} selected course(s)?`)) return;
    try {
      setLoading(true);
      for (const id of selectedCourseIds) {
        await courseService.deleteCourse(id);
      }
      setCourses(prev => prev.filter(c => !selectedCourseIds.includes(c._id)));
      triggerAlert('success', `${selectedCourseIds.length} course(s) deleted successfully`);
      setSelectedCourseIds([]);
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || 'Failed to delete courses');
    } finally {
      setLoading(false);
    }
  };

  // --- COUPON SELECTION & FILTERING ---
  const filteredCoupons = coupons.filter(c => {
    const matchesSearch = !couponSearchText ||
      c.code.toLowerCase().includes(couponSearchText.toLowerCase()) ||
      (c.appliesTo || []).join(', ').toLowerCase().includes(couponSearchText.toLowerCase());
    return matchesSearch;
  });

  const handleToggleSelectCoupon = (id: string) => {
    setSelectedCouponIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllCoupons = () => {
    if (selectedCouponIds.length === filteredCoupons.length) {
      setSelectedCouponIds([]);
    } else {
      setSelectedCouponIds(filteredCoupons.map(c => c._id));
    }
  };

  const handleBulkDeleteCoupons = async () => {
    if (selectedCouponIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedCouponIds.length} selected coupon(s)?`)) return;
    try {
      setLoading(true);
      for (const id of selectedCouponIds) {
        await courseService.deleteCoupon(id);
      }
      setCoupons(prev => prev.filter(c => !selectedCouponIds.includes(c._id)));
      triggerAlert('success', `${selectedCouponIds.length} coupon(s) deleted successfully`);
      setSelectedCouponIds([]);
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || 'Failed to delete coupons');
    } finally {
      setLoading(false);
    }
  };

  // When a sub-panel is active (courses or coupons), render with active-section header
  if (activePanel !== 'cards') {
    return (
      <div className="department-page">
        <div className="department-page-header">
          <button onClick={handleBack} className="back-button">
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back</span>
          </button>
          <h2 className="section-title">
            {activePanel === 'courses' && 'Manage Courses'}
            {activePanel === 'coupons' && 'Manage Coupons'}
          </h2>
        </div>
        <div className="section-content">
          {success && <div className="admin-alert alert-success">{success}</div>}
          {error && <div className="admin-alert alert-error">{error}</div>}
          {loading && <div className="loading-spinner-wrap"><div className="spinner"></div></div>}

          {/* --- Sub-Manager 1: Courses Settings --- */}
          {activePanel === 'courses' && (
          <div className="sub-management-layout">
            {showCourseForm ? (
              <>
                {/* 1. FIXED HEADER CARD — Matching ProductManager */}
                <div className="section-header-actions" style={{ flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 200px' }}>
                    <div className="section-title-icon" style={{ width: '28px', height: '28px', borderRadius: '5px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', flexShrink: 0, background: '#1e3a8a' }}>
                      <FontAwesomeIcon icon={editingCourse ? faEdit : faPlus} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '15px' }}>{editingCourse ? 'Edit Course Details' : 'Add New Course'}</h3>
                      <p style={{ margin: '1px 0 0 0', fontSize: '11px', color: '#64748b' }}>Configure all fields for store listing and course parameters</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="submit"
                      form="course-form-page"
                      className="add-btn-primary"
                    >
                      <FontAwesomeIcon icon={faSave} />
                      {editingCourse ? 'Update Course' : 'Save Course'}
                    </button>
                    <button
                      type="button"
                      className="add-btn-primary"
                      style={{ background: '#ffffff', color: '#475569', borderColor: '#cbd5e1' }}
                      onClick={() => setShowCourseForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                {/* 2. SCROLLABLE FORM CONTENT CARD — Matching ProductManager */}
                <div className="sub-management-content">
                  <form className="admin-form-box" onSubmit={handleCourseSubmit} id="course-form-page">
                    <div className="form-grid-2">
                      <div className="form-group">
                        <label>Course ID (kebab-case slug)*</label>
                        <input type="text" name="courseId" value={courseForm.courseId} onChange={handleCourseFormChange} required placeholder="e.g. ssc-cgl-mocks" disabled={!!editingCourse} />
                      </div>
                      <div className="form-group">
                        <label>Course Title*</label>
                        <input type="text" name="title" value={courseForm.title} onChange={handleCourseFormChange} required placeholder="e.g. SSC-CGL Mocks" />
                      </div>
                      <div className="form-group">
                        <label>M.R.P. Original Price (₹)*</label>
                        <input type="number" name="originalPrice" value={courseForm.originalPrice} onChange={handleCourseFormChange} required />
                      </div>
                      <div className="form-group">
                        <label>Discounted Sale Price (₹)*</label>
                        <input type="number" name="discountedPrice" value={courseForm.discountedPrice} onChange={handleCourseFormChange} required />
                      </div>
                      <div className="form-group">
                        <label>Validity Duration (Months)*</label>
                        <input type="number" name="validityMonths" value={courseForm.validityMonths} onChange={handleCourseFormChange} required />
                      </div>
                      <div className="form-group">
                        <label>Category Group*</label>
                        <select name="category" value={courseForm.category} onChange={handleCourseFormChange}>
                          <option value="Complete">Complete Course</option>
                          <option value="SSC">SSC Exams</option>
                          <option value="Railway">Railway Exams</option>
                          <option value="Court">Court Exams</option>
                          <option value="Police">Police Exams</option>
                          <option value="Banking">Banking Exams</option>
                          <option value="Govt">Govt Exams</option>
                        </select>
                      </div>
                      <div className="form-group" style={{ gridColumn: 'span 2' }}>
                        <label>Course Card Icon*</label>
                        <select name="icon" value={courseForm.icon || 'faKeyboard'} onChange={handleCourseFormChange}>
                          <option value="faKeyboard">Keyboard (Default)</option>
                          <option value="faShieldAlt">Shield (Police)</option>
                          <option value="faGavel">Gavel (Court)</option>
                          <option value="faTrain">Train (Railways)</option>
                          <option value="faFileAlt">Document (SSC/Mock)</option>
                          <option value="faGraduationCap">Graduation Cap</option>
                          <option value="faBookOpen">Open Book</option>
                          <option value="faUniversity">University (Banking)</option>
                          <option value="faUserTie">Tie (Assistant)</option>
                          <option value="faBriefcase">Briefcase (Superintendent)</option>
                          <option value="faHospital">Hospital (Medical)</option>
                          <option value="faRocket">Rocket (Speed)</option>
                          <option value="faBox">Product Box</option>
                          <option value="faStar">Star Rating</option>
                          <option value="faGlobe">Globe (General)</option>
                          <option value="faDesktop">Desktop Monitor</option>
                          <option value="faDatabase">Database / Storage</option>
                          <option value="faCode">Code Tag</option>
                          <option value="faPercent">Discount Percent</option>
                          <option value="faTasks">Exam Tasks</option>
                          <option value="faCalculator">Calculator</option>
                          <option value="faLightbulb">Lightbulb Tips</option>
                          <option value="faLock">Lock / Security</option>
                          <option value="faBell">Bell Notification</option>
                          <option value="faHeart">Heart Like</option>
                          <option value="faFlag">Flag / Exam Target</option>
                        </select>
                      </div>
                      <div className="form-group full-width" style={{ gridColumn: 'span 2' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '4px' }}>
                          
                          {/* Accent Color Selection */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#475569' }}>Accent Color:</span>
                            <input 
                              type="color" 
                              name="color" 
                              value={courseForm.color && courseForm.color.startsWith('#') && courseForm.color.length === 7 ? courseForm.color : '#1e3a8a'} 
                              onChange={handleCourseFormChange} 
                              style={{ width: '32px', height: '32px', padding: '0', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', background: 'transparent' }}
                              title="Choose custom color"
                            />
                            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                              {[
                                { hex: '#1e3a8a', label: 'Navy' },
                                { hex: '#16a34a', label: 'Green' },
                                { hex: '#0d9488', label: 'Teal' },
                                { hex: '#ea580c', label: 'Orange' },
                                { hex: '#7c3aed', label: 'Purple' },
                                { hex: '#dc2626', label: 'Red' }
                              ].map(c => (
                                <button
                                  key={c.hex}
                                  type="button"
                                  onClick={() => setCourseForm(prev => ({ ...prev, color: c.hex }))}
                                  style={{
                                    width: '18px',
                                    height: '18px',
                                    borderRadius: '50%',
                                    background: c.hex,
                                    border: courseForm.color === c.hex ? '2px solid #0f172a' : '1px solid #cbd5e1',
                                    cursor: 'pointer',
                                    padding: 0,
                                    boxShadow: courseForm.color === c.hex ? '0 0 0 2px rgba(30,58,138,0.2)' : 'none',
                                    transition: 'all 0.1s ease'
                                  }}
                                  title={c.label}
                                />
                              ))}
                            </div>
                          </div>

                          {/* Divider line */}
                          <div style={{ width: '1px', height: '24px', background: '#cbd5e1' }}></div>

                          {/* Featured Checkbox */}
                          <label className="checkbox-label" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
                            <input type="checkbox" name="featured" checked={courseForm.featured} onChange={handleCourseFormChange} style={{ width: '15px', height: '15px', cursor: 'pointer' }} />
                            Featured Placement
                          </label>

                          {/* Divider line */}
                          <div style={{ width: '1px', height: '24px', background: '#cbd5e1' }}></div>

                          {/* Active Checkbox */}
                          <label className="checkbox-label" style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: '#475569', cursor: 'pointer', userSelect: 'none' }}>
                            <input type="checkbox" name="isActive" checked={courseForm.isActive} onChange={handleCourseFormChange} style={{ width: '15px', height: '15px', cursor: 'pointer' }} />
                            Active Status
                          </label>

                        </div>
                      </div>
                    </div>
                    <div className="form-group full-width" style={{ marginTop: '10px' }}>
                      <label>Description*</label>
                      <textarea name="description" value={courseForm.description} onChange={handleCourseFormChange} required rows={2} placeholder="Master SSC typing syllabus..." />
                    </div>
                    <div className="form-group full-width features-builder" style={{ marginTop: '10px' }}>
                      <label>Features Bullet List (Matrix Comparison)</label>
                      <div className="feature-input-row">
                        <input type="text" value={featureInput} onChange={(e) => setFeatureInput(e.target.value)} placeholder="e.g. 50+ Mock tests included" />
                        <button type="button" onClick={handleAddFeature} className="add-feat-btn">Add Feature</button>
                      </div>
                      <ul className="features-list-preview">
                        {(courseForm.features || []).map((feat, index) => (
                          <li key={index}><span>{feat}</span><button type="button" onClick={() => handleRemoveFeature(index)} className="del-feat-btn">×</button></li>
                        ))}
                      </ul>
                    </div>
                  </form>
                </div>
              </>
            ) : (
              <>
                {/* 1. FIXED HEADER CARD — Matching ProductManager */}
                <div className="section-header-actions" style={{ flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 200px' }}>
                    <div className="section-title-icon" style={{ width: '28px', height: '28px', borderRadius: '5px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', flexShrink: 0, background: '#1e3a8a' }}>
                      <FontAwesomeIcon icon={faList} />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '15px' }}>Courses ({filteredCourses.length})</h3>
                      <p style={{ margin: '1px 0 0 0', fontSize: '11px', color: '#64748b' }}>Manage all course listings & pricing</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', flexWrap: 'wrap' }}>
                    {/* Search Bar */}
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>Search Courses</label>
                      <div style={{ position: 'relative' }}>
                        <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '11px' }} />
                        <input
                          type="text"
                          value={courseSearchText}
                          onChange={(e) => setCourseSearchText(e.target.value)}
                          placeholder="Search by title, slug, category..."
                          style={{ height: '32px', padding: '0 10px 0 28px', fontSize: '12px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#ffffff', color: '#0f172a', width: '200px', fontFamily: "'Roboto Serif', serif" }}
                        />
                      </div>
                    </div>

                    {/* Category Filter */}
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>Filter Category</label>
                      <select
                        value={courseFilterCategory}
                        onChange={(e) => setCourseFilterCategory(e.target.value)}
                        style={{ height: '32px', padding: '0 8px', fontSize: '12px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#ffffff', color: '#0f172a', cursor: 'pointer', fontFamily: "'Roboto Serif', serif" }}
                      >
                        <option value="">All Categories</option>
                        <option value="Complete">Complete</option>
                        <option value="SSC">SSC</option>
                        <option value="Railway">Railway</option>
                        <option value="Court">Court</option>
                        <option value="Police">Police</option>
                        <option value="Banking">Banking</option>
                      </select>
                    </div>

                    {/* Add Course Button */}
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>Action</label>
                      <button className="add-btn-primary" onClick={() => { resetCourseForm(); setEditingCourse(null); setShowCourseForm(true); }}>
                        <FontAwesomeIcon icon={faPlus} /> Add Course
                      </button>
                    </div>

                    {/* Delete Selected Button */}
                    <div>
                      <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>Action</label>
                      <button
                        onClick={handleBulkDeleteCourses}
                        disabled={selectedCourseIds.length === 0}
                        className={selectedCourseIds.length > 0 ? 'delete-btn-header active' : 'delete-btn-header'}
                      >
                        <FontAwesomeIcon icon={faTrash} /> Delete Selected {selectedCourseIds.length > 0 ? `(${selectedCourseIds.length})` : ''}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. SCROLLABLE CONTENT CARD — Table with Checkboxes */}
                <div className="sub-management-content">
                  <div className="admin-table-wrap">
                    <table className="admin-data-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                          <th style={{ textAlign: 'left', padding: '12px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
                              <button
                                type="button"
                                onClick={handleSelectAllCourses}
                                style={{ cursor: 'pointer', fontSize: '11px', fontWeight: 500, color: '#1e3a8a', background: '#eff6ff', padding: '3px 8px', borderRadius: '4px', border: '1px solid #bfdbfe', fontFamily: "'Roboto Serif', serif" }}
                              >
                                {selectedCourseIds.length === filteredCourses.length && filteredCourses.length > 0 ? 'Deselect All' : 'Select All'}
                              </button>
                              <span style={{ fontWeight: 600, fontSize: '13px', color: '#0f172a' }}>Course Title & Details</span>
                            </div>
                          </th>
                          <th style={{ width: '95px', textAlign: 'center', padding: '12px 16px' }}>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredCourses.map((course) => {
                          const isChecked = selectedCourseIds.includes(course._id);
                          return (
                            <tr key={course._id} style={{ background: isChecked ? '#eff6ff' : undefined }}>
                              <td style={{ textAlign: 'left', padding: '10px 16px', overflow: 'hidden' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '22px', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={() => handleToggleSelectCourse(course._id)}
                                    style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#2563eb', flexShrink: 0 }}
                                  />
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                                    <span style={{ fontWeight: 600, fontSize: '13.5px', color: '#0f172a', flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                      <FontAwesomeIcon icon={iconMap[course.icon || 'faKeyboard'] || faKeyboard} style={{ color: course.color || '#1e3a8a', width: '14px' }} />
                                      {course.title}
                                    </span>
                                    <span
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleCourseActive(course);
                                      }}
                                      style={{
                                        cursor: 'pointer',
                                        fontSize: '11px',
                                        padding: '2px 7px',
                                        borderRadius: '4px',
                                        background: course.isActive ? '#f0fdf4' : '#fef2f2',
                                        color: course.isActive ? '#166534' : '#dc2626',
                                        border: course.isActive ? '1px solid #bbf7d0' : '1px solid #fecaca',
                                        fontWeight: 600,
                                        flexShrink: 0,
                                        userSelect: 'none'
                                      }}
                                      title="Click to toggle Active / Inactive status"
                                    >
                                      {course.isActive ? '✅ Active' : '❌ Inactive'}
                                    </span>
                                    {course.featured && (
                                      <span style={{ fontSize: '11px', padding: '2px 7px', borderRadius: '4px', background: '#fffbeb', color: '#b45309', border: '1px solid #fef3c7', fontWeight: 600, flexShrink: 0 }}>
                                        ⭐ Featured
                                      </span>
                                    )}
                                    <span style={{ color: '#94a3b8', fontSize: '13px', flexShrink: 0 }}>—</span>
                                    <span style={{ color: '#059669', fontWeight: 600, fontSize: '13px', flexShrink: 0 }}>
                                      ₹{course.discountedPrice}
                                    </span>
                                    <span style={{ color: '#94a3b8', fontSize: '12px', textDecoration: 'line-through', flexShrink: 0 }}>
                                      ₹{course.originalPrice}
                                    </span>
                                    <span style={{ color: '#94a3b8', fontSize: '13px', flexShrink: 0 }}>—</span>
                                    <span style={{ color: '#2563eb', fontWeight: 600, fontSize: '12px', flexShrink: 0 }}>
                                      Validity: {course.validityMonths} M
                                    </span>
                                    <span style={{ color: '#94a3b8', fontSize: '13px', flexShrink: 0 }}>—</span>
                                    <span style={{ color: '#64748b', fontSize: '12.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, minWidth: 0 }}>
                                      {course.description}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="pm-actions-cell" style={{ textAlign: 'center', padding: '10px 16px', width: '95px' }}>
                                <button
                                  className="edit-btn"
                                  onClick={() => handleEditCourse(course)}
                                  title="Edit Course"
                                >
                                  <FontAwesomeIcon icon={faEdit} /> Edit
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* --- Sub-Manager 2: Coupons Settings --- */}
        {activePanel === 'coupons' && (
          <div className="sub-management-layout">
            {/* FIXED HEADER — ViewPassages Style */}
            <div className="section-header-actions" style={{ flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 200px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '5px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', flexShrink: 0, background: '#ea580c' }}>
                  <FontAwesomeIcon icon={faTag} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '15px' }}>Coupons ({filteredCoupons.length})</h3>
                  <p style={{ margin: '1px 0 0 0', fontSize: '11px', color: '#64748b' }}>Manage promotional discount codes</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', flexWrap: 'wrap' }}>
                {/* Search Bar */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 400, color: '#64748b', marginBottom: '2px', display: 'block' }}>Search Coupons</label>
                  <div style={{ position: 'relative' }}>
                    <FontAwesomeIcon icon={faSearch} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '11px' }} />
                    <input
                      type="text"
                      value={couponSearchText}
                      onChange={(e) => setCouponSearchText(e.target.value)}
                      placeholder="Search by code or course..."
                      style={{ height: '32px', padding: '0 10px 0 28px', fontSize: '12px', border: '1px solid #cbd5e1', borderRadius: '6px', background: '#ffffff', color: '#0f172a', width: '200px', fontFamily: "'Roboto Serif', serif" }}
                    />
                  </div>
                </div>

                {/* Add Coupon Button */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>Action</label>
                  <button className="add-btn-primary" onClick={() => { resetCouponForm(); setShowCouponForm(true); }}>
                    <FontAwesomeIcon icon={faPlus} /> Create Coupon
                  </button>
                </div>

                {/* Delete Selected Button */}
                <div>
                  <label style={{ fontSize: '11px', fontWeight: 400, color: 'transparent', marginBottom: '2px', display: 'block', userSelect: 'none' }}>Action</label>
                  <button
                    onClick={handleBulkDeleteCoupons}
                    disabled={selectedCouponIds.length === 0}
                    className={selectedCouponIds.length > 0 ? 'delete-btn-header active' : 'delete-btn-header'}
                  >
                    <FontAwesomeIcon icon={faTrash} /> Delete Selected {selectedCouponIds.length > 0 ? `(${selectedCouponIds.length})` : ''}
                  </button>
                </div>
              </div>
            </div>

            {/* SCROLLABLE CONTENT */}
            <div className="sub-management-content">
              {showCouponForm && (
                <form className="admin-form-box" onSubmit={handleCouponSubmit}>
                  <h4>Create Promo Coupon</h4>
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label>Coupon Code (UPPERCASE)*</label>
                      <input type="text" name="code" value={couponForm.code} onChange={handleCouponFormChange} required placeholder="e.g. WELCOME50" />
                    </div>
                    <div className="form-group">
                      <label>Discount Type*</label>
                      <select name="discountType" value={couponForm.discountType} onChange={handleCouponFormChange}>
                        <option value="percentage">Percentage OFF (%)</option>
                        <option value="flat">Flat Price OFF (₹)</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Discount Value*</label>
                      <input type="number" name="discountValue" value={couponForm.discountValue} onChange={handleCouponFormChange} required />
                    </div>
                    <div className="form-group">
                      <label>Max Total Uses Limit</label>
                      <input type="number" name="maxUses" value={couponForm.maxUses} onChange={handleCouponFormChange} />
                    </div>
                    <div className="form-group">
                      <label>Valid From (Date)*</label>
                      <input type="date" name="validFrom" value={couponForm.validFrom} onChange={handleCouponFormChange} required />
                    </div>
                    <div className="form-group">
                      <label>Valid To (Expiry Date)*</label>
                      <input type="date" name="validTo" value={couponForm.validTo} onChange={handleCouponFormChange} required />
                    </div>
                    <div className="form-group">
                      <label>Applies To Course ID*</label>
                      <input type="text" name="appliesTo" value={couponForm.appliesTo?.join(', ')} onChange={handleCouponFormChange} required placeholder="all, complete-typing-course, ssc-cgl" />
                    </div>
                    <div className="form-group">
                      <label className="checkbox-label" style={{ marginTop: '30px' }}>
                        <input type="checkbox" name="isActive" checked={couponForm.isActive} onChange={handleCouponFormChange} /> Active Coupon
                      </label>
                    </div>
                  </div>
                  <div className="form-actions-row">
                    <button type="submit" className="save-btn">Generate Coupon</button>
                    <button type="button" className="cancel-btn" onClick={() => setShowCouponForm(false)}>Cancel</button>
                  </div>
                </form>
              )}

              {/* COUPONS TABLE WITH CHECKBOXES */}
              <div className="admin-table-wrap">
                <table className="admin-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={handleSelectAllCoupons}
                          style={{ cursor: 'pointer', fontSize: '11px', fontWeight: 500, color: '#1e3a8a', background: '#eff6ff', padding: '3px 8px', borderRadius: '4px', border: '1px solid #bfdbfe', fontFamily: "'Roboto Serif', serif" }}
                        >
                          {selectedCouponIds.length === filteredCoupons.length && filteredCoupons.length > 0 ? 'Deselect' : 'Select All'}
                        </button>
                      </th>
                      <th>Promo Code</th>
                      <th>Type</th>
                      <th>Value</th>
                      <th>Applies To</th>
                      <th>Duration Range</th>
                      <th>Uses Count</th>
                      <th>Active</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCoupons.map((coupon) => (
                      <tr key={coupon._id} style={{ background: selectedCouponIds.includes(coupon._id) ? '#eff6ff' : undefined }}>
                        <td style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={selectedCouponIds.includes(coupon._id)}
                            onChange={() => handleToggleSelectCoupon(coupon._id)}
                            style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#2563eb' }}
                          />
                        </td>
                        <td><span className="promo-code-display"><FontAwesomeIcon icon={faTicketAlt} /> {coupon.code}</span></td>
                        <td>{coupon.discountType === 'percentage' ? 'Percentage %' : 'Flat ₹'}</td>
                        <td><strong>{coupon.discountValue}{coupon.discountType === 'percentage' ? '%' : ' Rs'}</strong></td>
                        <td><code>{coupon.appliesTo?.join(', ')}</code></td>
                        <td>
                          <span className="date-tag">
                            <FontAwesomeIcon icon={faCalendarAlt} /> {new Date(coupon.validFrom).toLocaleDateString()} to {new Date(coupon.validTo).toLocaleDateString()}
                          </span>
                        </td>
                        <td>{coupon.usedCount} / {coupon.maxUses}</td>
                        <td>
                          <span className={`status-pill ${coupon.isActive ? 'active' : 'inactive'}`}>
                            {coupon.isActive ? 'Active' : 'Expired/Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button type="button" className="delete-icon-btn" onClick={() => handleDeleteCoupon(coupon._id)}>
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    );
  }

  // Default cards view — matches PassageManagement layout exactly
  return (
    <div className="department-page">
      <div className="department-page-header">
        <div className="header-info">
          <h1 className="department-page-title">Course & Coupon Manager</h1>
          <p className="department-page-subtitle">Manage typing courses, validity, prices, and coupons discount codes</p>
        </div>
        <button onClick={handleBack} className="back-button">
          <FontAwesomeIcon icon={faArrowLeft} />
          <span>Back</span>
        </button>
      </div>

      {success && <div className="admin-alert alert-success">{success}</div>}
      {error && <div className="admin-alert alert-error">{error}</div>}
      {loading && <div className="loading-spinner-wrap"><div className="spinner"></div></div>}

      <div className="sections-grid">
        <div className="section-card blue" onClick={() => setActivePanel('courses')}>
          <div className="section-icon-circle blue-icon">
            <FontAwesomeIcon icon={faGraduationCap} className="section-icon" />
          </div>
          <h3 className="section-card-title">Manage Courses ({courses.length})</h3>
          <p className="section-card-description">Add/edit courses, configure original M.R.P. & sale prices, update validation months, and customize comparison checkmarks table.</p>
        </div>

        <div className="section-card orange" onClick={() => setActivePanel('coupons')}>
          <div className="section-icon-circle orange-icon">
            <FontAwesomeIcon icon={faTag} className="section-icon" />
          </div>
          <h3 className="section-card-title">Manage Coupons ({coupons.length})</h3>
          <p className="section-card-description">Create promotional offers (percentage / flat), set duration calendar limits, and allocate coupon usage constraints.</p>
        </div>
      </div>
    </div>
  );
};

export default CourseCouponDepartment;

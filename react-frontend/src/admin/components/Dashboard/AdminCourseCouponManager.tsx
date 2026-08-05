import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faEdit, 
  faTrash, 
  faTag, 
  faToggleOn, 
  faToggleOff, 
  faInfoCircle,
  faKeyboard,
  faCalendarAlt,
  faDollarSign,
  faTicketAlt
} from '@fortawesome/free-solid-svg-icons';
import { courseService, Course, Coupon } from '../../../services/courseService';
import './AdminCourseCouponManager.css';

const AdminCourseCouponManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'courses' | 'coupons'>('courses');
  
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
    color: '#2e7d32',
    features: [],
    featured: false,
    isActive: true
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
      color: '#2e7d32',
      features: [],
      featured: false,
      isActive: true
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
      // Split applies to by comma if multiple course IDs are listed, otherwise 'all'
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

  return (
    <div className="admin-course-coupon-container">
      {/* Messages */}
      {success && <div className="admin-alert alert-success">{success}</div>}
      {error && <div className="admin-alert alert-error">{error}</div>}

      {/* Tabs */}
      <div className="admin-tabs-row">
        <button 
          className={`admin-tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          <FontAwesomeIcon icon={faKeyboard} /> Manage Courses ({courses.length})
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'coupons' ? 'active' : ''}`}
          onClick={() => setActiveTab('coupons')}
        >
          <FontAwesomeIcon icon={faTag} /> Promo Coupons ({coupons.length})
        </button>
      </div>

      {loading && <div className="loading-spinner-wrap"><div className="spinner"></div></div>}

      {/* --- Tab 1: Course Manager --- */}
      {activeTab === 'courses' && (
        <div className="tab-content">
          <div className="section-header-actions">
            <h3>Active Courses Setup</h3>
            <button className="add-btn-primary" onClick={() => { resetCourseForm(); setEditingCourse(null); setShowCourseForm(true); }}>
              <FontAwesomeIcon icon={faPlus} /> Add New Course
            </button>
          </div>

          {showCourseForm && (
            <form className="admin-form-box" onSubmit={handleCourseSubmit}>
              <h4>{editingCourse ? 'Edit Course Settings' : 'Create New Course'}</h4>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Course ID (kebab-case unique slug)*</label>
                  <input 
                    type="text" 
                    name="courseId" 
                    value={courseForm.courseId} 
                    onChange={handleCourseFormChange}
                    required 
                    placeholder="e.g. ssc-cgl-mocks"
                    disabled={!!editingCourse}
                  />
                </div>
                <div className="form-group">
                  <label>Course Title*</label>
                  <input 
                    type="text" 
                    name="title" 
                    value={courseForm.title} 
                    onChange={handleCourseFormChange}
                    required 
                    placeholder="e.g. SSC-CGL Mocks"
                  />
                </div>
                <div className="form-group">
                  <label>M.R.P. (Original Crossed Price) (₹)*</label>
                  <input 
                    type="number" 
                    name="originalPrice" 
                    value={courseForm.originalPrice} 
                    onChange={handleCourseFormChange}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Discounted Selling Price (₹)*</label>
                  <input 
                    type="number" 
                    name="discountedPrice" 
                    value={courseForm.discountedPrice} 
                    onChange={handleCourseFormChange}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Validity (Months)*</label>
                  <input 
                    type="number" 
                    name="validityMonths" 
                    value={courseForm.validityMonths} 
                    onChange={handleCourseFormChange}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Category Group*</label>
                  <select name="category" value={courseForm.category} onChange={handleCourseFormChange}>
                    <option value="Complete">Complete Course</option>
                    <option value="SSC">SSC Exams</option>
                    <option value="Railway">Railway Exams</option>
                    <option value="Court">Court Exams</option>
                    <option value="Police">Police Exams</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Accent Color Code</label>
                  <input 
                    type="text" 
                    name="color" 
                    value={courseForm.color} 
                    onChange={handleCourseFormChange}
                    placeholder="#2e7d32"
                  />
                </div>
                <div className="form-group flex-checkboxes">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      name="featured" 
                      checked={courseForm.featured} 
                      onChange={handleCourseFormChange}
                    /> Featured on Landing Page
                  </label>
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      name="isActive" 
                      checked={courseForm.isActive} 
                      onChange={handleCourseFormChange}
                    /> Active Listing
                  </label>
                </div>
              </div>

              <div className="form-group full-width">
                <label>Description*</label>
                <textarea 
                  name="description" 
                  value={courseForm.description} 
                  onChange={handleCourseFormChange}
                  required
                  rows={2}
                  placeholder="Master SSC typing syllabus with 2000 key strokes simulation..."
                />
              </div>

              <div className="form-group full-width features-builder">
                <label>Features Bullet List (Matrix Comparison)</label>
                <div className="feature-input-row">
                  <input 
                    type="text" 
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="Enter feature (e.g. 50+ Mock tests included)"
                  />
                  <button type="button" onClick={handleAddFeature} className="add-feat-btn">Add Feature</button>
                </div>
                <ul className="features-list-preview">
                  {(courseForm.features || []).map((feat, index) => (
                    <li key={index}>
                      <span>{feat}</span>
                      <button type="button" onClick={() => handleRemoveFeature(index)} className="del-feat-btn">×</button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="form-actions-row">
                <button type="submit" className="save-btn">Save Course</button>
                <button type="button" className="cancel-btn" onClick={() => setShowCourseForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>ID Slug</th>
                  <th>Category</th>
                  <th>Original (MRP)</th>
                  <th>Sale Price</th>
                  <th>Validity</th>
                  <th>Featured</th>
                  <th>Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course._id}>
                    <td><strong>{course.title}</strong></td>
                    <td><code>{course.courseId}</code></td>
                    <td><span className="badge-cat">{course.category}</span></td>
                    <td>₹{course.originalPrice}</td>
                    <td><strong>₹{course.discountedPrice}</strong></td>
                    <td>{course.validityMonths} Months</td>
                    <td>{course.featured ? '⭐ Yes' : 'No'}</td>
                    <td>
                      <button type="button" className="status-toggle-btn" onClick={() => handleToggleCourseActive(course)}>
                        <FontAwesomeIcon icon={course.isActive ? faToggleOn : faToggleOff} className={course.isActive ? 'active-icon' : 'inactive-icon'} />
                      </button>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="edit-icon-btn" onClick={() => handleEditCourse(course)} title="Edit course">
                          <FontAwesomeIcon icon={faEdit} />
                        </button>
                        <button type="button" className="delete-icon-btn" onClick={() => handleDeleteCourse(course._id)} title="Delete course">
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
      )}

      {/* --- Tab 2: Coupon Manager --- */}
      {activeTab === 'coupons' && (
        <div className="tab-content">
          <div className="section-header-actions">
            <h3>Active Promotional Coupons</h3>
            <button className="add-btn-primary" onClick={() => { resetCouponForm(); setShowCouponForm(true); }}>
              <FontAwesomeIcon icon={faPlus} /> Create Promo Coupon
            </button>
          </div>

          {showCouponForm && (
            <form className="admin-form-box" onSubmit={handleCouponSubmit}>
              <h4>Generate Course Coupon</h4>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Coupon Code (UPPERCASE)*</label>
                  <input 
                    type="text" 
                    name="code" 
                    value={couponForm.code} 
                    onChange={handleCouponFormChange}
                    required 
                    placeholder="e.g. EXTRA20"
                  />
                </div>
                <div className="form-group">
                  <label>Discount Type*</label>
                  <select name="discountType" value={couponForm.discountType} onChange={handleCouponFormChange}>
                    <option value="percentage">Percentage OFF (%)</option>
                    <option value="flat">Flat Price OFF (₹)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Discount Value (Value of OFF)*</label>
                  <input 
                    type="number" 
                    name="discountValue" 
                    value={couponForm.discountValue} 
                    onChange={handleCouponFormChange}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Max Total Uses Limit</label>
                  <input 
                    type="number" 
                    name="maxUses" 
                    value={couponForm.maxUses} 
                    onChange={handleCouponFormChange}
                  />
                </div>
                <div className="form-group">
                  <label>Valid From (Date)*</label>
                  <input 
                    type="date" 
                    name="validFrom" 
                    value={couponForm.validFrom} 
                    onChange={handleCouponFormChange}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Valid To (Expiry Date)*</label>
                  <input 
                    type="date" 
                    name="validTo" 
                    value={couponForm.validTo} 
                    onChange={handleCouponFormChange}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Applies To Course ID*</label>
                  <select 
                    name="appliesTo" 
                    value={couponForm.appliesTo?.[0] || 'all'} 
                    onChange={handleCouponFormChange}
                    required
                  >
                    <option value="all">All Courses (Global)</option>
                    {courses.map(course => (
                      <option key={course._id} value={course.courseId}>
                        {course.title} ({course.courseId})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="checkbox-label" style={{ marginTop: '30px' }}>
                    <input 
                      type="checkbox" 
                      name="isActive" 
                      checked={couponForm.isActive} 
                      onChange={handleCouponFormChange}
                    /> Active Coupon
                  </label>
                </div>
              </div>

              <div className="form-actions-row">
                <button type="submit" className="save-btn">Generate Coupon</button>
                <button type="button" className="cancel-btn" onClick={() => setShowCouponForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="admin-table-wrap">
            <table className="admin-data-table">
              <thead>
                <tr>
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
                {coupons.map((coupon) => (
                  <tr key={coupon._id}>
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
                        <button type="button" className="delete-icon-btn" onClick={() => handleDeleteCoupon(coupon._id)} title="Delete Coupon">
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
      )}
    </div>
  );
};

export default AdminCourseCouponManager;

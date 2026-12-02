import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faArrowLeft, 
  faPlus, 
  faEdit, 
  faTrash, 
  faTag, 
  faCalendarAlt, 
  faTicketAlt,
  faGraduationCap,
  faCheckCircle,
  faSearch,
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
  faFlag,
  faChartPie,
  faCheckDouble,
  faReceipt
} from '@fortawesome/free-solid-svg-icons';
import { courseService, Course, Coupon } from '../../../services/courseService';
import { useAuth } from '../../../contexts/AuthContext';
import { isSuperAdminUser } from '../../constants/departments';
import { deleteDirectlyOrRequest } from '../../utils/contentDeletion';
import CoursePurchasesPanel from './CoursePurchasesPanel';
import './DepartmentPages.css';
import './CourseCouponDepartment.css';
import { courseCouponDateRange, todayInIndia } from '../../../utils/courseCouponDates';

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
  const { user } = useAuth();
  const superAdmin = isSuperAdminUser(user);
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'coupons' | 'purchases'>('overview');
  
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
    title: '',
    discountType: 'percentage',
    discountValue: 10,
    validFrom: todayInIndia(),
    validTo: todayInIndia(Date.now() + 30 * 24 * 60 * 60 * 1000),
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
        triggerAlert('success', 'Course package updated successfully!');
      } else {
        const created = await courseService.createCourse(courseForm);
        setCourses([...courses, created]);
        triggerAlert('success', 'New Course package created successfully!');
      }
      setShowCourseForm(false);
      setEditingCourse(null);
      resetCourseForm();
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || 'Failed to save course package');
    } finally {
      setLoading(false);
    }
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseForm(course);
    setShowCourseForm(true);
    setActiveTab('courses');
  };

  const handleDeleteCourse = async (id: string) => {
    const course = courses.find(c => c._id === id);
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'course',
        itemId: id,
        itemName: course?.title || 'Course',
        confirmMessage: 'Are you sure you want to delete this course package?',
        executeDelete: async () => {
          await courseService.deleteCourse(id);
          setCourses(courses.filter(c => c._id !== id));
        }
      });
      if (result === 'deleted') triggerAlert('success', 'Course package deleted successfully');
      if (result === 'requested') triggerAlert('success', 'Deletion request sent to Super Admin');
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || err.message || 'Failed to delete course');
    }
  };

  const handleToggleCourseActive = async (course: Course) => {
    try {
      const updated = await courseService.updateCourse(course._id, { isActive: !course.isActive });
      setCourses(courses.map(c => c._id === course._id ? updated : c));
      triggerAlert('success', `Course package ${!course.isActive ? 'activated' : 'deactivated'} successfully`);
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || 'Failed to toggle course status');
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
      setCouponForm(prev => ({
        ...prev,
        appliesTo: value.split(',').map(s => s.trim()).filter(Boolean)
      }));
    } else {
      setCouponForm(prev => ({ ...prev, [name]: name === 'code' ? value.toUpperCase() : value }));
    }
  };

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponForm.code || !couponForm.discountValue) {
      triggerAlert('error', 'Please enter coupon code and discount value');
      return;
    }
    const { validFrom, validTo } = couponForm;
    if (!validFrom || !validTo || validTo < validFrom) {
      triggerAlert('error', 'Choose an expiry date on or after the start date');
      return;
    }

    try {
      setLoading(true);
      const created = await courseService.createCoupon({ ...couponForm, ...courseCouponDateRange(validFrom, validTo) });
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
    const coupon = coupons.find(c => c._id === id);
    try {
      const result = await deleteDirectlyOrRequest({
        isSuperAdmin: superAdmin,
        type: 'coupon',
        itemId: id,
        itemName: coupon?.code || 'Coupon',
        confirmMessage: 'Are you sure you want to revoke this coupon code?',
        executeDelete: async () => {
          await courseService.deleteCoupon(id);
          setCoupons(coupons.filter(c => c._id !== id));
        }
      });
      if (result === 'deleted') triggerAlert('success', 'Coupon deleted successfully');
      if (result === 'requested') triggerAlert('success', 'Deletion request sent to Super Admin');
    } catch (err: any) {
      triggerAlert('error', err?.response?.data?.error || err.message || 'Failed to delete coupon');
    }
  };

  const resetCouponForm = () => {
    setCouponForm({
      code: '',
      title: '',
      discountType: 'percentage',
      discountValue: 10,
      validFrom: todayInIndia(),
      validTo: todayInIndia(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
      appliesTo: ['all'],
      maxUses: 1000
    });
  };

  // --- FILTERING ---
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
    if (selectedCourseIds.length === filteredCourses.length && filteredCourses.length > 0) {
      setSelectedCourseIds([]);
    } else {
      setSelectedCourseIds(filteredCourses.map(c => c._id));
    }
  };

  const handleBulkDeleteCourses = async () => {
    if (selectedCourseIds.length === 0) return;
    if (!superAdmin) {
      triggerAlert('error', 'Bulk delete is Super Admin only. Request deletion on a single course.');
      return;
    }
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
    if (selectedCouponIds.length === filteredCoupons.length && filteredCoupons.length > 0) {
      setSelectedCouponIds([]);
    } else {
      setSelectedCouponIds(filteredCoupons.map(c => c._id));
    }
  };

  const handleBulkDeleteCoupons = async () => {
    if (selectedCouponIds.length === 0) return;
    if (!superAdmin) {
      triggerAlert('error', 'Bulk delete is Super Admin only. Request deletion on a single coupon.');
      return;
    }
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

  const activeCoursesCount = courses.filter(c => c.isActive).length;
  const activeCouponsCount = coupons.filter(c => c.isActive).length;
  const avgDiscount = courses.length > 0
    ? Math.round(courses.reduce((acc, c) => acc + (((c.originalPrice - c.discountedPrice) / (c.originalPrice || 1)) * 100), 0) / courses.length)
    : 0;

  return (
    <div className="department-page">
      <div className="dept-page-master-shell">
        
        {/* Top Header */}
        <header className="dept-subpage-header">
          <div className="dept-subpage-info">
            <div className="dept-breadcrumb-row">
              <span className="breadcrumb-link" onClick={() => navigate('/admin/dashboard')}>Operations Console</span>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">Courses &amp; Coupons Department</span>
            </div>
            <h1 className="dept-subpage-title">Course Packages &amp; Promo Coupons</h1>
            <p className="dept-subpage-desc">
              Manage typing exam preparation courses, validity periods, promotional pricing, comparison checkmarks, and discount coupon codes.
            </p>
          </div>

          <div className="dept-subpage-actions">
            <button onClick={() => navigate('/admin/dashboard')} className="th-back-btn">
              <FontAwesomeIcon icon={faArrowLeft} />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </header>

        {/* Alerts */}
        {success && <div className="admin-alert alert-success">{success}</div>}
        {error && <div className="admin-alert alert-error">{error}</div>}

        {/* Tab Navigation */}
        <nav className="dept-navigation-tabbar" aria-label="Course coupon navigation">
          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <FontAwesomeIcon icon={faChartPie} />
            <span>1. Overview &amp; Catalog Stats</span>
          </button>

          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'courses' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            <FontAwesomeIcon icon={faGraduationCap} />
            <span>2. Typing Courses &amp; Packages</span>
            <span className="tab-pill-count">{courses.length}</span>
          </button>

          <button 
            type="button" 
            className={`dept-tab-btn ${activeTab === 'coupons' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('coupons')}
          >
            <FontAwesomeIcon icon={faTag} />
            <span>3. Promo Coupons &amp; Offers</span>
            <span className="tab-pill-count">{coupons.length}</span>
          </button>

          <button
            type="button"
            className={`dept-tab-btn ${activeTab === 'purchases' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('purchases')}
          >
            <FontAwesomeIcon icon={faReceipt} />
            <span>4. Purchases</span>
          </button>
        </nav>

        {/* TAB 1: OVERVIEW & STATS */}
        {activeTab === 'overview' && (
          <div className="course-coupon-dept-container">
            <div className="cc-metrics-grid">
              <div className="cc-metric-card">
                <div className="cc-metric-icon blue">
                  <FontAwesomeIcon icon={faGraduationCap} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Total Courses</span>
                  <span className="m-value">{courses.length}</span>
                  <span className="m-sub">{activeCoursesCount} Active Packages</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon orange">
                  <FontAwesomeIcon icon={faTag} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Promo Coupons</span>
                  <span className="m-value">{coupons.length}</span>
                  <span className="m-sub">{activeCouponsCount} Currently Active</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon green">
                  <FontAwesomeIcon icon={faPercent} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Average Discount</span>
                  <span className="m-value">{avgDiscount}% OFF</span>
                  <span className="m-sub">Across All Course Tiers</span>
                </div>
              </div>

              <div className="cc-metric-card">
                <div className="cc-metric-icon purple">
                  <FontAwesomeIcon icon={faCheckDouble} />
                </div>
                <div className="cc-metric-data">
                  <span className="m-label">Featured Tiers</span>
                  <span className="m-value">{courses.filter(c => c.featured).length}</span>
                  <span className="m-sub">Highlighted on Storefront</span>
                </div>
              </div>
            </div>

            {/* Quick Catalog Preview */}
            <div className="cc-content-card" style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                  <FontAwesomeIcon icon={faGraduationCap} style={{ marginRight: '6px', color: '#1e3a8a' }} />
                  Active Course Packages ({courses.length})
                </h3>
                <button className="cc-primary-btn" onClick={() => { resetCourseForm(); setEditingCourse(null); setShowCourseForm(true); setActiveTab('courses'); }}>
                  <FontAwesomeIcon icon={faPlus} /> Add Course
                </button>
              </div>

              <div className="cc-table-wrap">
                <table className="cc-data-table">
                  <thead>
                    <tr>
                      <th>Course Title</th>
                      <th>Category</th>
                      <th>Validity</th>
                      <th>Pricing (₹)</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.slice(0, 5).map(course => (
                      <tr key={course._id}>
                        <td>
                          <div className="cc-item-title-cell">
                            <div className="cc-item-avatar" style={{ background: course.color ? `${course.color}15` : undefined, color: course.color || '#1e3a8a' }}>
                              <FontAwesomeIcon icon={(course.icon && iconMap[course.icon]) || faGraduationCap} />
                            </div>
                            <div className="cc-item-text">
                              <span className="cc-item-name">{course.title}</span>
                              <span className="cc-item-id">{course.courseId}</span>
                            </div>
                          </div>
                        </td>
                        <td><span className="cc-category-badge">{course.category}</span></td>
                        <td>{course.validityMonths} Months</td>
                        <td>
                          <div className="cc-price-tag">
                            <span className="sale-p">₹{course.discountedPrice}</span>
                            <span className="mrp-p">₹{course.originalPrice}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`cc-status-pill ${course.isActive ? 'active' : 'inactive'}`}>
                            {course.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <button className="cc-action-btn" title="Edit Course" onClick={() => handleEditCourse(course)}>
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {courses.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No course packages created yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Coupons Preview */}
            <div className="cc-content-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                  <FontAwesomeIcon icon={faTag} style={{ marginRight: '6px', color: '#ea580c' }} />
                  Active Promo Discount Codes ({coupons.length})
                </h3>
                <button className="cc-primary-btn" onClick={() => { resetCouponForm(); setShowCouponForm(true); setActiveTab('coupons'); }}>
                  <FontAwesomeIcon icon={faPlus} /> Create Coupon
                </button>
              </div>

              <div className="cc-table-wrap">
                <table className="cc-data-table">
                  <thead>
                    <tr>
                      <th>Coupon Code</th>
                      <th>Discount</th>
                      <th>Applies To</th>
                      <th>Validity Duration</th>
                      <th>Redemptions</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.slice(0, 5).map(coupon => (
                      <tr key={coupon._id}>
                        <td><span className="cc-ticket-badge"><FontAwesomeIcon icon={faTicketAlt} /> {coupon.code}</span>{coupon.title ? <small style={{ display: 'block', marginTop: '4px', color: '#64748b' }}>{coupon.title}</small> : null}</td>
                        <td><strong>{coupon.discountValue}{coupon.discountType === 'percentage' ? '%' : ' ₹'} OFF</strong></td>
                        <td><code>{coupon.appliesTo?.join(', ')}</code></td>
                        <td>
                          <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                            <FontAwesomeIcon icon={faCalendarAlt} style={{ marginRight: '4px' }} />
                            {new Date(coupon.validFrom).toLocaleDateString()} – {new Date(coupon.validTo).toLocaleDateString()}
                          </span>
                        </td>
                        <td>{coupon.usedCount || 0} / {coupon.maxUses || 1000}</td>
                        <td>
                          <span className={`cc-status-pill ${coupon.isActive ? 'active' : 'inactive'}`}>
                            {coupon.isActive ? 'Active' : 'Expired'}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {coupons.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                          No promo coupons created yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TYPING COURSES & PACKAGES */}
        {activeTab === 'courses' && (
          <div className="course-coupon-dept-container">
            {/* Top Filter Bar */}
            <div className="cc-fixed-filter-bar">
              <div className="cc-filter-bar-left" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'nowrap' }}>
                <div className="cc-search-wrap" style={{ flexShrink: 0 }}>
                  <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
                  <input 
                    type="text" 
                    placeholder="Search courses by title, ID, or category..." 
                    className="cc-search-input"
                    value={courseSearchText}
                    onChange={(e) => setCourseSearchText(e.target.value)}
                    style={{ minWidth: '240px' }}
                  />
                </div>

                <select 
                  className="cc-select-filter"
                  value={courseFilterCategory}
                  onChange={(e) => setCourseFilterCategory(e.target.value)}
                  style={{ whiteSpace: 'nowrap', minWidth: '160px', flexShrink: 0 }}
                >
                  <option value="">All Categories ({courses.length})</option>
                  <option value="SSC">SSC Typing</option>
                  <option value="High Court">High Court / Judicial</option>
                  <option value="Railway">Railway NTPC / RRB</option>
                  <option value="Banking">Banking &amp; Insurance</option>
                  <option value="State Govt">State Govt Exams</option>
                  <option value="Police">Police ASI / Clerk</option>
                  <option value="Court">Court (SC, HC, district courts)</option>
                  <option value="State">State boards</option>
                  <option value="Teaching">Teaching / school bodies</option>
                </select>
              </div>

              <div className="cc-filter-bar-right">
                <button 
                  type="button"
                  className="cc-delete-btn"
                  disabled={selectedCourseIds.length === 0}
                  onClick={handleBulkDeleteCourses}
                >
                  <FontAwesomeIcon icon={faTrash} />
                  <span>Delete Selected {selectedCourseIds.length > 0 ? `(${selectedCourseIds.length})` : ''}</span>
                </button>

                <button 
                  type="button" 
                  className="cc-primary-btn"
                  onClick={() => {
                    if (showCourseForm) {
                      setShowCourseForm(false);
                      setEditingCourse(null);
                    } else {
                      resetCourseForm();
                      setEditingCourse(null);
                      setShowCourseForm(true);
                    }
                  }}
                >
                  <FontAwesomeIcon icon={showCourseForm ? faArrowLeft : faPlus} />
                  <span>{showCourseForm ? 'Close Form' : 'Add New Course'}</span>
                </button>
              </div>
            </div>

            {/* Course Add/Edit Form */}
            {showCourseForm && (
              <div className="cc-form-container">
                <div className="cc-form-header">
                  <div className="cc-form-title">
                    <FontAwesomeIcon icon={editingCourse ? faEdit : faPlus} />
                    <span>{editingCourse ? 'Edit Course Package Details' : 'Create New Typing Course Package'}</span>
                  </div>
                  <button type="button" className="cc-secondary-btn" onClick={() => { setShowCourseForm(false); setEditingCourse(null); }}>
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleCourseSubmit}>
                  <div className="cc-form-grid">
                    <div className="cc-form-group">
                      <label>Course Slug / ID *</label>
                      <input 
                        type="text" 
                        name="courseId" 
                        placeholder="e.g. ssc-cgl-special" 
                        value={courseForm.courseId || ''} 
                        onChange={handleCourseFormChange}
                        disabled={!!editingCourse}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Course Title *</label>
                      <input 
                        type="text" 
                        name="title" 
                        placeholder="e.g. SSC CGL Master Typing Pass" 
                        value={courseForm.title || ''} 
                        onChange={handleCourseFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Category *</label>
                      <select name="category" value={courseForm.category || 'SSC'} onChange={handleCourseFormChange}>
                        <option value="SSC">SSC (CGL, CHSL, MTS)</option>
                        <option value="High Court">High Court / District Court</option>
                        <option value="Railway">Railway (RRB NTPC, JE)</option>
                        <option value="Banking">Banking (IBPS, SBI, RBI)</option>
                        <option value="State Govt">State Govt (UPSSSC, BSSC, RSMSSB)</option>
                        <option value="Police">Police ASI / Head Constable</option>
                        <option value="Court">Court (DSSSB JJA, HC, district courts)</option>
                        <option value="State">State boards (HPRCA, WBPSC, RSSB)</option>
                        <option value="Teaching">Teaching / school bodies (EMRS)</option>
                        <option value="General">General / All-in-One</option>
                      </select>
                    </div>

                    <div className="cc-form-group">
                      <label>Validity (Months) *</label>
                      <input 
                        type="number" 
                        name="validityMonths" 
                        min="1" 
                        max="36" 
                        value={courseForm.validityMonths ?? 6} 
                        onChange={handleCourseFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Original M.R.P. (₹) *</label>
                      <input 
                        type="number" 
                        name="originalPrice" 
                        value={courseForm.originalPrice ?? 249} 
                        onChange={handleCourseFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Discounted Sale Price (₹) *</label>
                      <input 
                        type="number" 
                        name="discountedPrice" 
                        value={courseForm.discountedPrice ?? 79} 
                        onChange={handleCourseFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Icon Style</label>
                      <select name="icon" value={courseForm.icon || 'faKeyboard'} onChange={handleCourseFormChange}>
                        <option value="faKeyboard">Keyboard (Standard)</option>
                        <option value="faGraduationCap">Graduation Cap</option>
                        <option value="faGavel">Gavel (High Court)</option>
                        <option value="faShieldAlt">Shield (Police/Defence)</option>
                        <option value="faTrain">Train (Railways)</option>
                        <option value="faUniversity">University / Banking</option>
                        <option value="faStar">Star (Premium)</option>
                        <option value="faRocket">Rocket (Speed Booster)</option>
                      </select>
                    </div>

                    <div className="cc-form-group">
                      <label>Card Brand Color</label>
                      <input 
                        type="color" 
                        name="color" 
                        value={courseForm.color || '#1e3a8a'} 
                        onChange={handleCourseFormChange} 
                        style={{ height: '34px', padding: '2px 4px', cursor: 'pointer' }}
                      />
                    </div>
                  </div>

                  <div className="cc-form-group" style={{ marginBottom: '14px' }}>
                    <label>Course Description *</label>
                    <textarea 
                      name="description" 
                      placeholder="Brief highlight of tests included, accuracy evaluation algorithms, and exam guidelines..." 
                      value={courseForm.description || ''} 
                      onChange={handleCourseFormChange}
                      required 
                    />
                  </div>

                  {/* Feature Checkmarks Builder */}
                  <div className="cc-form-group" style={{ marginBottom: '14px' }}>
                    <label>Features &amp; Checklist (Included in this package)</label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input 
                        type="text" 
                        placeholder="e.g. 500+ Official SSC Passages with TCS Pattern"
                        value={featureInput}
                        onChange={(e) => setFeatureInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddFeature(); } }}
                      />
                      <button 
                        type="button" 
                        className="cc-secondary-btn" 
                        onClick={handleAddFeature}
                        style={{ whiteSpace: 'nowrap', minWidth: 'max-content', flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        + Add Item
                      </button>
                    </div>

                    <div className="cc-feature-pills-wrap">
                      {(courseForm.features || []).map((feat, idx) => (
                        <span key={idx} className="cc-feature-pill">
                          <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#16a34a' }} />
                          <span>{feat}</span>
                          <button type="button" className="cc-feature-del" onClick={() => handleRemoveFeature(idx)}>×</button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '16px' }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600 }}>
                      <input 
                        type="checkbox" 
                        name="featured" 
                        checked={courseForm.featured || false} 
                        onChange={handleCourseFormChange}
                        style={{ width: '16px', height: '16px', accentColor: '#1e3a8a' }}
                      />
                      Featured Plan (Highlight with Best Value ribbon)
                    </label>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600 }}>
                      <input 
                        type="checkbox" 
                        name="isActive" 
                        checked={courseForm.isActive ?? true} 
                        onChange={handleCourseFormChange}
                        style={{ width: '16px', height: '16px', accentColor: '#16a34a' }}
                      />
                      Publish Course on Storefront (Active)
                    </label>
                  </div>

                  <div className="cc-form-actions">
                    <button type="submit" className="cc-primary-btn" disabled={loading}>
                      <FontAwesomeIcon icon={faSave} />
                      <span>{loading ? 'Saving...' : editingCourse ? 'Save Changes' : 'Create Course'}</span>
                    </button>
                    <button type="button" className="cc-secondary-btn" onClick={() => { setShowCourseForm(false); setEditingCourse(null); }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Courses Table */}
            <div className="cc-content-card">
              <div className="cc-table-wrap">
                <table className="cc-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <input 
                          type="checkbox"
                          checked={selectedCourseIds.length === filteredCourses.length && filteredCourses.length > 0}
                          onChange={handleSelectAllCourses}
                          style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#1e3a8a' }}
                        />
                      </th>
                      <th>Course Package</th>
                      <th>Category</th>
                      <th>Validity</th>
                      <th>Price &amp; Discount</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCourses.map(course => (
                      <tr key={course._id} className={selectedCourseIds.includes(course._id) ? 'is-selected' : ''}>
                        <td style={{ textAlign: 'center' }}>
                          <input 
                            type="checkbox"
                            checked={selectedCourseIds.includes(course._id)}
                            onChange={() => handleToggleSelectCourse(course._id)}
                            style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#1e3a8a' }}
                          />
                        </td>
                        <td>
                          <div className="cc-item-title-cell">
                            <div className="cc-item-avatar" style={{ background: course.color ? `${course.color}15` : undefined, color: course.color || '#1e3a8a' }}>
                              <FontAwesomeIcon icon={(course.icon && iconMap[course.icon]) || faGraduationCap} />
                            </div>
                            <div className="cc-item-text">
                              <span className="cc-item-name">{course.title}</span>
                              <span className="cc-item-id">{course.courseId}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="cc-category-badge">{course.category}</span>
                        </td>
                        <td><strong>{course.validityMonths} Months</strong></td>
                        <td>
                          <div className="cc-price-tag">
                            <span className="sale-p">₹{course.discountedPrice}</span>
                            <span className="mrp-p">₹{course.originalPrice}</span>
                            <span style={{ fontSize: '11px', color: '#ea580c', fontWeight: 700 }}>
                              ({Math.round(((course.originalPrice - course.discountedPrice) / (course.originalPrice || 1)) * 100)}% OFF)
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`cc-status-pill ${course.isActive ? 'active' : 'inactive'}`}>
                            {course.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td>
                          <div className="cc-action-group" style={{ justifyContent: 'flex-end' }}>
                            <button 
                              type="button" 
                              className="cc-action-btn" 
                              title={course.isActive ? 'Deactivate' : 'Activate'}
                              onClick={() => handleToggleCourseActive(course)}
                            >
                              <FontAwesomeIcon icon={faCheckCircle} style={{ color: course.isActive ? '#16a34a' : '#94a3b8' }} />
                            </button>
                            <button 
                              type="button" 
                              className="cc-action-btn" 
                              title="Edit Course"
                              onClick={() => handleEditCourse(course)}
                            >
                              <FontAwesomeIcon icon={faEdit} />
                            </button>
                            <button 
                              type="button" 
                              className="cc-action-btn del" 
                              title="Delete Course"
                              onClick={() => handleDeleteCourse(course._id)}
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredCourses.length === 0 && (
                      <tr>
                        <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No course packages found matching "{courseSearchText}".
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROMO COUPONS & OFFERS */}
        {activeTab === 'coupons' && (
          <div className="course-coupon-dept-container">
            {/* Top Filter Bar */}
            <div className="cc-fixed-filter-bar">
              <div className="cc-filter-bar-left">
                <div className="cc-search-wrap">
                  <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
                  <input 
                    type="text" 
                    placeholder="Search coupons by code or course..." 
                    className="cc-search-input"
                    value={couponSearchText}
                    onChange={(e) => setCouponSearchText(e.target.value)}
                  />
                </div>
              </div>

              <div className="cc-filter-bar-right">
                <button 
                  type="button"
                  className="cc-delete-btn"
                  disabled={selectedCouponIds.length === 0}
                  onClick={handleBulkDeleteCoupons}
                >
                  <FontAwesomeIcon icon={faTrash} />
                  <span>Delete Selected {selectedCouponIds.length > 0 ? `(${selectedCouponIds.length})` : ''}</span>
                </button>

                <button 
                  type="button" 
                  className="cc-primary-btn"
                  onClick={() => {
                    if (showCouponForm) {
                      setShowCouponForm(false);
                    } else {
                      resetCouponForm();
                      setShowCouponForm(true);
                    }
                  }}
                >
                  <FontAwesomeIcon icon={showCouponForm ? faArrowLeft : faPlus} />
                  <span>{showCouponForm ? 'Close Form' : 'Create Coupon'}</span>
                </button>
              </div>
            </div>

            {/* Coupon Create Form */}
            {showCouponForm && (
              <div className="cc-form-container">
                <div className="cc-form-header">
                  <div className="cc-form-title">
                    <FontAwesomeIcon icon={faPlus} />
                    <span>Create New Promotional Coupon</span>
                  </div>
                  <button type="button" className="cc-secondary-btn" onClick={() => setShowCouponForm(false)}>
                    Cancel
                  </button>
                </div>

                <form onSubmit={handleCouponSubmit}>
                  <div className="cc-form-grid">
                    <div className="cc-form-group">
                      <label>Coupon Code (UPPERCASE) *</label>
                      <input 
                        type="text" 
                        name="code" 
                        placeholder="e.g. FESTIVE50" 
                        value={couponForm.code || ''} 
                        onChange={handleCouponFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Offer Name (shown on the site)</label>
                      <input
                        type="text"
                        name="title"
                        placeholder="e.g. Diwali Offer"
                        maxLength={40}
                        value={couponForm.title || ''}
                        onChange={handleCouponFormChange}
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Discount Type *</label>
                      <select name="discountType" value={couponForm.discountType || 'percentage'} onChange={handleCouponFormChange}>
                        <option value="percentage">Percentage OFF (%)</option>
                        <option value="flat">Flat Amount OFF (₹)</option>
                      </select>
                    </div>

                    <div className="cc-form-group">
                      <label>Discount Value *</label>
                      <input 
                        type="number" 
                        name="discountValue" 
                        value={couponForm.discountValue ?? 10} 
                        onChange={handleCouponFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Max Redemptions Limit</label>
                      <input 
                        type="number" 
                        name="maxUses" 
                        value={couponForm.maxUses ?? 1000} 
                        onChange={handleCouponFormChange}
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Valid From (Start Date, IST) *</label>
                      <input 
                        type="date" 
                        name="validFrom" 
                        value={couponForm.validFrom || ''} 
                        onChange={handleCouponFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Valid To (End of Day, IST) *</label>
                      <input 
                        type="date" 
                        name="validTo" 
                        value={couponForm.validTo || ''} 
                        onChange={handleCouponFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group">
                      <label>Applies To Course ID *</label>
                      <input 
                        type="text" 
                        name="appliesTo" 
                        placeholder="all or comma-separated courseIds" 
                        value={couponForm.appliesTo?.join(', ') || 'all'} 
                        onChange={handleCouponFormChange}
                        required 
                      />
                    </div>

                    <div className="cc-form-group" style={{ justifyContent: 'center', gridColumn: 'span 2' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12.5px', fontWeight: 600, whiteSpace: 'nowrap', marginTop: '10px' }}>
                        <input 
                          type="checkbox" 
                          name="isActive" 
                          checked={couponForm.isActive ?? true} 
                          onChange={handleCouponFormChange}
                          style={{ width: '16px', height: '16px', accentColor: '#16a34a', flexShrink: 0, margin: 0 }}
                        />
                        <span>Active Coupon (Usable in Checkout)</span>
                      </label>
                    </div>
                  </div>

                  <div className="cc-form-actions">
                    <button type="submit" className="cc-primary-btn" disabled={loading}>
                      <FontAwesomeIcon icon={faSave} />
                      <span>{loading ? 'Generating...' : 'Generate Promo Coupon'}</span>
                    </button>
                    <button type="button" className="cc-secondary-btn" onClick={() => setShowCouponForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Coupons Table */}
            <div className="cc-content-card">
              <div className="cc-table-wrap">
                <table className="cc-data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <input 
                          type="checkbox"
                          checked={selectedCouponIds.length === filteredCoupons.length && filteredCoupons.length > 0}
                          onChange={handleSelectAllCoupons}
                          style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#1e3a8a' }}
                        />
                      </th>
                      <th>Promo Code</th>
                      <th>Discount Value</th>
                      <th>Applicable Scope</th>
                      <th>Valid Period</th>
                      <th>Redemptions</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCoupons.map(coupon => (
                      <tr key={coupon._id} className={selectedCouponIds.includes(coupon._id) ? 'is-selected' : ''}>
                        <td style={{ textAlign: 'center' }}>
                          <input 
                            type="checkbox"
                            checked={selectedCouponIds.includes(coupon._id)}
                            onChange={() => handleToggleSelectCoupon(coupon._id)}
                            style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#1e3a8a' }}
                          />
                        </td>
                        <td>
                          <span className="cc-ticket-badge">
                            <FontAwesomeIcon icon={faTicketAlt} /> {coupon.code}
                          </span>
                        </td>
                        <td>
                          <strong>{coupon.discountValue}{coupon.discountType === 'percentage' ? '%' : ' ₹'} OFF</strong>
                          <span style={{ fontSize: '11px', color: '#64748b', marginLeft: '4px' }}>
                            ({coupon.discountType === 'percentage' ? 'Percentage' : 'Flat Price'})
                          </span>
                        </td>
                        <td><code>{coupon.appliesTo?.join(', ')}</code></td>
                        <td>
                          <span style={{ fontSize: '11.5px', color: '#475569' }}>
                            <FontAwesomeIcon icon={faCalendarAlt} style={{ marginRight: '4px', color: '#94a3b8' }} />
                            {new Date(coupon.validFrom).toLocaleDateString()} – {new Date(coupon.validTo).toLocaleDateString()}
                          </span>
                        </td>
                        <td><strong>{coupon.usedCount || 0}</strong> / {coupon.maxUses || 1000}</td>
                        <td>
                          <span className={`cc-status-pill ${coupon.isActive ? 'active' : 'inactive'}`}>
                            {coupon.isActive ? 'Active' : 'Expired'}
                          </span>
                        </td>
                        <td>
                          <div className="cc-action-group" style={{ justifyContent: 'flex-end' }}>
                            <button 
                              type="button" 
                              className="cc-action-btn del" 
                              title="Delete Coupon"
                              onClick={() => handleDeleteCoupon(coupon._id)}
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredCoupons.length === 0 && (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                          No promo coupons found matching "{couponSearchText}".
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'purchases' && (
          <CoursePurchasesPanel courses={courses} onAlert={triggerAlert} />
        )}

      </div>
    </div>
  );
};

export default CourseCouponDepartment;

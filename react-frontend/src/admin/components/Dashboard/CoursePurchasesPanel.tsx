import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSearch,
  faUnlock,
  faChevronLeft,
  faChevronRight
} from '@fortawesome/free-solid-svg-icons';
import {
  courseService,
  Course,
  CoursePurchaseRow,
  CoursePurchaseStatus
} from '../../../services/courseService';

interface CoursePurchasesPanelProps {
  courses: Course[];
  onAlert: (type: 'success' | 'error', msg: string) => void;
}

const STATUS_LABEL: Record<CoursePurchaseStatus, string> = {
  live: 'Live',
  expired: 'Expired',
  legacy: 'Legacy — no expiry'
};

const formatDate = (value?: string | null) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatPrice = (amount: number) => {
  if (!Number.isFinite(amount) || amount <= 0) return '—';
  return `₹${amount}`;
};

const CoursePurchasesPanel: React.FC<CoursePurchasesPanelProps> = ({ courses, onAlert }) => {
  const [searchText, setSearchText] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [purchases, setPurchases] = useState<CoursePurchaseRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [showGrantForm, setShowGrantForm] = useState(false);
  const [granting, setGranting] = useState(false);
  const [grantForm, setGrantForm] = useState({
    identifier: '',
    courseId: '',
    validityMonths: 6,
    razorpayPaymentId: '',
    grantNote: ''
  });

  const limit = 50;

  const loadPurchases = async (nextPage = page, nextSearch = searchText, nextCourse = courseFilter) => {
    try {
      setLoading(true);
      const data = await courseService.getAdminPurchases({
        q: nextSearch.trim() || undefined,
        courseId: nextCourse || undefined,
        page: nextPage,
        limit
      });
      setPurchases(Array.isArray(data?.purchases) ? data.purchases : []);
      setTotal(Number(data?.total) || 0);
      setPage(Number(data?.page) || nextPage);
    } catch (err: any) {
      onAlert('error', err?.message || 'Failed to load purchases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPurchases(1, searchText, courseFilter);
    // Load once when the tab mounts; later searches are explicit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prefillGrant = (row: CoursePurchaseRow) => {
    const course = courses.find((item) => item._id === row.courseMongoId || item.courseId === row.courseId);
    setGrantForm({
      identifier: row.email || row.mobile || '',
      courseId: course?.courseId || row.courseId || row.courseMongoId,
      validityMonths: course?.validityMonths || 6,
      razorpayPaymentId: row.razorpayPaymentId || '',
      grantNote: ''
    });
    setShowGrantForm(true);
  };

  const handleCourseSelect = (courseId: string) => {
    const course = courses.find((item) => item.courseId === courseId || item._id === courseId);
    setGrantForm((prev) => ({
      ...prev,
      courseId,
      validityMonths: course?.validityMonths || prev.validityMonths
    }));
  };

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantForm.identifier.trim() || !grantForm.courseId) {
      onAlert('error', 'Student email/mobile and a course are required');
      return;
    }
    if (!grantForm.razorpayPaymentId.trim() && grantForm.grantNote.trim().length < 8) {
      onAlert('error', 'Add a Razorpay payment ID or a short grant note');
      return;
    }
    if (!window.confirm('Grant this course without charging again? Live and legacy buyers will not be changed.')) {
      return;
    }

    try {
      setGranting(true);
      const result = await courseService.grantCourseAccess({
        identifier: grantForm.identifier.trim(),
        courseId: grantForm.courseId,
        validityMonths: Number(grantForm.validityMonths) || undefined,
        razorpayPaymentId: grantForm.razorpayPaymentId.trim() || undefined,
        grantNote: grantForm.grantNote.trim() || undefined
      });
      onAlert('success', result.message || 'Access updated');
      setShowGrantForm(false);
      await loadPurchases(1, searchText, courseFilter);
    } catch (err: any) {
      onAlert('error', err?.message || 'Failed to grant access');
    } finally {
      setGranting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="course-coupon-dept-container">
      <div className="cc-fixed-filter-bar">
        <div className="cc-filter-bar-left" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'nowrap' }}>
          <div className="cc-search-wrap" style={{ flexShrink: 0 }}>
            <FontAwesomeIcon icon={faSearch} className="cc-search-icon" />
            <input
              type="text"
              placeholder="Search email, mobile, name, or payment ID..."
              className="cc-search-input"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') loadPurchases(1, searchText, courseFilter);
              }}
              style={{ minWidth: '260px' }}
            />
          </div>

          <select
            className="cc-select-filter"
            value={courseFilter}
            onChange={(e) => {
              const value = e.target.value;
              setCourseFilter(value);
              loadPurchases(1, searchText, value);
            }}
          >
            <option value="">All courses</option>
            {courses.map((course) => (
              <option key={course._id} value={course.courseId}>{course.title}</option>
            ))}
          </select>

          <button type="button" className="cc-secondary-btn" onClick={() => loadPurchases(1, searchText, courseFilter)}>
            Search
          </button>
        </div>

        <div className="cc-filter-bar-right">
          <button
            type="button"
            className="cc-primary-btn"
            onClick={() => setShowGrantForm((open) => !open)}
          >
            <FontAwesomeIcon icon={faUnlock} />
            <span>{showGrantForm ? 'Close Grant' : 'Grant Access'}</span>
          </button>
        </div>
      </div>

      {showGrantForm && (
        <div className="cc-form-container">
          <div className="cc-form-header">
            <div className="cc-form-title">
              <FontAwesomeIcon icon={faUnlock} />
              <span>Grant one course without a second payment</span>
            </div>
          </div>
          <p className="cc-grant-hint">
            Use this when Razorpay captured payment but the course stayed locked. Live and legacy lifetime buyers are left unchanged.
          </p>
          <form onSubmit={handleGrant}>
            <div className="cc-form-grid">
              <div className="cc-form-group">
                <label>Student email or mobile *</label>
                <input
                  type="text"
                  value={grantForm.identifier}
                  onChange={(e) => setGrantForm((prev) => ({ ...prev, identifier: e.target.value }))}
                  placeholder="login email or mobile"
                  required
                />
              </div>
              <div className="cc-form-group">
                <label>Course *</label>
                <select
                  value={grantForm.courseId}
                  onChange={(e) => handleCourseSelect(e.target.value)}
                  required
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course.courseId}>{course.title}</option>
                  ))}
                  {grantForm.courseId && !courses.some((course) => course.courseId === grantForm.courseId || course._id === grantForm.courseId) && (
                    <option value={grantForm.courseId}>{grantForm.courseId}</option>
                  )}
                </select>
              </div>
              <div className="cc-form-group">
                <label>Validity (months)</label>
                <input
                  type="number"
                  min={1}
                  max={36}
                  value={grantForm.validityMonths}
                  onChange={(e) => setGrantForm((prev) => ({ ...prev, validityMonths: Number(e.target.value) }))}
                />
              </div>
              <div className="cc-form-group">
                <label>Razorpay payment ID</label>
                <input
                  type="text"
                  value={grantForm.razorpayPaymentId}
                  onChange={(e) => setGrantForm((prev) => ({ ...prev, razorpayPaymentId: e.target.value }))}
                  placeholder="pay_..."
                />
              </div>
              <div className="cc-form-group cc-form-span">
                <label>Grant note (required if there is no payment ID)</label>
                <input
                  type="text"
                  maxLength={200}
                  value={grantForm.grantNote}
                  onChange={(e) => setGrantForm((prev) => ({ ...prev, grantNote: e.target.value }))}
                  placeholder="Why access is being granted"
                />
              </div>
            </div>
            <div className="cc-form-actions">
              <button type="submit" className="cc-primary-btn" disabled={granting}>
                <FontAwesomeIcon icon={faUnlock} />
                <span>{granting ? 'Granting...' : 'Confirm grant'}</span>
              </button>
              <button type="button" className="cc-secondary-btn" onClick={() => setShowGrantForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="cc-content-card">
        <div className="cc-table-wrap">
          <table className="cc-data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Paid</th>
                <th>Purchased</th>
                <th>Validity</th>
                <th>Status</th>
                <th>Payment ID</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((row) => (
                <tr key={`${row.userId}-${row.courseMongoId}`}>
                  <td>
                    <div className="cc-item-text">
                      <span className="cc-item-name">{row.name || '—'}</span>
                      <span className="cc-item-id">{row.email || row.mobile || row.userId}</span>
                    </div>
                  </td>
                  <td>
                    <div className="cc-item-text">
                      <span className="cc-item-name">{row.courseTitle}</span>
                      <span className="cc-item-id">{row.courseId || row.courseMongoId}</span>
                    </div>
                  </td>
                  <td>{formatPrice(row.amountPaid)}</td>
                  <td>{formatDate(row.purchasedAt)}</td>
                  <td>{row.status === 'legacy' ? 'No expiry' : formatDate(row.expiresAt)}</td>
                  <td>
                    <span className={`cc-status-pill ${row.status}`}>{STATUS_LABEL[row.status]}</span>
                  </td>
                  <td className="cc-item-id">{row.razorpayPaymentId || '—'}</td>
                  <td style={{ textAlign: 'right' }}>
                    {row.status === 'expired' ? (
                      <button type="button" className="cc-secondary-btn" onClick={() => prefillGrant(row)}>
                        Grant
                      </button>
                    ) : (
                      <span className="cc-item-id">Has access</span>
                    )}
                  </td>
                </tr>
              ))}
              {purchases.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                    {loading ? 'Loading purchases...' : 'No purchases found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="cc-purchase-pager">
          <span>{total} purchase{total === 1 ? '' : 's'}</span>
          <div className="cc-action-group">
            <button
              type="button"
              className="cc-action-btn"
              disabled={page <= 1 || loading}
              onClick={() => loadPurchases(page - 1, searchText, courseFilter)}
              aria-label="Previous page"
            >
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>
            <span className="cc-item-id">Page {page} of {totalPages}</span>
            <button
              type="button"
              className="cc-action-btn"
              disabled={page >= totalPages || loading}
              onClick={() => loadPurchases(page + 1, searchText, courseFilter)}
              aria-label="Next page"
            >
              <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePurchasesPanel;

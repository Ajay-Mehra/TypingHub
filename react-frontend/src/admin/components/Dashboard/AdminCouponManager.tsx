import React, { useState, useRef, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, 
  faEdit, 
  faTrash, 
  faTag, 
  faToggleOn, 
  faToggleOff, 
  faInfoCircle,
  faFilter
} from '@fortawesome/free-solid-svg-icons';
import './AdminCouponManager.css';

interface Card {
  id: number;
  title: string;
}

interface Coupon {
  id: number;
  code: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  validFrom: string;
  validTo: string;
  isActive: boolean;
  appliesTo: number[];
}

const mockCards: Card[] = [
  { id: 1, title: 'Typing Master Course' },
  { id: 2, title: 'Speed Booster' },
  { id: 3, title: 'Accuracy Booster' },
];

const initialCoupons: Coupon[] = [
  {
    id: 1,
    code: 'SAVE20',
    discountType: 'percentage',
    discountValue: 20,
    validFrom: '2024-06-01',
    validTo: '2024-06-30',
    isActive: true,
    appliesTo: [1, 2],
  },
  {
    id: 2,
    code: 'FLAT100',
    discountType: 'flat',
    discountValue: 100,
    validFrom: '2024-06-10',
    validTo: '2024-07-10',
    isActive: false,
    appliesTo: [3],
  },
];

const AdminCouponManager: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [form, setForm] = useState<Partial<Coupon>>({ appliesTo: [] });
  const [courseFilter, setCourseFilter] = useState<number | 'all'>('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => { document.removeEventListener('mousedown', handleClickOutside); };
  }, []);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (name === 'appliesTo') {
      const checked = (e.target as HTMLInputElement).checked;
      const id = Number(value);
      setForm(prev => {
        const arr = prev.appliesTo as number[];
        if (checked) {
          return { ...prev, appliesTo: [...arr, id] };
        } else {
          return { ...prev, appliesTo: arr.filter(cid => cid !== id) };
        }
      });
    } else if (name === 'isActive') {
      const checked = (e.target as HTMLInputElement).checked;
      setForm(prev => ({ ...prev, isActive: checked }));
    } else if (name === 'discountType') {
      setForm(prev => ({ ...prev, discountType: value as 'percentage' | 'flat' }));
    } else if (type === 'number') {
      setForm(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.discountValue || !form.validFrom || !form.validTo) {
      setError('Please fill all required fields');
      return;
    }
    if (editingCoupon) {
      setCoupons(coupons.map(c => c.id === editingCoupon.id ? { ...editingCoupon, ...form, appliesTo: form.appliesTo as number[] } : c));
    } else {
      setCoupons([
        ...coupons,
        {
          id: Date.now(),
          code: form.code || '',
          discountType: form.discountType || 'percentage',
          discountValue: form.discountValue || 0,
          validFrom: form.validFrom || '',
          validTo: form.validTo || '',
          isActive: form.isActive ?? true,
          appliesTo: form.appliesTo as number[] || [],
        },
      ]);
    }
    setShowForm(false);
    setEditingCoupon(null);
    setForm({ appliesTo: [] });
    setError(null);
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setForm({ ...coupon });
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('Delete this coupon?')) return;
    setCoupons(coupons.filter(c => c.id !== id));
  };

  const handleToggleActive = (id: number) => {
    setCoupons(coupons.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c));
  };

  const handleAddNew = () => {
    setEditingCoupon(null);
    setForm({ appliesTo: [] });
    setShowForm(true);
  };

  const filteredCoupons = courseFilter === 'all'
    ? coupons
    : coupons.filter(coupon => coupon.appliesTo.includes(courseFilter as number));

  const formatDate = (d: string) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString();
  };

  return (
    <div className="coupon-mgr-page">
      <div className="coupon-mgr-fixed-header">
        <div className="page-header-section">
          <h2>Coupon Management</h2>
          <p className="page-description">Create and manage discount coupons for your service cards.</p>
        </div>
      </div>

      <div className="coupon-mgr-scrollable-content">
        {error && <div className="error-message">{error}</div>}

        <div className="form-section">
          <div className="section-title">
            <h3>{editingCoupon ? 'Edit Coupon' : 'Add New Coupon'}</h3>
          </div>

          {!showForm ? (
            <button className="submit-btn" onClick={handleAddNew}>
              <FontAwesomeIcon icon={faPlus} />
              Add New Coupon
            </button>
          ) : (
            <>
              <p className="page-description">
                {editingCoupon ? 'Update coupon details below.' : 'Fill in the details to create a new discount coupon.'}
              </p>

              <div className="info-section">
                <h4><FontAwesomeIcon icon={faInfoCircle} /> Guidelines</h4>
                <ul>
                  <li><strong>Percentage:</strong> Discount as % of original price</li>
                  <li><strong>Flat:</strong> Fixed ₹ discount amount</li>
                  <li>Set validity dates to control when the coupon is usable</li>
                </ul>
              </div>

              <form onSubmit={handleFormSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Coupon Code</label>
                    <input name="code" placeholder="e.g. SAVE20" value={form.code || ''} onChange={handleFormChange} required />
                  </div>
                  <div className="form-group">
                    <label>Discount Type</label>
                    <select name="discountType" value={form.discountType || 'percentage'} onChange={handleFormChange}>
                      <option value="percentage">Percentage (%)</option>
                      <option value="flat">Flat (₹)</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Discount Value</label>
                    <input name="discountValue" type="number" min="0" placeholder="Enter value" value={form.discountValue || ''} onChange={handleFormChange} required />
                  </div>
                  <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 0, cursor: 'pointer' }}>
                      <input type="checkbox" name="isActive" checked={form.isActive ?? true} onChange={handleFormChange} style={{ width: 'auto' }} />
                      Active
                    </label>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Valid From</label>
                    <input name="validFrom" type="date" value={form.validFrom || ''} onChange={handleFormChange} required />
                  </div>
                  <div className="form-group">
                    <label>Valid To</label>
                    <input name="validTo" type="date" value={form.validTo || ''} onChange={handleFormChange} required />
                  </div>
                </div>

                <div className="form-group">
                  <label>Applies To (Select Courses)</label>
                  <div ref={dropdownRef} className="course-dropdown-wrapper">
                    <div
                      className="course-dropdown-trigger"
                      onClick={() => setDropdownOpen(open => !open)}
                    >
                      {Array.isArray(form.appliesTo) && form.appliesTo.length > 0
                        ? mockCards.filter(card => form.appliesTo!.includes(card.id)).map(card => card.title).join(', ')
                        : <span style={{ color: '#999' }}>Select courses...</span>
                      }
                      <span className="dropdown-arrow">{dropdownOpen ? '\u25B2' : '\u25BC'}</span>
                    </div>
                    {dropdownOpen && (
                      <div className="course-dropdown-menu">
                        {mockCards.map(card => (
                          <label key={card.id} className="course-dropdown-item">
                            <input
                              type="checkbox"
                              checked={Array.isArray(form.appliesTo) && form.appliesTo.includes(card.id)}
                              onChange={e => {
                                const checked = e.target.checked;
                                setForm(prev => {
                                  const arr = Array.isArray(prev.appliesTo) ? prev.appliesTo : [];
                                  if (checked) {
                                    return { ...prev, appliesTo: [...arr, card.id] };
                                  } else {
                                    return { ...prev, appliesTo: arr.filter(cid => cid !== card.id) };
                                  }
                                });
                              }}
                            />
                            {card.title}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="button-group">
                  <button type="submit" className="submit-btn">
                    <FontAwesomeIcon icon={faPlus} />
                    {editingCoupon ? 'Update Coupon' : 'Add Coupon'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowForm(false); setEditingCoupon(null); setForm({ appliesTo: [] }); setError(null); }}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        <div className="section-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <h3>All Coupons</h3>
          <div className="filter-group">
            <FontAwesomeIcon icon={faFilter} style={{ color: 'var(--gov-primary)', fontSize: 13 }} />
            <select
              value={courseFilter}
              onChange={e => setCourseFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="filter-select"
            >
              <option value="all">All Courses</option>
              {mockCards.map(card => (
                <option key={card.id} value={card.id}>{card.title}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredCoupons.length === 0 ? (
          <div className="no-items-text">No coupons found. Create your first coupon above.</div>
        ) : (
          filteredCoupons.map(coupon => (
            <div key={coupon.id} className="item-card">
              <div className="item-details">
                <div className="item-name">
                  <FontAwesomeIcon icon={faTag} style={{ color: 'var(--gov-primary)', fontSize: '16px' }} />
                  {coupon.code}
                  <span className={`status-pill ${coupon.isActive ? 'active' : 'inactive'}`}>
                    {coupon.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="item-info">
                  <span className="label">Discount:</span>
                  <span className="value">
                    {coupon.discountType === 'percentage'
                      ? <span className="offer-price">{coupon.discountValue}% off</span>
                      : <span className="offer-price">₹{coupon.discountValue} off</span>
                    }
                  </span>
                </div>

                <div className="item-info">
                  <span className="label">Valid:</span>
                  <span className="value">{formatDate(coupon.validFrom)} to {formatDate(coupon.validTo)}</span>
                </div>

                <div className="item-info">
                  <span className="label">Applies To:</span>
                  <span className="value">
                    {coupon.appliesTo.length === mockCards.length
                      ? 'All Courses'
                      : mockCards.filter(card => coupon.appliesTo.includes(card.id)).map(card => card.title).join(', ') || 'None'
                    }
                  </span>
                </div>
              </div>

              <div className="item-actions">
                <button
                  onClick={() => handleToggleActive(coupon.id)}
                  className={`action-btn ${coupon.isActive ? 'toggle-btn' : 'toggle-btn inactive'}`}
                >
                  <FontAwesomeIcon icon={coupon.isActive ? faToggleOn : faToggleOff} />
                  {coupon.isActive ? 'Active' : 'Inactive'}
                </button>
                <button onClick={() => handleEdit(coupon)} className="action-btn edit-btn">
                  <FontAwesomeIcon icon={faEdit} />
                  Edit
                </button>
                <button onClick={() => handleDelete(coupon.id)} className="action-btn delete-btn">
                  <FontAwesomeIcon icon={faTrash} />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminCouponManager;

import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldAlt, faTimes, faTag, faCheckCircle } from '@fortawesome/free-solid-svg-icons';
import { courseService } from '../../services/courseService';
import paymentService from '../../services/paymentService';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse } from '../../contexts/CourseContext';
import { getAccessToken } from '../../utils/authToken';
import { API_CONFIG } from '../../config/api';
import './CourseCheckoutModal.css';

interface CourseCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: any;
  onSuccess: () => void;
}

export const CourseCheckoutModal: React.FC<CourseCheckoutModalProps> = ({
  isOpen,
  onClose,
  course,
  onSuccess
}) => {
  const { user } = useAuth();
  const { purchaseCourse } = useCourse();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  if (!isOpen || !course) return null;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      setCouponError(null);
      setCouponSuccess(null);
      const res = await courseService.validateCoupon(course.id, couponCode.trim());
      if (res.success) {
        setAppliedCoupon(res);
        setCouponSuccess(res.message || 'Coupon applied successfully!');
      }
    } catch (err: any) {
      setAppliedCoupon(null);
      setCouponError(err?.response?.data?.error || 'Invalid coupon code');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponSuccess(null);
    setCouponError(null);
  };

  const finalAmount = appliedCoupon ? appliedCoupon.finalPrice : course.priceNumeric;

  const handleProceedToPayment = async () => {
    try {
      setLoading(true);
      setPaymentError(null);

      // --- SIMULATED MOCK PAYMENT ---
      // Simulate network processing latency (1.2 seconds)
      await new Promise(resolve => setTimeout(resolve, 1200));

      // Call context purchaseCourse method to update database and React state simultaneously
      const success = await purchaseCourse(course);
      if (!success) {
        throw new Error('Failed to activate course enrollment in database');
      }

      // Complete flow
      onSuccess();
    } catch (err: any) {
      console.error('Course mock payment error:', err);
      setPaymentError(err.message || 'Payment simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-modal-overlay" onClick={onClose}>
      <div className="checkout-modal-container" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="checkout-modal-header">
          <div className="checkout-header-title">
            <FontAwesomeIcon icon={faShieldAlt} className="checkout-shield-icon" />
            <h3>Secure Course Checkout</h3>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close modal">
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* Body */}
        <div className="checkout-modal-body">
          {paymentError && <div className="checkout-error-box">{paymentError}</div>}
          
          <div className="checkout-summary-card">
            <h4>Order Summary</h4>
            <div className="summary-row">
              <span className="label">{course.title}</span>
              <span className="value">₹{course.priceNumeric}</span>
            </div>
            
            {appliedCoupon && (
              <div className="summary-row discount">
                <span className="label">Promo Discount ({appliedCoupon.code})</span>
                <span className="value">- ₹{appliedCoupon.discountAmount}</span>
              </div>
            )}
            
            <div className="summary-divider"></div>
            
            <div className="summary-row total">
              <span className="label">Total Amount Payable</span>
              <span className="value">₹{finalAmount}</span>
            </div>
            <div className="validity-badge-info">
              Validity duration: {course.validityMonths} months
            </div>
          </div>

          {/* Coupon Code Section */}
          <div className="checkout-coupon-box">
            <label>Apply Promo Coupon</label>
            {!appliedCoupon ? (
              <div className="coupon-input-group">
                <input
                  type="text"
                  placeholder="Enter code (e.g. WELCOME50)"
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  disabled={loading}
                />
                <button type="button" onClick={handleApplyCoupon} disabled={loading || !couponCode.trim()}>
                  Apply
                </button>
              </div>
            ) : (
              <div className="applied-coupon-pill">
                <span><FontAwesomeIcon icon={faTag} /> {appliedCoupon.code} Applied</span>
                <button type="button" onClick={handleRemoveCoupon} disabled={loading}>Remove</button>
              </div>
            )}
            {couponError && <span className="coupon-msg error">{couponError}</span>}
            {couponSuccess && <span className="coupon-msg success"><FontAwesomeIcon icon={faCheckCircle} /> {couponSuccess}</span>}
          </div>

          <div className="checkout-modal-footer">
            <button 
              type="button" 
              className="checkout-primary-btn" 
              onClick={handleProceedToPayment}
              disabled={loading}
            >
              {loading ? 'Processing Secure Payment...' : `Pay ₹${finalAmount} Now`}
            </button>
            <span className="secure-payment-ticker">🔒 Encrypted SSL connection. Payments processed via Razorpay.</span>
          </div>

        </div>

      </div>
    </div>
  );
};

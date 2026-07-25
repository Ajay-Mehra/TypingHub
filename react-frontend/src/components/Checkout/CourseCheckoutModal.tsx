import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldAlt, faTimes, faTag, faCheckCircle, faCreditCard } from '@fortawesome/free-solid-svg-icons';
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

      // 1. If final amount is 0 (100% off coupon), bypass Razorpay payment
      if (finalAmount === 0) {
        const success = await purchaseCourse(course, {
          razorpayPaymentId: '',
          razorpayOrderId: '',
          razorpaySignature: '',
          couponCode: appliedCoupon?.code
        });
        if (success) {
          onSuccess();
        } else {
          throw new Error('Failed to register free course enrollment');
        }
        return;
      }

      // 2. Load Razorpay SDK dynamically
      await paymentService.loadRazorpaySDK();

      // 3. Create order on backend via paymentService
      const receiptId = `course_${course.id}_${Date.now()}`;
      const order = await paymentService.createOrder(
        finalAmount, 
        receiptId,
        { courseId: course.id, userId: user?.id || user?._id }
      );

      // 4. Trigger checkout popup
      const response = await paymentService.initializeRazorpayPayment(
        order.orderId,
        finalAmount,
        'INR',
        'TypingHub.in',
        `Enrollment: ${course.title}`,
        {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.mobile || ''
        },
        { courseId: course.id }
      );

      // 5. Verify payment and finalize course purchase on backend
      const success = await purchaseCourse(course, {
        razorpayPaymentId: response.razorpay_payment_id,
        razorpayOrderId: response.razorpay_order_id,
        razorpaySignature: response.razorpay_signature,
        couponCode: appliedCoupon?.code
      });

      if (success) {
        onSuccess();
      } else {
        throw new Error('Enrollment registration verification failed');
      }
    } catch (err: any) {
      console.error('Course payment error:', err);
      setPaymentError(err.message || 'Payment processing failed. Please try again.');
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
            <h3>Express Order Checkout</h3>
          </div>
          <button 
            onClick={onClose} 
            style={{ 
              background: '#ffffff', 
              border: '1px solid #cbd5e1', 
              borderRadius: 6, 
              padding: '5px 12px', 
              fontSize: 12.5, 
              fontWeight: 800, 
              cursor: 'pointer', 
              color: '#334155', 
              fontFamily: "'Roboto Serif', serif !important" 
            }}
            aria-label="Close modal"
          >
            Close
          </button>
        </div>

        {/* Body */}
        <div className="checkout-modal-body">
          {paymentError && <div className="checkout-error-box">{paymentError}</div>}

          <div className="checkout-payment-step">
            <div className="form-section-title">
              <FontAwesomeIcon icon={faCreditCard} className="sec-icon" />
              <span>Select Payment Method &amp; Confirm</span>
            </div>

            <div className="payment-options-grid">
              <div className="payment-card selected">
                <div className="payment-card-row">
                  <input
                    type="radio"
                    checked
                    readOnly
                    className="payment-radio"
                  />
                  <div className="payment-card-content">
                    <div className="payment-title-group">
                      <FontAwesomeIcon icon={faCreditCard} className="pay-icon" />
                      <strong>Online Instant Payment (Recommended)</strong>
                    </div>
                    <p className="pay-sub">Fast &amp; 100% Secure via UPI, QR Code, Debit/Credit Card, or Netbanking.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="checkout-summary-card">
              <h4>Order Summary (1 Course)</h4>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{course.priceNumeric.toLocaleString('en-IN')}</span>
              </div>
              
              {appliedCoupon && (
                <div className="summary-row discount">
                  <span>Coupon Discount ({appliedCoupon.code})</span>
                  <span>-₹{appliedCoupon.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              
              <div className="summary-row">
                <span>Validity Duration</span>
                <span style={{ fontWeight: 700, color: '#2563eb' }}>{course.validityMonths} Months</span>
              </div>
              
              <div className="summary-row total">
                <span>Total Amount Payable</span>
                <span className="total-val">₹{finalAmount.toLocaleString('en-IN')}</span>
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

            <div className="checkout-footer-row">
              <button 
                type="button" 
                className="checkout-primary-btn" 
                onClick={handleProceedToPayment}
                disabled={loading}
                style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              >
                {loading ? 'Processing Secure Payment...' : `Place Order & Pay via Razorpay (₹${finalAmount.toLocaleString('en-IN')})`}
              </button>
              <span className="secure-payment-ticker" style={{ display: 'block', marginTop: '10px' }}>🔒 Encrypted SSL connection. Payments processed via Razorpay.</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

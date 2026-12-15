import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldAlt, faTimes, faTag, faCheckCircle, faCreditCard } from '@fortawesome/free-solid-svg-icons';
import { courseService, Coupon } from '../../services/courseService';
import paymentService from '../../services/paymentService';
import { useAuth } from '../../contexts/AuthContext';
import { useCourse, PurchaseOutcome } from '../../contexts/CourseContext';
import { ALL_ACCESS_COURSE_ID, accessEndAfterPurchase, formatLongDate, formatMonthsLabel } from '../../utils/coursePlans';
import { trackEvent } from '../../utils/analytics';
import './CourseCheckoutModal.css';

const checkoutItem = (course: any, price: number) => ({
  item_id: String(course.id || ''),
  item_name: String(course.title || course.id || ''),
  item_category: course.category ? String(course.category) : undefined,
  price,
  quantity: 1
});

// Only the course reached from the report link gets credit. A selected
// promotion and a coupon actually redeemed at checkout are separate facts.
const reportSource = (state: any, id: string) => {
  const offer = state?.reportOffer;
  if (!offer || offer.courseId !== id || !Number.isFinite(offer.shownAt) ||
      typeof offer.promotionId !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(offer.promotionId)) return {};
  const age = Date.now() - offer.shownAt;
  if (age < 0 || age > 30 * 60 * 1000) return {};
  return { promotion_id: offer.promotionId, creative_slot: 'report_sheet' };
};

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
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const openedCourse = useRef<string | undefined>(undefined);
  const source = useRef<ReturnType<typeof reportSource>>({});
  const { purchaseCourse, getCourseAccess, isCoursePurchased, purchasesLoaded, refreshPurchases } = useCourse();
  // Server refusal (409 ALREADY_OWNED) for this opening.
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null);
  // True while a payment or enrolment is being completed.
  const processingRef = useRef(false);
  // Whether the course was already open when the checkout opened (an early
  // renewal). Only access that appears AFTER opening closes the checkout.
  const ownedAtOpenRef = useRef(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [fetchingCoupons, setFetchingCoupons] = useState(false);

  // Fetch active coupons matching this course or global
  useEffect(() => {
    const fetchActiveCoupons = async () => {
      try {
        setFetchingCoupons(true);
        const active = await courseService.getActiveCoupons(course.id);
        setAvailableCoupons(active || []);
      } catch (err) {
        console.error('Error fetching active coupons:', err);
      } finally {
        setFetchingCoupons(false);
      }
    };
    
    if (isOpen && course) {
      fetchActiveCoupons();
    }
  }, [isOpen, course]);

  // begin_checkout once per opening, at the catalog price shown.
  const courseKey = course?.id;

  useEffect(() => {
    if (!isOpen || !courseKey) return;
    setBlockedMessage(null);
    setPaymentError(null);
    ownedAtOpenRef.current = purchasesLoaded ? isCoursePurchased(courseKey) : false;
    // Recorded once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, courseKey]);

  // Purchases that finish loading after the checkout opened (sign-in, another
  // tab, the webhook) can show the course is already open: close then.
  const ownedNow = Boolean(courseKey) && purchasesLoaded && isCoursePurchased(courseKey);
  useEffect(() => {
    if (isOpen && ownedNow && !ownedAtOpenRef.current && !processingRef.current) onClose();
  }, [isOpen, ownedNow, onClose]);
  useEffect(() => {
    if (!isOpen || !courseKey) {
      openedCourse.current = undefined;
      return;
    }
    if (openedCourse.current === courseKey) return;
    openedCourse.current = courseKey;
    source.current = reportSource(location.state, courseKey);
    const price = Number(course.priceNumeric) || 0;
    trackEvent('begin_checkout', {
      ...source.current,
      currency: 'INR',
      value: price,
      course_id: String(course.id || ''),
      items: [{ ...checkoutItem(course, price), ...source.current }]
    });
    // Keyed on the course id so a re-render with a new object is not a new checkout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, courseKey]);

  if (!isOpen || !course) return null;

  // What the buyer already has. A course the live All Courses Access pass
  // opens cannot be bought again here; a live course of its own is extended
  // after its current end date (the server grants it the same way).
  const access = getCourseAccess(course.id);
  const months = Number(course.validityMonths) || 12;
  const coveredByPass = access.status === 'live' && access.source === 'pass';
  const renewing = access.status === 'live' && access.source === 'direct';
  const accessEnd = accessEndAfterPurchase(months, renewing ? access.expiryDate : null);
  const adminBlocked = isAdmin || access.status === 'admin';
  const purchaseBlocked = adminBlocked || coveredByPass || Boolean(blockedMessage);
  const infoMessage = adminBlocked
    ? 'Admin preview: progress, certificates and purchases are for student accounts only. Sign in with a student account to buy this course.'
    : blockedMessage
      ? blockedMessage
      : coveredByPass
        ? `You already have access${access.expiryDate ? ` until ${formatLongDate(access.expiryDate)}` : ''} (via All Courses Access).`
        : renewing && access.expiryDate
          ? `You have access until ${formatLongDate(access.expiryDate)}. This extends your access to ${formatLongDate(accessEnd)}.`
          : null;

  const handleApplyCoupon = async (codeParam?: string | React.MouseEvent) => {
    const actualCode = (codeParam && typeof codeParam === 'string') ? codeParam : couponCode;
    const codeToApply = actualCode.trim().toUpperCase();
    if (!codeToApply) return;
    try {
      setLoading(true);
      setCouponError(null);
      setCouponSuccess(null);
      const res = await courseService.validateCoupon(course.id, codeToApply);
      if (res.success) {
        setAppliedCoupon(res);
        setCouponSuccess(res.message || 'Coupon applied successfully!');
        if (typeof codeParam === 'string') {
          setCouponCode(codeParam);
        }
      }
    } catch (err: any) {
      setAppliedCoupon(null);
      setCouponError(err?.response?.data?.error || err?.message || 'Invalid coupon code');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponSuccess(null);
    setCouponError(null);
  };

  const finalAmount = appliedCoupon ? appliedCoupon.finalPrice : course.priceNumeric;

  const closeCheckout = () => {
    if (!processingRef.current) trackEvent('checkout_closed', { course_id: courseKey, ...source.current });
    onClose();
  };

  // Turns a purchase result into the next step: close on success, explain a
  // payment that is still being confirmed, show the server's reason otherwise.
  const settle = (outcome: PurchaseOutcome, origin: ReturnType<typeof reportSource>): boolean => {
    if (outcome.ok) return true;
    if ('pending' in outcome && outcome.pending) {
      trackEvent('verification_pending', { course_id: courseKey, ...origin });
      // The shared purchase message explains it and updates when access appears.
      onClose();
      return false;
    }
    if (outcome.status === 409) void refreshPurchases();
    throw new Error(outcome.message);
  };

  const handleProceedToPayment = async () => {
    if (purchaseBlocked) return;
    const origin = source.current;
    const context = { course_id: courseKey, ...origin };
    let step = 'enrolment';
    processingRef.current = true;
    try {
      setLoading(true);
      setPaymentError(null);

      // 1. If final amount is 0 (100% off coupon), bypass Razorpay payment
      if (finalAmount === 0) {
        const outcome = await purchaseCourse(course, {
          razorpayPaymentId: '',
          razorpayOrderId: '',
          razorpaySignature: '',
          couponCode: appliedCoupon?.code
        });
        if (settle(outcome, origin)) onSuccess();
        return;
      }

      // 2. Load Razorpay SDK dynamically
      step = 'sdk';
      await paymentService.loadRazorpaySDK();

      // 3. Create the COURSE order on the backend. This must be the course
      //    endpoint, not /payment/create-order — that one prices against the
      //    competition entry fee, so buyers were charged the wrong amount and
      //    enrolment then failed its server-side amount check.
      let order;
      step = 'order';
      try {
        order = await paymentService.createCourseOrder(course.id, appliedCoupon?.code);
      } catch (orderErr: any) {
        if (orderErr?.code === 'ALREADY_OWNED') {
          trackEvent('checkout_blocked', context);
          // The server knows of access this page has not loaded yet.
          setBlockedMessage(orderErr.message);
          void refreshPurchases();
          return;
        }
        throw orderErr;
      }

      // The server may decide the course is free (100% coupon) even if the UI
      // computed a non-zero amount; honour the server's decision.
      if (order.free) {
        step = 'enrolment';
        const outcome = await purchaseCourse(course, {
          razorpayPaymentId: '',
          razorpayOrderId: '',
          razorpaySignature: '',
          couponCode: appliedCoupon?.code
        });
        if (settle(outcome, origin)) onSuccess();
        return;
      }

      // 4. Trigger checkout popup using the server-computed amount and key.
      step = 'gateway';
      trackEvent('payment_started', context);
      const response = await paymentService.openCheckout({
        keyId: order.keyId,
        orderId: order.razorpayOrderId as string,
        amountInPaise: order.amountInPaise,
        currency: order.currency || 'INR',
        name: 'TypingHub.in',
        description: `Enrollment: ${course.title}`,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.mobile || ''
        },
        notes: { courseId: course.id }
      });

      // 5. Verify payment and finalize course purchase on backend (retried
      //    on a server or network error; see CourseContext.purchaseCourse).
      step = 'verification';
      const outcome = await purchaseCourse(course, {
        razorpayPaymentId: response.razorpay_payment_id,
        razorpayOrderId: response.razorpay_order_id,
        razorpaySignature: response.razorpay_signature,
        couponCode: appliedCoupon?.code
      });

      if (settle(outcome, origin)) {
        // Only now: the server has verified the Razorpay signature and amount.
        const paid = Number(order.amountInPaise) / 100;
        trackEvent('purchase', {
          ...context,
          transaction_id: response.razorpay_payment_id,
          value: paid,
          currency: order.currency || 'INR',
          coupon: appliedCoupon?.code,
          items: [{ ...checkoutItem(course, paid), ...origin, coupon: appliedCoupon?.code }]
        });
        step = 'completed';
        onSuccess();
      }
    } catch (err: any) {
      if (step === 'gateway' && err?.message === 'Payment cancelled') {
        trackEvent('payment_cancelled', context);
      } else if (step !== 'completed') {
        trackEvent('checkout_error', { ...context, checkout_step: step });
      }
      console.error('Course payment error:', err);
      setPaymentError(err.message || 'Payment processing failed. Please try again.');
    } finally {
      processingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="checkout-modal-overlay" onClick={closeCheckout}>
      <div className="checkout-modal-container" onClick={e => e.stopPropagation()}>
        
        {/* Header */}
        <div className="checkout-modal-header">
          <div className="checkout-header-title">
            <FontAwesomeIcon icon={faShieldAlt} className="checkout-shield-icon" />
            <h3>Express Order Checkout</h3>
          </div>
          <button 
            onClick={closeCheckout}
            style={{ 
              background: '#ffffff', 
              border: '1px solid #cbd5e1', 
              borderRadius: 6, 
              padding: '5px 12px', 
              fontSize: 12.5, 
              fontWeight: 800, 
              cursor: 'pointer', 
              color: '#334155', 
              fontFamily: "inherit" 
            }}
            aria-label="Close modal"
          >
            Close
          </button>
        </div>

        {/* Body */}
        <div className="checkout-modal-body">
          {infoMessage && <div className="checkout-info-box" role="status">{infoMessage}</div>}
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
                <span style={{ fontWeight: 700, color: '#2563eb' }}>
                  {`${formatMonthsLabel(months)} (until ${formatLongDate(accessEnd)})`}
                </span>
              </div>
              
              <div className="summary-row total">
                <span>Total Amount Payable</span>
                <span className="total-val">₹{finalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Coupon Code Section */}
            <div className="checkout-coupon-box">
              <label>Have a coupon code?</label>
              {!appliedCoupon ? (
                <div className="coupon-input-group">
                  <input
                    type="text"
                    placeholder="Enter code (e.g. WELCOME50)"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    disabled={loading}
                  />
                  <button type="button" onClick={() => handleApplyCoupon()} disabled={loading || !couponCode.trim()}>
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

              {/* Render Clickable Available Coupons */}
              {!appliedCoupon && !fetchingCoupons && availableCoupons.length > 0 && (
                <div className="available-coupons-list">
                  <span className="available-title">Available Coupons:</span>
                  <div className="coupon-tags-grid">
                    {availableCoupons.map((coupon) => (
                      <div 
                        key={coupon._id} 
                        className="available-coupon-tag"
                        onClick={() => handleApplyCoupon(coupon.code)}
                        title="Click to apply coupon"
                      >
                        <div className="coupon-tag-header">
                          <FontAwesomeIcon icon={faTag} className="tag-icon" />
                          <span className="coupon-code-lbl">{coupon.code}</span>
                        </div>
                        <div className="coupon-tag-value">
                          {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="checkout-footer-row">
              <button 
                type="button" 
                className="checkout-primary-btn" 
                onClick={handleProceedToPayment}
                disabled={loading || purchaseBlocked}
                style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              >
                {loading
                  ? 'Processing Secure Payment...'
                  : purchaseBlocked
                    ? (coveredByPass && course.id !== ALL_ACCESS_COURSE_ID ? 'Already included in your pass' : 'Not available for this account')
                    : `Place Order & Pay via Razorpay (₹${finalAmount.toLocaleString('en-IN')})`}
              </button>
              <span className="secure-payment-ticker" style={{ display: 'block', marginTop: '10px' }}>🔒 Encrypted SSL connection. Payments processed via Razorpay.</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

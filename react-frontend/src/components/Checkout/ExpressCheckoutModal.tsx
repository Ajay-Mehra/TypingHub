import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShieldAlt, faCheckCircle,
  faMapMarkerAlt, faPhone, faUser, faCreditCard,
  faMoneyBillWave, faArrowLeft, faEnvelope
} from '@fortawesome/free-solid-svg-icons';
import { orderAPI } from '../../services/api';
import { getAccessToken } from '../../utils/authToken';
import './ExpressCheckoutModal.css';

interface CartItem {
  product: any;
  quantity: number;
}

interface ExpressCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  /**
   * Fired once the order exists on the server.
   * `paid` distinguishes a completed purchase from an order that was created
   * but whose payment failed, was cancelled, or could not be started — the
   * caller must not claim success for the latter.
   */
  onOrderSuccess: (order: any, paid: boolean) => void;
}

export const ExpressCheckoutModal: React.FC<ExpressCheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  subtotal,
  discount,
  couponCode = '',
  onOrderSuccess
}) => {
  const [step, setStep] = useState<'address' | 'payment' | 'success'>('address');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Store Configuration (COD Fraud Prevention Status)
  const [enableCOD, setEnableCOD] = useState(true);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(499);
  const [flatShippingFee, setFlatShippingFee] = useState(50);

  // Address Form State
  const [addressData, setAddressData] = useState({
    fullName: '',
    email: '',
    mobile: '',
    alternateMobile: '',
    pincode: '',
    addressLine: '',
    landmark: '',
    city: '',
    state: ''
  });

  // Payment Selection State
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'ONLINE'>('ONLINE');
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);

  // Fetch Store Config (COD Enabled/Disabled) on Mount
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        let resp: any;
        if (orderAPI && typeof orderAPI.getStoreConfig === 'function') {
          resp = await orderAPI.getStoreConfig();
        } else {
          const response = await fetch('/api/orders/config');
          resp = await response.json();
        }

        if (resp.success && resp.config) {
          setEnableCOD(Boolean(resp.config.enableCOD));
          // 0 is a real setting (always free / no fee), not "missing".
          const threshold = Number(resp.config.freeShippingThreshold);
          const fee = Number(resp.config.flatShippingFee);
          setFreeShippingThreshold(Number.isFinite(threshold) ? threshold : 499);
          setFlatShippingFee(Number.isFinite(fee) ? fee : 50);
          if (!resp.config.enableCOD) {
            setPaymentMethod('ONLINE');
          }
        }
      } catch (err) {
        console.error('Failed to load store config:', err);
      }
    };
    if (isOpen) {
      setStep('address');
      setPlacedOrder(null);
      setError(null);
      setLoading(false);
      fetchConfig();
      // Auto-fill logged in user info if available
      try {
        const stored = localStorage.getItem('user');
        if (stored) {
          const u = JSON.parse(stored);
          setAddressData(prev => ({
            ...prev,
            fullName: prev.fullName || u.name || '',
            email: prev.email || u.email || '',
            mobile: prev.mobile || u.mobile || ''
          }));
        }
      } catch {}
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const shippingFee = subtotal >= freeShippingThreshold ? 0 : flatShippingFee;
  const finalTotal = Math.max(0, subtotal - discount + shippingFee);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setError(null);
    setAddressData(prev => ({ ...prev, [name]: value }));
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressData.fullName.trim()) return setError('Full Name is required');
    if (!/^[6-9]\d{9}$/.test(addressData.mobile.trim())) return setError('Enter a valid 10-digit mobile number');
    if (!/^\d{6}$/.test(addressData.pincode.trim())) return setError('Enter a valid 6-digit pincode');
    if (addressData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(addressData.email.trim())) return setError('Email address is not valid');
    if (!addressData.addressLine.trim()) return setError('Full Address is required');
    if (!addressData.city.trim()) return setError('City is required');
    if (!addressData.state.trim()) return setError('State is required');

    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getAccessToken();

      // Check if we already created an order in this checkout session
      let createdOrder = placedOrder;

      if (!createdOrder) {
        const payload = {
          items: cartItems.map(item => ({
            product: item.product,
            quantity: item.quantity
          })),
          shippingAddress: addressData,
          paymentMethod,
          couponCode,
          discount,
          subtotal
        };

        let resp: any;
        if (orderAPI && typeof orderAPI.createOrder === 'function') {
          resp = await orderAPI.createOrder(payload, token);
        } else {
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (token) headers['Authorization'] = `Bearer ${token}`;
          const response = await fetch('/api/orders', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
          });
          resp = await response.json();
        }

        if (resp.success && resp.order) {
          createdOrder = resp.order;
          setPlacedOrder(createdOrder);
        } else {
          setError(resp.message || 'Failed to place order.');
          setLoading(false);
          return;
        }
      }

      if (paymentMethod === 'ONLINE') {
        // Dynamically load Razorpay SDK if needed
        if (!window.hasOwnProperty('Razorpay')) {
          await new Promise<void>((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve();
            document.body.appendChild(script);
          });
        }

        try {
          const rzpResp = await orderAPI.createRazorpayOrder({
            amount: finalTotal,
            orderId: createdOrder.orderId
          });

          if (rzpResp.success && rzpResp.razorpayOrderId) {
            const options = {
              key: rzpResp.keyId,
              amount: rzpResp.amountInPaise,
              currency: rzpResp.currency || 'INR',
              name: 'TypingHub.in',
              description: `TypeGear Order #${createdOrder.orderId}`,
              image: '/images/Main_LOGO.webp',
              order_id: rzpResp.razorpayOrderId,
              prefill: {
                name: addressData.fullName,
                email: addressData.email || '',
                contact: addressData.mobile
              },
              theme: {
                color: '#2563eb'
              },
              handler: async function (response: any) {
                try {
                  setLoading(true);
                  const verifyResp = await orderAPI.verifyRazorpayPayment({
                    orderId: createdOrder.orderId,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpaySignature: response.razorpay_signature
                  });

                  if (verifyResp.success && verifyResp.order) {
                    setPlacedOrder(verifyResp.order);
                    setStep('success');
                    onOrderSuccess(verifyResp.order, true);
                  } else {
                    // Verification failed: the order exists but is UNPAID.
                    // Reporting this as a success told the customer their order
                    // was placed and cleared their cart after a failed charge.
                    setError(verifyResp.message || 'Payment verification failed. Your order is saved as payment pending.');
                    setPlacedOrder(createdOrder);
                    onOrderSuccess(createdOrder, false);
                  }
                } catch (err: any) {
                  console.error('Razorpay verification error:', err);
                  setError('Payment verification failed. Your order is saved as payment pending — you can retry below.');
                  setPlacedOrder(createdOrder);
                  onOrderSuccess(createdOrder, false);
                } finally {
                  setLoading(false);
                }
              },
              modal: {
                ondismiss: function () {
                  setError(`⚠️ Payment Incomplete: Order ${createdOrder.orderId} saved as Payment Pending. Click below to retry Razorpay or switch to COD.`);
                  setPlacedOrder(createdOrder);
                  onOrderSuccess(createdOrder, false);
                  setLoading(false);
                }
              }
            };

            const rzp1 = new (window as any).Razorpay(options);
            rzp1.on('payment.failed', (resp: any) => {
              setError(resp?.error?.description
                ? `Payment failed: ${resp.error.description}. Your order is saved as payment pending.`
                : 'Payment failed. Your order is saved as payment pending.');
              setPlacedOrder(createdOrder);
              onOrderSuccess(createdOrder, false);
              setLoading(false);
            });
            rzp1.open();
            return;
          }

          // The gateway order could not be created. Falling through from here
          // reached the COD branch below and showed an "Order Placed
          // Successfully" screen for an order that was never paid for.
          setError(rzpResp?.message || 'Could not start the online payment. Your order is saved as payment pending — retry below or switch to Cash on Delivery.');
          setPlacedOrder(createdOrder);
          onOrderSuccess(createdOrder, false);
          setLoading(false);
          return;
        } catch (rzpErr) {
          console.error('Razorpay init error:', rzpErr);
          setError('Could not start the online payment. Your order is saved as payment pending — retry below or switch to Cash on Delivery.');
          setPlacedOrder(createdOrder);
          onOrderSuccess(createdOrder, false);
          setLoading(false);
          return;
        }
      }

      // Default COD flow
      setPlacedOrder(createdOrder);
      setStep('success');
      onOrderSuccess(createdOrder, true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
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
            <h3>Checkout</h3>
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
              fontFamily: "inherit" 
            }}
          >
            Close
          </button>
        </div>

        {/* Step Indicator */}
        {step !== 'success' && (
          <div className="checkout-steps-bar">
            <div className={`step-pill ${step === 'address' ? 'active' : 'completed'}`}>
              <span className="step-num">1</span>
              <span>Delivery Address</span>
            </div>
            <div className="step-divider" />
            <div className={`step-pill ${step === 'payment' ? 'active' : ''}`}>
              <span className="step-num">2</span>
              <span>Payment &amp; Confirm</span>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="checkout-modal-body">
          {error && <div className="checkout-error-box">{error}</div>}

          {/* STEP 1: DELIVERY ADDRESS */}
          {step === 'address' && (
            <form onSubmit={handleProceedToPayment} className="checkout-form">
              <div className="form-section-title">
                <FontAwesomeIcon icon={faMapMarkerAlt} className="sec-icon" />
                <span>Enter Shipping &amp; Delivery Address</span>
              </div>

              <div className="checkout-grid-2col">
                <div className="form-group">
                  <label>Full Name *</label>
                  <div className="input-with-icon">
                    <FontAwesomeIcon icon={faUser} className="field-icon" />
                    <input
                      type="text"
                      name="fullName"
                      placeholder="e.g. Rahul Sharma"
                      value={addressData.fullName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Mobile Number (for Delivery Updates) *</label>
                  <div className="input-with-icon">
                    <FontAwesomeIcon icon={faPhone} className="field-icon" />
                    <input
                      type="tel"
                      name="mobile"
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={addressData.mobile}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Email for order receipt (Optional)</label>
                <div className="input-with-icon">
                  <FontAwesomeIcon icon={faEnvelope} className="field-icon" />
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={addressData.email}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="checkout-grid-2col">
                <div className="form-group">
                  <label>Alternate Phone (Optional)</label>
                  <input
                    type="tel"
                    name="alternateMobile"
                    placeholder="Secondary contact"
                    value={addressData.alternateMobile}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>6-Digit Pincode *</label>
                  <input
                    type="text"
                    name="pincode"
                    maxLength={6}
                    placeholder="e.g. 110001"
                    value={addressData.pincode}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>House No. / Building / Street Address *</label>
                <input
                  type="text"
                  name="addressLine"
                  placeholder="House/Flat No, Building Name, Street"
                  value={addressData.addressLine}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="checkout-grid-2col">
                <div className="form-group">
                  <label>City / District *</label>
                  <input
                    type="text"
                    name="city"
                    placeholder="e.g. New Delhi"
                    value={addressData.city}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>State *</label>
                  <input
                    type="text"
                    name="state"
                    placeholder="e.g. Delhi"
                    value={addressData.state}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Landmark (Optional)</label>
                <input
                  type="text"
                  name="landmark"
                  placeholder="e.g. Near Metro Station / Govt School"
                  value={addressData.landmark}
                  onChange={handleInputChange}
                />
              </div>

              <div className="checkout-footer-row">
                <button type="button" className="checkout-secondary-btn" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="checkout-primary-btn">
                  <span>Continue to Payment</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: PAYMENT METHOD & SUMMARY */}
          {step === 'payment' && (
            <div className="checkout-payment-step">
              <div className="form-section-title">
                <FontAwesomeIcon icon={faCreditCard} className="sec-icon" />
                <span>Select Payment Method &amp; Confirm</span>
              </div>

              <div className="payment-options-grid">
                {/* ONLINE PAYMENT OPTION */}
                <div 
                  className={`payment-card ${paymentMethod === 'ONLINE' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('ONLINE')}
                >
                  <div className="payment-card-row">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'ONLINE'}
                      onChange={() => setPaymentMethod('ONLINE')}
                      className="payment-radio"
                    />
                    <div className="payment-card-content">
                      <div className="payment-title-group">
                        <FontAwesomeIcon icon={faCreditCard} className="pay-icon" />
                        <strong>Pay online</strong>
                      </div>
                      <p className="pay-sub">UPI, debit/credit card or net banking through Razorpay.</p>
                    </div>
                  </div>
                </div>

                {/* COD OPTION */}
                {enableCOD && (
                  <div 
                    className={`payment-card ${paymentMethod === 'COD' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('COD')}
                  >
                    <div className="payment-card-row">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'COD'}
                        onChange={() => setPaymentMethod('COD')}
                        className="payment-radio"
                      />
                      <div className="payment-card-content">
                        <div className="payment-title-group">
                          <FontAwesomeIcon icon={faMoneyBillWave} className="pay-icon" />
                          <strong>Cash on Delivery (COD)</strong>
                        </div>
                        <p className="pay-sub">Pay in cash when the order is delivered.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Summary Recap */}
              <div className="checkout-summary-card">
                <h4>Order Summary ({cartItems.length} Item{cartItems.length !== 1 ? 's' : ''})</h4>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discount > 0 && (
                  <div className="summary-row discount">
                    <span>Coupon Discount</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Delivery</span>
                  <span>{shippingFee === 0 ? <strong className="free-tag">FREE</strong> : `₹${shippingFee}`}</span>
                </div>
                <div className="summary-row total">
                  <span>Total</span>
                  <span className="total-val">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="checkout-footer-row">
                <button type="button" className="checkout-secondary-btn" onClick={() => setStep('address')}>
                  <FontAwesomeIcon icon={faArrowLeft} /> Back
                </button>
                <button 
                  type="button" 
                  className="checkout-primary-btn" 
                  disabled={loading}
                  onClick={handlePlaceOrder}
                >
                  {loading 
                    ? 'Processing Order...' 
                    : paymentMethod === 'ONLINE' 
                      ? `Pay ₹${finalTotal.toLocaleString('en-IN')} online` 
                      : `Place order — pay ₹${finalTotal.toLocaleString('en-IN')} on delivery`}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ORDER SUCCESS RECEIPT */}
          {step === 'success' && placedOrder && (
            <div className="checkout-success-view">
              <div className="success-icon-circle">
                <FontAwesomeIcon icon={faCheckCircle} />
              </div>
              <h3>Order placed</h3>
              <p className="success-sub">Thank you for shopping with TypeGear.{placedOrder.guestEmail ? ' A receipt is on its way to your email.' : ''}</p>

              <div className="order-receipt-card">
                <div className="receipt-row">
                  <span>Order ID:</span>
                  <strong className="order-id-highlight">{placedOrder.orderId}</strong>
                </div>
                <div className="receipt-row">
                  <span>Delivery Address:</span>
                  <span>{placedOrder.shippingAddress.fullName}, {placedOrder.shippingAddress.addressLine}, {placedOrder.shippingAddress.city} - {placedOrder.shippingAddress.pincode}</span>
                </div>
                <div className="receipt-row">
                  <span>Payment Status:</span>
                  <span className="payment-status-tag">{placedOrder.paymentMethod} ({placedOrder.paymentStatus})</span>
                </div>
                <div className="receipt-row">
                  <span>{placedOrder.paymentStatus === 'Paid' ? 'Total paid:' : 'Pay on delivery:'}</span>
                  <strong className="receipt-price">₹{placedOrder.totalAmount.toLocaleString('en-IN')}</strong>
                </div>
              </div>

              <div className="success-actions">
                <button className="checkout-primary-btn" onClick={onClose}>
                  Continue shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpressCheckoutModal;

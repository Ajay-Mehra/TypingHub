import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCreditCard, faTimes, faUniversity, faMobileAlt, faCheckCircle, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import './PaymentModal.css';

interface Course {
  id: string;
  title: string;
  description: string;
  price: string;
  category: string;
  color: string;
  icon: any;
}

interface PaymentModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
  onPaymentFailure: (error: string) => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  course,
  isOpen,
  onClose,
  onPaymentSuccess,
  onPaymentFailure
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    upiId: '',
    bankName: ''
  });

  if (!isOpen || !course) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = (): boolean => {
    switch (paymentMethod) {
      case 'card':
        const cleanCardNumber = formData.cardNumber.replace(/\s/g, '');
        return cleanCardNumber.length >= 16 && 
               formData.cardName.trim() !== '' && 
               formData.expiryDate !== '' && 
               formData.cvv.length === 3;
      case 'upi':
        return formData.upiId.trim() !== '';
      case 'netbanking':
        return formData.bankName !== '';
      default:
        return false;
    }
  };

  const handlePayment = async () => {
    if (!validateForm()) {
      onPaymentFailure('Please fill all required fields correctly');
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate payment processing (demo only)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate random payment success/failure (90% success rate for demo)
      const isSuccess = Math.random() > 0.1;

      if (isSuccess) {
        setShowSuccess(true);
        onPaymentSuccess();
        // Reset form
        setFormData({
          cardNumber: '',
          cardName: '',
          expiryDate: '',
          cvv: '',
          upiId: '',
          bankName: ''
        });
      } else {
        onPaymentFailure('Payment failed. Please try again.');
      }
    } catch (error) {
      onPaymentFailure('Payment processing error. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  return (
    <div className="payment-modal-overlay" onClick={onClose}>
      <div className="payment-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="payment-modal-header">
          <h3>Complete Your Purchase</h3>
          <button className="payment-modal-close" onClick={onClose}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className="payment-modal-body">
          {/* Course Summary */}
          <div className="course-summary">
            <div className="course-summary-icon">
              <FontAwesomeIcon icon={course.icon} style={{ color: course.color }} />
            </div>
            <div className="course-summary-details">
              <h4>{course.title}</h4>
              <p>{course.description}</p>
              <div className="course-price">
                <span className="price-amount">{course.price}</span>
                <span className="price-discount">20% OFF</span>
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="payment-methods">
            <h4>Select Payment Method</h4>
            <div className="payment-options">
              <button
                className={`payment-option ${paymentMethod === 'card' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('card')}
              >
                <FontAwesomeIcon icon={faCreditCard} />
                <span>Card Payment</span>
              </button>
              <button
                className={`payment-option ${paymentMethod === 'upi' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('upi')}
              >
                <FontAwesomeIcon icon={faMobileAlt} />
                <span>UPI</span>
              </button>
              <button
                className={`payment-option ${paymentMethod === 'netbanking' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('netbanking')}
              >
                <FontAwesomeIcon icon={faUniversity} />
                <span>Net Banking</span>
              </button>
            </div>
          </div>

          {/* Payment Form */}
          <div className="payment-form">
            {paymentMethod === 'card' && (
              <div className="card-form">
                <div className="form-group">
                  <label>Card Number</label>
                  <input
                    type="text"
                    name="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={formData.cardNumber}
                    onChange={(e) => {
                      const formatted = formatCardNumber(e.target.value);
                      setFormData(prev => ({ ...prev, cardNumber: formatted }));
                    }}
                    maxLength={19}
                  />
                </div>
                <div className="form-group">
                  <label>Cardholder Name</label>
                  <input
                    type="text"
                    name="cardName"
                    placeholder="John Doe"
                    value={formData.cardName}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input
                      type="text"
                      name="expiryDate"
                      placeholder="MM/YY"
                      value={formData.expiryDate}
                      onChange={handleInputChange}
                      maxLength={5}
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV</label>
                    <input
                      type="text"
                      name="cvv"
                      placeholder="123"
                      value={formData.cvv}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        setFormData(prev => ({ ...prev, cvv: value }));
                      }}
                      maxLength={3}
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="upi-form">
                <div className="form-group">
                  <label>UPI ID</label>
                  <input
                    type="text"
                    name="upiId"
                    placeholder="yourname@upi"
                    value={formData.upiId}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="test-info">
                  <small>Test UPI ID: test@upi</small>
                </div>
              </div>
            )}

            {paymentMethod === 'netbanking' && (
              <div className="netbanking-form">
                <div className="form-group">
                  <label>Select Bank</label>
                  <select name="bankName" value={formData.bankName} onChange={handleInputChange}>
                    <option value="">Select your bank</option>
                    <option value="sbi">State Bank of India</option>
                    <option value="hdfc">HDFC Bank</option>
                    <option value="icici">ICICI Bank</option>
                    <option value="pnb">Punjab National Bank</option>
                    <option value="axis">Axis Bank</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Test Information */}
          <div className="test-payment-info">
            <h5>
              <FontAwesomeIcon icon={faExclamationTriangle} />
              Test Payment Information
            </h5>
            <p>This is a demo payment system. Use any test card details:</p>
            <ul>
              <li>Card Number: 4242 4242 4242 4242</li>
              <li>Any expiry date (MM/YY format)</li>
              <li>Any 3-digit CVV</li>
              <li>UPI ID: test@upi</li>
            </ul>
          </div>
        </div>

        <div className="payment-modal-footer">
          <button className="cancel-btn" onClick={onClose} disabled={isProcessing}>
            Cancel
          </button>
          <button 
            className="pay-btn" 
            onClick={handlePayment} 
            disabled={isProcessing || !validateForm()}
          >
            {isProcessing ? (
              <>
                <span className="spinner"></span>
                Processing...
              </>
            ) : (
              `Pay ${course.price}`
            )}
          </button>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="payment-success-overlay">
            <div className="payment-success-content">
              <div className="success-icon">
                <FontAwesomeIcon icon={faCheckCircle} />
              </div>
              <h3>🎉 Payment Successful!</h3>
              <p>Course purchased successfully. Thank you for your purchase!</p>
              <p className="success-course-name">{course.title}</p>
              <button 
                className="success-ok-btn"
                onClick={() => {
                  setShowSuccess(false);
                  onClose();
                }}
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;

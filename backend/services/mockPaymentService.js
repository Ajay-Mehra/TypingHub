const crypto = require('crypto');

/**
 * Mock Payment Service
 * Simulates payment processing for development and testing
 * Will be replaced with real payment gateway (Razorpay) in production
 */

class MockPaymentService {
  /**
   * Process a payment request
   * @param {Object} request - Payment request object
   * @param {string} request.courseId - Course being purchased
   * @param {number} request.amount - Payment amount
   * @param {string} request.currency - Currency code (default: 'INR')
   * @param {string} request.userId - User making the purchase
   * @returns {Promise<Object>} Payment response with success and transactionId
   */
  async processPayment(request) {
    const { courseId, amount, currency = 'INR', userId } = request;

    // Validate required fields
    if (!courseId) {
      return {
        success: false,
        message: 'Course ID is required'
      };
    }

    if (!userId) {
      return {
        success: false,
        message: 'User ID is required'
      };
    }

    if (!amount || amount <= 0) {
      return {
        success: false,
        message: 'Invalid payment amount. Amount must be greater than 0.'
      };
    }

    // Simulate network delay (1500-3000ms)
    const delay = Math.floor(Math.random() * 1500) + 1500;
    await new Promise(resolve => setTimeout(resolve, delay));

    // Generate unique transaction ID
    const timestamp = Date.now();
    const randomBytes = crypto.randomBytes(8).toString('hex');
    const transactionId = `TXN_MOCK_${timestamp}_${randomBytes}`;

    // Simulate successful payment
    return {
      success: true,
      transactionId,
      message: 'Payment processed successfully',
      amount,
      currency,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Validate payment details
   * @param {Object} paymentDetails - Payment form data
   * @returns {Object} Validation result
   */
  validatePaymentDetails(paymentDetails) {
    const { cardNumber, cvv, expiryMonth, expiryYear, cardholderName } = paymentDetails;

    // Basic validation for mock payment
    if (!cardNumber || cardNumber.length < 13) {
      return {
        valid: false,
        message: 'Invalid card number'
      };
    }

    if (!cvv || cvv.length < 3) {
      return {
        valid: false,
        message: 'Invalid CVV'
      };
    }

    if (!expiryMonth || !expiryYear) {
      return {
        valid: false,
        message: 'Card expiry date is required'
      };
    }

    if (!cardholderName || cardholderName.trim().length === 0) {
      return {
        valid: false,
        message: 'Cardholder name is required'
      };
    }

    return {
      valid: true,
      message: 'Payment details valid'
    };
  }
}

module.exports = new MockPaymentService();

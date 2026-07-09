// Mock Payment Service for Development Phase
// This simulates payment processing without real payment gateway

export interface MockPaymentRequest {
  courseId: string;
  amount: string;
  paymentMethod: 'card' | 'upi' | 'netbanking';
  paymentDetails: {
    cardNumber?: string;
    cardName?: string;
    expiryDate?: string;
    cvv?: string;
    upiId?: string;
    bankName?: string;
  };
}

export interface MockPaymentResponse {
  success: boolean;
  transactionId?: string;
  message: string;
  error?: string;
}

export interface MockTransaction {
  id: string;
  courseId: string;
  amount: string;
  paymentMethod: string;
  status: 'success' | 'failed' | 'pending';
  timestamp: string;
  userId: string;
}

class MockPaymentService {
  // Test card numbers for development
  private readonly TEST_CARDS = {
    visa: ['4242424242424242', '4000056655665556'],
    mastercard: ['5555555555554444', '5200828282828210'],
    amex: ['378282246310005']
  };

  private readonly TEST_UPI_IDS = ['test@upi', 'demo@paytm', 'sample@phonepe'];

  // Simulate payment processing
  async processPayment(request: MockPaymentRequest, userId: string): Promise<MockPaymentResponse> {
    try {
      // Simulate network delay
      await this.simulateNetworkDelay(1500, 3000);

      // Validate payment details
      const validation = this.validatePaymentDetails(request);
      if (!validation.isValid) {
        return {
          success: false,
          message: validation.error || 'Invalid payment details'
        };
      }

      // Simulate payment processing (90% success rate for demo)
      const isSuccess = Math.random() > 0.1;

      if (!isSuccess) {
        return {
          success: false,
          message: 'Payment failed. Please try again.'
        };
      }

      // Generate transaction ID
      const transactionId = this.generateTransactionId();

      // Store transaction (in localStorage for demo)
      this.storeTransaction({
        id: transactionId,
        courseId: request.courseId,
        amount: request.amount,
        paymentMethod: request.paymentMethod,
        status: 'success',
        timestamp: new Date().toISOString(),
        userId
      });

      return {
        success: true,
        transactionId,
        message: 'Payment successful'
      };

    } catch (error) {
      return {
        success: false,
        message: 'Payment processing error. Please try again.',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Validate payment details
  private validatePaymentDetails(request: MockPaymentRequest): { isValid: boolean; error?: string } {
    const { paymentMethod, paymentDetails } = request;

    switch (paymentMethod) {
      case 'card':
        if (!paymentDetails.cardNumber || !paymentDetails.cardName || !paymentDetails.expiryDate || !paymentDetails.cvv) {
          return { isValid: false, error: 'All card details are required' };
        }
        
        // Check if using test card
        const cleanCardNumber = paymentDetails.cardNumber.replace(/\s/g, '');
        const isTestCard = Object.values(this.TEST_CARDS).flat().includes(cleanCardNumber);
        
        if (!isTestCard && cleanCardNumber.length !== 16) {
          return { isValid: false, error: 'Invalid card number' };
        }
        
        if (paymentDetails.cvv.length !== 3) {
          return { isValid: false, error: 'Invalid CVV' };
        }
        
        break;

      case 'upi':
        if (!paymentDetails.upiId) {
          return { isValid: false, error: 'UPI ID is required' };
        }
        
        // For demo, accept any UPI ID or use test IDs
        break;

      case 'netbanking':
        if (!paymentDetails.bankName) {
          return { isValid: false, error: 'Bank selection is required' };
        }
        break;

      default:
        return { isValid: false, error: 'Invalid payment method' };
    }

    return { isValid: true };
  }

  // Generate unique transaction ID
  private generateTransactionId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9).toUpperCase();
    return `TXN${timestamp}${random}`;
  }

  // Simulate network delay
  private simulateNetworkDelay(min: number, max: number): Promise<void> {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  // Store transaction in localStorage
  private storeTransaction(transaction: MockTransaction): void {
    try {
      const existingTransactions = this.getTransactions(transaction.userId);
      existingTransactions.push(transaction);
      localStorage.setItem(`mock_transactions_${transaction.userId}`, JSON.stringify(existingTransactions));
    } catch (error) {
      console.error('Error storing transaction:', error);
    }
  }

  // Get all transactions for a user
  getTransactions(userId: string): MockTransaction[] {
    try {
      const stored = localStorage.getItem(`mock_transactions_${userId}`);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error retrieving transactions:', error);
      return [];
    }
  }

  // Get transaction by ID
  getTransaction(transactionId: string, userId: string): MockTransaction | null {
    try {
      const transactions = this.getTransactions(userId);
      return transactions.find(t => t.id === transactionId) || null;
    } catch (error) {
      console.error('Error retrieving transaction:', error);
      return null;
    }
  }

  // Refund a transaction (mock)
  async refundTransaction(transactionId: string, userId: string): Promise<MockPaymentResponse> {
    try {
      await this.simulateNetworkDelay(1000, 2000);
      
      const transaction = this.getTransaction(transactionId, userId);
      if (!transaction) {
        return {
          success: false,
          message: 'Transaction not found'
        };
      }

      if (transaction.status !== 'success') {
        return {
          success: false,
          message: 'Cannot refund a failed transaction'
        };
      }

      // Update transaction status
      const transactions = this.getTransactions(userId);
      const updatedTransactions = transactions.map(t => 
        t.id === transactionId 
          ? { ...t, status: 'refunded' as const }
          : t
      );
      
      localStorage.setItem(`mock_transactions_${userId}`, JSON.stringify(updatedTransactions));

      return {
        success: true,
        message: 'Refund processed successfully'
      };

    } catch (error) {
      return {
        success: false,
        message: 'Refund processing failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Get test payment information
  getTestPaymentInfo() {
    return {
      testCards: this.TEST_CARDS,
      testUpiIds: this.TEST_UPI_IDS,
      instructions: {
        card: 'Use any test card number or 4242 4242 4242 4242',
        upi: 'Use test@upi or any valid UPI ID format',
        netbanking: 'Select any bank from the dropdown'
      }
    };
  }
}

// Export singleton instance
export const mockPaymentService = new MockPaymentService();

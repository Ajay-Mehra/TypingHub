import axios from 'axios';
import { API_CONFIG } from '../config/api';
import { getAccessToken } from '../utils/authToken';
import { getCourseRefToken } from '../utils/courseReferral';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
  receipt: string;
  /** Publishable Razorpay key returned by the server. */
  keyId?: string;
}

export interface PaymentVerification {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface CourseOrder {
  free: boolean;
  keyId?: string;
  razorpayOrderId?: string;
  amountInPaise: number;
  finalPrice: number;
  currency?: string;
  /** The buyer already has access (a live course: this purchase extends it). */
  alreadyOwned?: boolean;
  coveredByPass?: boolean;
  currentExpiry?: string | null;
  /** End date this purchase gives, as the server will save it. */
  accessUntil?: string | null;
}

class PaymentService {
  private baseURL = `${API_CONFIG.BASE_URL}/payment`;
  private courseURL = `${API_CONFIG.BASE_URL}/courses`;

  /**
   * Creates a COMPETITION entry order. The server derives the amount from the
   * competition's entry fee, and refuses to create an order when registration
   * is closed, slots are full or `mobile` is already registered — so nobody
   * pays for a seat they cannot get. `name` is kept with the pending order so
   * an automatic refund can be attributed if registration never completes.
   */
  async createOrder(receipt: string, mobile: string, name?: string): Promise<PaymentOrder> {
    try {
      const response = await axios.post(`${this.baseURL}/create-order`, {
        receipt,
        mobile,
        name
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to create payment order');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error creating payment order');
    }
  }

  /**
   * Creates a COURSE purchase order.
   *
   * Course checkout used to call createOrder() above — the competition
   * endpoint — so buyers were quoted the competition entry fee and enrolment
   * always failed its amount check. The price here is computed server-side
   * from the course and a server-validated coupon.
   */
  async createCourseOrder(courseId: string, couponCode?: string): Promise<CourseOrder> {
    try {
      const ref = getCourseRefToken();
      const response = await axios.post(
        `${this.courseURL}/create-order`,
        { courseId, couponCode, attributionToken: ref },
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${getAccessToken() || ''}`,
            'X-Course-Ref': ref
          }
        }
      );
      return response.data as CourseOrder;
    } catch (error: any) {
      const data = error.response?.data || {};
      // Keep the server's reason (e.g. ALREADY_OWNED with the current end
      // date) so the checkout can show it instead of a generic failure.
      throw Object.assign(new Error(data.error || data.message || 'Error starting course payment'), {
        code: data.code,
        status: error.response?.status,
        data
      });
    }
  }

  // Verify payment
  async verifyPayment(verificationData: PaymentVerification): Promise<any> {
    try {
      const response = await axios.post(`${this.baseURL}/verify`, verificationData);

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Payment verification failed');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error verifying payment');
    }
  }

  // Get payment status
  async getPaymentStatus(paymentId: string): Promise<any> {
    try {
      const response = await axios.get(`${this.baseURL}/status/${paymentId}`);

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Failed to get payment status');
      }
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error fetching payment status');
    }
  }

  /**
   * Opens the Razorpay checkout for an order the SERVER created.
   *
   * `amountInPaise` and `keyId` both come from the server response. The old
   * signature took rupees and multiplied by 100 here, and read the key from
   * REACT_APP_RAZORPAY_KEY_ID — which is not defined in any committed env
   * file, so checkout was initialised with `key: undefined` and never opened.
   */
  async openCheckout(params: {
    keyId?: string;
    orderId: string;
    amountInPaise: number;
    currency?: string;
    name?: string;
    description?: string;
    prefill?: { name?: string; email?: string; contact?: string };
    notes?: any;
  }): Promise<any> {
    const keyId = params.keyId || process.env.REACT_APP_RAZORPAY_KEY_ID;

    return new Promise((resolve, reject) => {
      if (!window.Razorpay) {
        reject(new Error('Razorpay SDK not loaded'));
        return;
      }
      if (!keyId) {
        reject(new Error('Payment gateway is not configured. Please contact support.'));
        return;
      }
      if (!params.orderId || !Number.isFinite(params.amountInPaise) || params.amountInPaise <= 0) {
        reject(new Error('Could not start payment: invalid order.'));
        return;
      }

      const options = {
        // RAZORPAY_KEY_ID is the publishable key — safe in the browser.
        // Never put RAZORPAY_KEY_SECRET in frontend code.
        key: keyId,
        amount: params.amountInPaise,
        currency: params.currency || 'INR',
        name: params.name || 'TypingHub.in',
        description: params.description || 'TypingHub purchase',
        order_id: params.orderId,
        prefill: params.prefill || {},
        notes: params.notes || {},
        theme: { color: '#1976d2' },
        handler: (response: any) => resolve(response),
        modal: {
          ondismiss: () => reject(new Error('Payment cancelled'))
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', (resp: any) => {
        reject(new Error(resp?.error?.description || 'Payment failed'));
      });
      razorpay.open();
    });
  }

  /** @deprecated Use openCheckout, which takes a server-computed paise amount. */
  async initializeRazorpayPayment(
    orderId: string,
    amount: number,
    currency: string = 'INR',
    name: string = 'TypingHub',
    description: string = 'Competition Registration',
    prefill?: { name?: string; email?: string; contact?: string },
    notes?: any
  ): Promise<any> {
    return this.openCheckout({
      orderId,
      amountInPaise: Math.round(amount * 100),
      currency,
      name,
      description,
      prefill,
      notes
    });
  }

  // Load Razorpay SDK
  loadRazorpaySDK(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
      document.head.appendChild(script);
    });
  }
}

export default new PaymentService();


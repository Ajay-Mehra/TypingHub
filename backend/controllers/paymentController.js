const crypto = require('crypto');
const { StatusCodes } = require('http-status-codes');
const CompetitionRegistration = require('../models/CompetitionRegistration');
const Competition = require('../models/Competition');
const { timingSafeCompare } = require('../utils/secureCompare');
const { getRazorpayClient } = require('../utils/razorpayClient');
const { registrationBlocker, MOBILE_PATTERN } = require('../utils/competitionRules');
const { recordPendingOrder, verifyWebhookSignature, handleWebhookEvent } = require('../utils/competitionOrders');

// Create a competition entry order.
// The amount is NEVER taken from the request: it is derived from the current
// competition's entry fee in the database. Every condition that would stop the
// registration (closed, full, mobile already registered) is checked BEFORE the
// order exists, so nobody is asked to pay for a seat they cannot get.
const createPaymentOrder = async (req, res) => {
  try {
    const { receipt } = req.body;
    const mobile = String(req.body.mobile || '').trim();
    // Optional: kept with the pending order so an automatic refund for an
    // abandoned registration can be attributed in the admin refund list.
    const name = String(req.body.name || '').trim().slice(0, 50);

    if (!receipt || typeof receipt !== 'string' || receipt.length > 40) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'A valid receipt reference is required'
      });
    }
    if (!MOBILE_PATTERN.test(mobile)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Please enter a valid 10-digit mobile number.'
      });
    }

    // Always the current competition: a caller-chosen competitionId could
    // point at an archived event.
    const competition = await Competition.findOne({}).sort({ createdAt: -1 });
    const alreadyRegistered = competition
      ? await CompetitionRegistration.exists({ mobile, competitionId: competition._id })
      : false;
    const blocker = registrationBlocker({ competition, alreadyRegistered });
    if (blocker) {
      return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: blocker });
    }

    const amountInPaise = Math.round(Number(competition.entryFee) * 100);
    if (!Number.isInteger(amountInPaise) || amountInPaise < 100) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'This competition is not payable online'
      });
    }

    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      // competitionId marks this as a competition-entry order. Registration
      // only honours (or refunds) payments made against such an order.
      notes: { competitionId: String(competition._id), purpose: 'competition-entry', mobile, ...(name ? { name } : {}) }
    };

    const order = await getRazorpayClient().orders.create(options);

    // Recorded BEFORE the browser can pay, so a payment whose buyer never
    // reaches /api/competition/register is still found and refunded by the
    // reconciler. If this write fails the buyer is not sent to checkout.
    await recordPendingOrder({
      orderId: order.id,
      competitionId: competition._id,
      mobile,
      name,
      amountPaise: amountInPaise
    });

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        // Publishable key — safe for the browser; checkout cannot open without it.
        keyId: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (error) {
    console.error('Create payment order error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error creating payment order'
    });
  }
};

// Verify payment signature
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Payment verification failed - missing parameters'
      });
    }

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (!timingSafeCompare(expectedSignature, razorpay_signature)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Payment verification failed - invalid signature'
      });
    }

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id
      }
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error verifying payment'
    });
  }
};

// Get payment status.
// Admin-only: this proxies the merchant account's Razorpay API, so an open
// version let anyone read the amount, method and contact details of ANY
// payment made to TypingHub just by supplying its id.
const getPaymentStatus = async (req, res) => {
  try {
    const { paymentId } = req.params;

    if (!paymentId || !/^pay_[A-Za-z0-9]{6,}$/.test(paymentId)) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'A valid payment ID is required'
      });
    }

    const payment = await getRazorpayClient().payments.fetch(paymentId);

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        paymentId: payment.id,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        method: payment.method,
        created_at: payment.created_at
      }
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error fetching payment status'
    });
  }
};

// Razorpay webhook (payment.captured / order.paid).
// Mounted publicly; authenticity comes only from the X-Razorpay-Signature HMAC
// over the raw body (server.js keeps req.rawBody for this path). It only notes
// the capture on our order record — the reconciler decides about refunds.
let warnedMissingWebhookSecret = false;
const handleRazorpayWebhook = async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    if (!warnedMissingWebhookSecret) {
      warnedMissingWebhookSecret = true;
      console.error('[PaymentWebhook] RAZORPAY_WEBHOOK_SECRET is not set; competition webhooks are refused (503).');
    }
    return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({ success: false, message: 'Webhook is not configured' });
  }
  const rawBody = req.rawBody;
  const signature = typeof req.get === 'function' ? req.get('x-razorpay-signature') : undefined;
  if (!rawBody || !verifyWebhookSignature({ rawBody, signature, secret })) {
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Invalid webhook signature' });
  }
  // Parse the verified bytes ourselves: req.body has been through the
  // sanitising middlewares and is not exactly what was signed.
  let event;
  try {
    event = JSON.parse(Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody));
  } catch (err) {
    return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Invalid webhook body' });
  }
  try {
    const result = await handleWebhookEvent(event);
    return res.status(StatusCodes.OK).json({ success: true, ...result });
  } catch (error) {
    // 5xx makes Razorpay retry the delivery later.
    console.error('[PaymentWebhook] processing failed:', error && error.message);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ success: false, message: 'Webhook processing failed' });
  }
};

module.exports = {
  handleRazorpayWebhook,
  createPaymentOrder,
  verifyPayment,
  getPaymentStatus
};


const Razorpay = require('razorpay');
const crypto = require('crypto');
const { StatusCodes } = require('http-status-codes');
const CompetitionRegistration = require('../models/CompetitionRegistration');
const User = require('../models/User');
const Competition = require('../models/Competition');
const { timingSafeCompare } = require('../utils/secureCompare');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});



// Create payment order.
// The amount is NEVER taken from the request: it is derived from the current
// competition's entry fee in the database. Previously the caller chose the
// amount, so a competition could be entered for ₹1.
const createPaymentOrder = async (req, res) => {
  try {
    const { receipt, competitionId } = req.body;

    if (!receipt || typeof receipt !== 'string' || receipt.length > 40) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'A valid receipt reference is required'
      });
    }

    const competition = competitionId
      ? await Competition.findById(competitionId)
      : await Competition.findOne({}).sort({ createdAt: -1 });

    if (!competition) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'No active competition found'
      });
    }
    if (!competition.isRegistrationActive) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Registration is not active'
      });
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
      notes: { competitionId: String(competition._id) }
    };

    const order = await razorpay.orders.create(options);

    res.status(StatusCodes.OK).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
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

// Process competition registration payment
const processCompetitionPayment = async (req, res) => {
  try {
    const { name, mobile, competitionId, amount, paymentId } = req.body;

    if (!name || !mobile || !amount || !paymentId) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Get current competition if competitionId is not provided
    let competition;
    if (competitionId) {
      competition = await Competition.findById(competitionId);
    } else {
      competition = await Competition.findOne({}).sort({ createdAt: -1 });
    }

    if (!competition) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'No active competition found'
      });
    }

    // Check if registration is active
    if (!competition.isRegistrationActive) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Registration is not active'
      });
    }

    // Check if slots are available
    if (competition.totalRegistrations >= competition.maxSlots) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'All slots are filled'
      });
    }

    // Check if already registered
    const existingRegistration = await CompetitionRegistration.findOne({
      mobile,
      competitionId: competition._id
    });

    if (existingRegistration) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'You are already registered for this competition'
      });
    }

    // One captured payment buys exactly one seat. Without this check the same
    // paymentId could be reused with a different mobile number to register any
    // number of entrants off a single ₹10 payment.
    const paymentAlreadyUsed = await CompetitionRegistration.findOne({ paymentId });
    if (paymentAlreadyUsed) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'This payment has already been used for a registration.'
      });
    }

    // Verify payment with Razorpay
    let verifiedAmountPaise;
    try {
      const payment = await razorpay.payments.fetch(paymentId);
      if (payment.status !== 'captured') {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment not completed'
        });
      }

      // Verify amount against competition entry fee in DB
      if (payment.amount !== Math.round(competition.entryFee * 100)) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'Payment amount does not match the competition entry fee.'
        });
      }
      verifiedAmountPaise = payment.amount;
    } catch (error) {
      console.error('Payment verification error:', error);
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Invalid payment ID'
      });
    }

    // Claim a seat atomically before creating the registration. The old
    // read-then-increment let concurrent requests oversell maxSlots.
    const seatClaim = await Competition.findOneAndUpdate(
      {
        _id: competition._id,
        isRegistrationActive: true,
        $expr: { $lt: ['$totalRegistrations', '$maxSlots'] }
      },
      { $inc: { totalRegistrations: 1 } },
      { new: true }
    );

    if (!seatClaim) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'All slots are filled'
      });
    }

    let registration;
    try {
      registration = await CompetitionRegistration.create({
        name,
        mobile,
        competitionId: competition._id,
        paymentId,
        // Record what Razorpay actually captured, not what the client claimed.
        paymentAmount: verifiedAmountPaise / 100,
        paymentStatus: 'completed'
      });
    } catch (err) {
      // Release the seat we just claimed so a failed insert does not
      // permanently shrink capacity.
      await Competition.updateOne({ _id: competition._id }, { $inc: { totalRegistrations: -1 } });
      if (err.code === 11000) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: 'You are already registered for this competition.'
        });
      }
      throw err;
    }

    res.status(StatusCodes.OK).json({
      success: true,
      message: 'Registration successful',
      data: {
        secretId: registration.secretId,
        registrationId: registration._id
      }
    });
  } catch (error) {
    console.error('Process competition payment error:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Error processing payment'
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

    const payment = await razorpay.payments.fetch(paymentId);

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

module.exports = {
  createPaymentOrder,
  verifyPayment,
  processCompetitionPayment,
  getPaymentStatus
};


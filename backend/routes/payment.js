const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { verifyAdmin } = require('../middleware/authMiddleware');

// Create payment order.
// Public because competition entry does not require a TypingHub account, but
// the charged amount is derived server-side from the competition's entry fee.
router.post('/create-order', paymentController.createPaymentOrder);

// Razorpay webhook for competition entries. Public by necessity; every request
// must carry a valid X-Razorpay-Signature over the raw body (see server.js).
router.post('/webhook', paymentController.handleRazorpayWebhook);

// Verify payment signature
router.post('/verify', paymentController.verifyPayment);

// The former POST /competition duplicate registration path was removed: no
// client used it, and /api/competition/register is the single place a paid
// seat is granted (or the payment refunded).

// Get payment status — proxies the merchant Razorpay account, so it is
// restricted to administrators. Leaving it open exposed every payment made to
// TypingHub to anyone who could guess or harvest a payment id.
router.get('/status/:paymentId', verifyAdmin, paymentController.getPaymentStatus);

module.exports = router;

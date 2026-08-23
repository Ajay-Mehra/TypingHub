const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { verifyAdmin } = require('../middleware/authMiddleware');

// Create payment order.
// Public because competition entry does not require a TypingHub account, but
// the charged amount is derived server-side from the competition's entry fee.
router.post('/create-order', paymentController.createPaymentOrder);

// Verify payment signature
router.post('/verify', paymentController.verifyPayment);

// Process competition payment
router.post('/competition', paymentController.processCompetitionPayment);

// Get payment status — proxies the merchant Razorpay account, so it is
// restricted to administrators. Leaving it open exposed every payment made to
// TypingHub to anyone who could guess or harvest a payment id.
router.get('/status/:paymentId', verifyAdmin, paymentController.getPaymentStatus);

module.exports = router;

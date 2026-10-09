const mongoose = require('mongoose');

/**
 * Every Razorpay payment that unlocked or renewed a course, keyed uniquely on
 * the payment id. A renewal overwrites the entitlement's payment id, so the
 * entitlement alone cannot tell that an older payment was already spent; this
 * ledger can, which stops one payment from extending access more than once.
 */
const coursePaymentSchema = new mongoose.Schema({
  paymentId: { type: String, required: true, unique: true },
  orderId: { type: String, default: null },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true }
}, { timestamps: true });

module.exports = mongoose.models.CoursePayment || mongoose.model('CoursePayment', coursePaymentSchema);

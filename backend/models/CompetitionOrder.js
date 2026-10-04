const mongoose = require('mongoose');

/**
 * One Razorpay order created for a paid competition entry.
 *
 * Written at /api/payment/create-order so a payment that is captured but never
 * followed by /api/competition/register (the buyer closed the page) can still
 * be found and refunded by the reconciler in utils/competitionOrders.js.
 *
 * Status flow:
 *   pending      order created; paymentId is set once the capture is known
 *   registering  /register holds the order while it decides seat or refund
 *   processing   the reconciler holds the order while it refunds
 *   registered   a seat was given for this payment (terminal)
 *   refunded     the full fee was refunded (terminal)
 *   refund_failed the refund call failed; an admin must settle it (terminal)
 */
const competitionOrderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  competitionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Competition', required: true },
  mobile: { type: String, required: true },
  name: { type: String, default: '' },
  amountPaise: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'registering', 'processing', 'registered', 'refunded', 'refund_failed'],
    default: 'pending'
  },
  paymentId: { type: String, default: null },
  capturedAt: { type: Date, default: null },
  claimedAt: { type: Date, default: null },
  refundId: { type: String },
  refundError: { type: String },
  settledAt: { type: Date }
}, { timestamps: true });

// The reconciler's query: captured, unsettled orders by capture time.
competitionOrderSchema.index({ status: 1, capturedAt: 1 });
competitionOrderSchema.index({ paymentId: 1 });

module.exports = mongoose.model('CompetitionOrder', competitionOrderSchema);

const mongoose = require('mongoose');

/**
 * One row per automated email that must go out at most once (welcome, course
 * receipt, partner sale, refund, expiry reminder). The unique `key` is the
 * idempotency claim: whichever request or PM2 instance inserts it first sends
 * the mail; retries, Razorpay webhooks and the browser callback that arrive
 * later find the key taken and send nothing.
 */
const emailLogSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, maxlength: 200 },
  kind: { type: String, required: true, maxlength: 60 },
  // Masked recipient for support look-ups; the full address lives on the
  // user / partner record.
  recipient: { type: String, default: '', maxlength: 120 },
  status: { type: String, enum: ['claimed', 'sent', 'failed'], default: 'claimed' },
  error: { type: String, default: '', maxlength: 300 },
  sentAt: { type: Date, default: null }
}, { timestamps: true });

emailLogSchema.index({ kind: 1, createdAt: -1 });

module.exports = mongoose.models.EmailLog || mongoose.model('EmailLog', emailLogSchema);

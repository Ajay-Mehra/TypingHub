const crypto = require('crypto');
const { timingSafeCompare } = require('./secureCompare');

/**
 * Verifies the Razorpay checkout signature. Only the browser that completed the
 * payment receives it, so requiring it stops someone registering (or
 * triggering a refund) with a payment ID that is not theirs.
 */
const isValidCheckoutSignature = ({ orderId, paymentId, signature, keySecret = process.env.RAZORPAY_KEY_SECRET }) => {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return timingSafeCompare(expected, String(signature));
};

/**
 * Refunds a competition entry fee in full and returns a record suitable for
 * Competition.refunds. Never throws: a failed refund is recorded as such so an
 * administrator can settle it by hand.
 */
const refundEntryFee = async ({ razorpay, paymentId, amountPaise, reason, name, mobile }) => {
  const record = {
    paymentId,
    amount: Math.round(Number(amountPaise) || 0) / 100,
    reason,
    name,
    mobile,
    createdAt: new Date()
  };
  try {
    const refund = await razorpay.payments.refund(paymentId, {
      amount: Math.round(Number(amountPaise) || 0),
      notes: { reason: String(reason || '').slice(0, 250), purpose: 'competition-entry' }
    });
    record.refundId = refund && refund.id;
    record.status = refund && (refund.status === 'processed' || refund.status === 'pending')
      ? refund.status
      : 'pending';
  } catch (err) {
    record.status = 'failed';
    record.error = (err && (err.error && err.error.description)) || (err && err.message) || 'Refund failed';
  }
  return record;
};

module.exports = { isValidCheckoutSignature, refundEntryFee };

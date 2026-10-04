const crypto = require('crypto');
const CompetitionOrder = require('../models/CompetitionOrder');
const CompetitionRegistration = require('../models/CompetitionRegistration');
const Competition = require('../models/Competition');
const { timingSafeCompare } = require('./secureCompare');
const { refundEntryFee } = require('./competitionPayments');

/**
 * Safety net for paid competition entries whose buyer paid but never reached
 * /api/competition/register (closed the tab, lost the network, phone died).
 *
 *   create-order  -> recordPendingOrder()   (status pending)
 *   webhook       -> markCaptured()         (paymentId + capturedAt)
 *   /register     -> claimForRegistration() (pending -> registering)
 *                    settleOrder()          (-> registered | refunded | refund_failed)
 *                    releaseOrder()         (-> pending, on an unexpected error)
 *   reconciler    -> reconcileStaleOrders() (pending -> processing -> refunded | ...)
 *
 * Every hand-over is an atomic findOneAndUpdate on `status`, so /register and
 * any number of PM2 instances running the reconciler can never both act on
 * the same payment.
 */

/** A captured payment with no registration after this long is refunded. */
const STALE_AFTER_MS = 10 * 60 * 1000;
/** A claim held longer than this is presumed abandoned (process crashed). */
const CLAIM_TIMEOUT_MS = 15 * 60 * 1000;
const RECONCILE_BATCH = 20;
const DEFAULT_INTERVAL_MS = 60 * 1000;
const STALE_REFUND_REASON = 'Registration was not completed within 10 minutes of payment.';

/** HMAC-SHA256 of the exact bytes Razorpay sent, keyed with the webhook secret. */
const verifyWebhookSignature = ({ rawBody, signature, secret }) => {
  if (!secret || !rawBody || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  return timingSafeCompare(expected, String(signature));
};

const recordPendingOrder = ({ orderId, competitionId, mobile, name, amountPaise }) => (
  CompetitionOrder.create({
    orderId,
    competitionId,
    mobile,
    name: String(name || '').slice(0, 50),
    amountPaise,
    status: 'pending'
  })
);

/**
 * Notes the captured payment on our own order record. Idempotent: a repeated
 * delivery (or one arriving after /register already set the id) changes nothing.
 */
const markCaptured = async ({ orderId, paymentId, now = new Date() }) => {
  if (!orderId || !paymentId) return { matched: false };
  const updated = await CompetitionOrder.findOneAndUpdate(
    { orderId, paymentId: null },
    { $set: { paymentId, capturedAt: now } },
    { new: true }
  );
  if (updated) return { matched: true, updated: true };
  const existing = await CompetitionOrder.findOne({ orderId });
  if (!existing) return { matched: false };
  if (existing.paymentId && existing.paymentId !== paymentId) {
    console.warn(`[CompetitionOrders] order ${orderId} already has payment ${existing.paymentId}; ignoring ${paymentId}`);
  }
  return { matched: true, updated: false };
};

/**
 * Handles a verified Razorpay webhook body. Only payment.captured and
 * order.paid for orders this server recorded as competition entries are acted
 * on; everything else (course payments, other events) is acknowledged and
 * ignored. The order record — created by this server — decides whether the
 * payment is a competition entry, never notes the browser could influence.
 */
const handleWebhookEvent = async (event, { now = new Date() } = {}) => {
  const type = event && event.event;
  if (type !== 'payment.captured' && type !== 'order.paid') return { ignored: true };
  const payload = (event && event.payload) || {};
  const payment = payload.payment && payload.payment.entity;
  const order = payload.order && payload.order.entity;
  if (!payment || !payment.id) return { ignored: true };
  if (payment.status && payment.status !== 'captured') return { ignored: true };
  if (order && order.notes && typeof order.notes === 'object' && !Array.isArray(order.notes) && !order.notes.competitionId) {
    return { ignored: true };
  }
  const orderId = payment.order_id || (order && order.id);
  if (!orderId) return { ignored: true };
  const result = await markCaptured({ orderId: String(orderId), paymentId: String(payment.id), now });
  return result.matched ? { recorded: true, duplicate: !result.updated } : { ignored: true };
};

/**
 * Takes the order for /register. Returns:
 *   { state: 'claimed' }    the caller now owns it and must settle or release
 *   { state: 'untracked' }  no record (order created before this feature)
 *   { state: <status> }     someone else owns or already settled it
 */
const claimForRegistration = async ({ orderId, paymentId, now = Date.now() }) => {
  const claimed = await CompetitionOrder.findOneAndUpdate(
    {
      orderId,
      $or: [
        { status: 'pending' },
        { status: 'registering', claimedAt: { $lte: new Date(now - CLAIM_TIMEOUT_MS) } }
      ]
    },
    { $set: { status: 'registering', paymentId, claimedAt: new Date(now) } },
    { new: true }
  );
  if (claimed) return { state: 'claimed', order: claimed };
  const existing = await CompetitionOrder.findOne({ orderId });
  if (!existing) return { state: 'untracked' };
  return { state: existing.status, order: existing };
};

/** Final state for an order the caller holds (`from` is its claim status). */
const settleOrder = async ({ orderId, from, status, record }) => {
  const set = { status, settledAt: new Date(), claimedAt: null };
  if (record && record.refundId) set.refundId = record.refundId;
  if (record && record.error) set.refundError = String(record.error).slice(0, 500);
  try {
    await CompetitionOrder.updateOne({ orderId, status: from }, { $set: set });
  } catch (err) {
    console.error(`[CompetitionOrders] could not settle ${orderId} as ${status}:`, err.message);
  }
};

/** Hands an order back to the reconciler after an unexpected failure. */
const releaseOrder = async ({ orderId, from, now = new Date() }) => {
  try {
    await CompetitionOrder.updateOne({ orderId, status: from }, { $set: { status: 'pending', claimedAt: null } });
    // Registration verified the capture even if no webhook arrived, so start
    // the 10-minute clock now if it has not started.
    await CompetitionOrder.updateOne({ orderId, capturedAt: null, paymentId: { $ne: null } }, { $set: { capturedAt: now } });
  } catch (err) {
    console.error(`[CompetitionOrders] could not release ${orderId}:`, err.message);
  }
};

const refundStatusFor = (record) => (record.status === 'failed' ? 'refund_failed' : 'refunded');

/** Refunds one claimed (status processing) order, or settles it without a refund. */
const reconcileOne = async ({ order, razorpay, logger }) => {
  const { orderId, paymentId } = order;

  if (await CompetitionRegistration.exists({ paymentId })) {
    await settleOrder({ orderId, from: 'processing', status: 'registered' });
    return 'registered';
  }

  let payment;
  try {
    payment = await razorpay.payments.fetch(paymentId);
  } catch (err) {
    logger.error(`[CompetitionOrders] could not fetch ${paymentId}; will retry:`, err && err.message);
    await releaseOrder({ orderId, from: 'processing' });
    return 'retry';
  }

  if (!payment || payment.order_id !== orderId) {
    logger.error(`[CompetitionOrders] payment ${paymentId} does not belong to order ${orderId}; needs manual review`);
    await settleOrder({ orderId, from: 'processing', status: 'refund_failed', record: { error: 'Payment does not match this order; review manually.' } });
    return 'mismatch';
  }
  // Another path (registration auto-refund, admin) already refunded it.
  if (payment.status === 'refunded' || Number(payment.amount_refunded) > 0) {
    await settleOrder({ orderId, from: 'processing', status: 'refunded' });
    return 'already-refunded';
  }
  if (payment.status !== 'captured') {
    await releaseOrder({ orderId, from: 'processing' });
    return 'retry';
  }

  const record = await refundEntryFee({
    razorpay,
    paymentId,
    amountPaise: payment.amount,
    reason: STALE_REFUND_REASON,
    name: order.name,
    mobile: order.mobile
  });
  try {
    await Competition.updateOne({ _id: order.competitionId }, { $push: { refunds: record } });
  } catch (err) {
    logger.error('[CompetitionOrders] could not record refund on competition:', err.message);
  }
  await settleOrder({ orderId, from: 'processing', status: refundStatusFor(record), record });
  if (record.status === 'failed') {
    logger.error(`[CompetitionOrders] refund FAILED for ${paymentId}: ${record.error}`);
  } else {
    logger.log(`[CompetitionOrders] refunded unregistered payment ${paymentId} (${record.refundId})`);
  }
  return refundStatusFor(record);
};

/**
 * Finds captured payments with no registration after STALE_AFTER_MS and
 * refunds them in full. Each order is claimed atomically before anything is
 * done, so two instances running this at once never refund the same payment.
 */
const reconcileStaleOrders = async ({ razorpay, now = Date.now(), logger = console, batch = RECONCILE_BATCH } = {}) => {
  const outcomes = [];
  for (let i = 0; i < batch; i += 1) {
    const order = await CompetitionOrder.findOneAndUpdate(
      {
        paymentId: { $ne: null },
        capturedAt: { $ne: null, $lte: new Date(now - STALE_AFTER_MS) },
        $or: [
          { status: 'pending' },
          { status: { $in: ['registering', 'processing'] }, claimedAt: { $lte: new Date(now - CLAIM_TIMEOUT_MS) } }
        ]
      },
      { $set: { status: 'processing', claimedAt: new Date(now) } },
      { new: true, sort: { capturedAt: 1 } }
    );
    if (!order) break;
    try {
      outcomes.push(await reconcileOne({ order, razorpay, logger }));
    } catch (err) {
      logger.error(`[CompetitionOrders] reconcile ${order.orderId} failed:`, err && err.message);
      await releaseOrder({ orderId: order.orderId, from: 'processing' });
      outcomes.push('error');
      break;
    }
  }
  return outcomes;
};

let timer = null;

const startCompetitionOrderReconciler = ({
  getRazorpay,
  intervalMs = DEFAULT_INTERVAL_MS,
  env = process.env,
  logger = console
} = {}) => {
  if (timer) return timer;
  if (env.DISABLE_BACKGROUND_JOBS === 'true' || env.NODE_ENV === 'test') return null;
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return null;
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      await reconcileStaleOrders({ razorpay: getRazorpay(), logger });
    } catch (err) {
      logger.error('[CompetitionOrders] reconcile tick failed:', err && err.message);
    } finally {
      running = false;
    }
  };
  timer = setInterval(tick, intervalMs);
  if (typeof timer.unref === 'function') timer.unref();
  const kickoff = setTimeout(tick, 15 * 1000);
  if (typeof kickoff.unref === 'function') kickoff.unref();
  return timer;
};

module.exports = {
  STALE_AFTER_MS,
  CLAIM_TIMEOUT_MS,
  STALE_REFUND_REASON,
  verifyWebhookSignature,
  recordPendingOrder,
  markCaptured,
  handleWebhookEvent,
  claimForRegistration,
  settleOrder,
  releaseOrder,
  reconcileStaleOrders,
  startCompetitionOrderReconciler
};

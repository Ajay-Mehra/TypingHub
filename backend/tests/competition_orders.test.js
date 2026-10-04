/**
 * Paid competition safety net: the Razorpay webhook and the reconciler that
 * refunds payments whose buyer never completed registration.
 *
 * Pure unit tests. Model statics are replaced with an in-memory order store
 * and Razorpay with a fake client, so nothing here opens a database
 * connection or calls the payment gateway.
 */
const crypto = require('crypto');
const Competition = require('../models/Competition');
const CompetitionRegistration = require('../models/CompetitionRegistration');
const CompetitionOrder = require('../models/CompetitionOrder');
const orders = require('../utils/competitionOrders');
const payment = require('../controllers/paymentController');

const STUBBED = [
  [Competition, ['updateOne']],
  [CompetitionRegistration, ['exists']],
  [CompetitionOrder, ['findOne', 'findOneAndUpdate', 'updateOne']]
];
const clearStubs = () => {
  for (const [model, names] of STUBBED) {
    for (const name of names) delete model[name];
  }
};

const makeRes = () => {
  const res = { statusCode: 0, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (payload) => { res.body = payload; return res; };
  return res;
};

const quietLogger = { log: () => {}, warn: () => {}, error: () => {} };

/**
 * A tiny in-memory stand-in for the CompetitionOrder collection that applies
 * the filters this feature actually uses, including the atomic status claims.
 */
const matches = (doc, filter) => Object.entries(filter).every(([key, cond]) => {
  if (key === '$or') return cond.some((sub) => matches(doc, sub));
  const value = doc[key] === undefined ? null : doc[key];
  if (cond === null) return value === null;
  if (cond instanceof Date) return value instanceof Date && value.getTime() === cond.getTime();
  if (cond && typeof cond === 'object') {
    if ('$ne' in cond && (cond.$ne === null ? value === null : value === cond.$ne)) return false;
    if ('$in' in cond && !cond.$in.includes(value)) return false;
    if ('$lte' in cond && !(value instanceof Date && value.getTime() <= cond.$lte.getTime())) return false;
    return true;
  }
  return value === cond;
});

const installStore = (docs) => {
  CompetitionOrder.findOneAndUpdate = async (filter, update) => {
    const doc = docs.find((d) => matches(d, filter));
    if (!doc) return null;
    Object.assign(doc, update.$set);
    return { ...doc };
  };
  CompetitionOrder.findOne = async (filter) => {
    const doc = docs.find((d) => matches(d, filter));
    return doc ? { ...doc } : null;
  };
  CompetitionOrder.updateOne = async (filter, update) => {
    const doc = docs.find((d) => matches(d, filter));
    if (doc) Object.assign(doc, update.$set);
    return { matchedCount: doc ? 1 : 0 };
  };
};

async function runCompetitionOrderTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Competition Order Webhook & Reconciler Unit Tests ---');
  const savedSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const SECRET = 'whsec_unit_test';

  const webhookReq = (bodyObj, { secret = SECRET, signature } = {}) => {
    const raw = Buffer.from(JSON.stringify(bodyObj));
    const sig = signature !== undefined ? signature : crypto.createHmac('sha256', secret).update(raw).digest('hex');
    return { rawBody: raw, body: bodyObj, get: (h) => (h.toLowerCase() === 'x-razorpay-signature' ? sig : undefined) };
  };
  const capturedEvent = (orderId = 'order_A', paymentId = 'pay_A') => ({
    event: 'payment.captured',
    payload: { payment: { entity: { id: paymentId, order_id: orderId, status: 'captured', amount: 1000 } } }
  });

  try {
    // ------------------------------------------------------------ webhook
    {
      const docs = [{ orderId: 'order_A', status: 'pending', paymentId: null, capturedAt: null }];
      clearStubs();
      installStore(docs);

      delete process.env.RAZORPAY_WEBHOOK_SECRET;
      const origError = console.error; console.error = () => {};
      let res = makeRes();
      try { await payment.handleRazorpayWebhook(webhookReq(capturedEvent()), res); } finally { console.error = origError; }
      assert(res.statusCode === 503 && docs[0].paymentId === null, 'Webhook answers 503 and changes nothing while RAZORPAY_WEBHOOK_SECRET is unset');

      process.env.RAZORPAY_WEBHOOK_SECRET = SECRET;
      res = makeRes();
      await payment.handleRazorpayWebhook(webhookReq(capturedEvent(), { secret: 'wrong_secret' }), res);
      assert(res.statusCode === 400 && docs[0].paymentId === null, 'Webhook with an invalid signature is rejected');

      res = makeRes();
      await payment.handleRazorpayWebhook(webhookReq(capturedEvent(), { signature: '' }), res);
      assert(res.statusCode === 400 && docs[0].paymentId === null, 'Webhook without a signature is rejected');

      res = makeRes();
      const tampered = webhookReq(capturedEvent());
      tampered.rawBody = Buffer.from(JSON.stringify(capturedEvent('order_A', 'pay_EVIL')));
      await payment.handleRazorpayWebhook(tampered, res);
      assert(res.statusCode === 400 && docs[0].paymentId === null, 'Webhook whose body was altered after signing is rejected');

      res = makeRes();
      await payment.handleRazorpayWebhook(webhookReq(capturedEvent()), res);
      const firstCapture = docs[0].capturedAt;
      assert(res.statusCode === 200 && docs[0].paymentId === 'pay_A' && firstCapture instanceof Date && docs[0].status === 'pending',
        'Valid payment.captured marks the competition order with its payment id');

      res = makeRes();
      await new Promise((r) => setTimeout(r, 5));
      await payment.handleRazorpayWebhook(webhookReq(capturedEvent()), res);
      assert(res.statusCode === 200 && res.body.duplicate === true && docs[0].capturedAt === firstCapture,
        'A repeated delivery is acknowledged and changes nothing (idempotent)');

      res = makeRes();
      await payment.handleRazorpayWebhook(webhookReq({
        event: 'order.paid',
        payload: {
          order: { entity: { id: 'order_A', notes: { competitionId: 'c1' } } },
          payment: { entity: { id: 'pay_A', order_id: 'order_A', status: 'captured' } }
        }
      }), res);
      assert(res.statusCode === 200 && docs[0].paymentId === 'pay_A', 'order.paid for the same order is idempotent with payment.captured');

      docs.push({ orderId: 'order_B', status: 'pending', paymentId: null, capturedAt: null });
      res = makeRes();
      await payment.handleRazorpayWebhook(webhookReq({
        event: 'order.paid',
        payload: {
          order: { entity: { id: 'order_B', notes: { competitionId: 'c1' } } },
          payment: { entity: { id: 'pay_B', order_id: 'order_B', status: 'captured' } }
        }
      }), res);
      assert(res.statusCode === 200 && docs[1].paymentId === 'pay_B', 'order.paid alone also records the capture');

      res = makeRes();
      await payment.handleRazorpayWebhook(webhookReq(capturedEvent('order_course', 'pay_course')), res);
      assert(res.statusCode === 200 && res.body.ignored === true, 'Payments for orders that are not competition entries are acknowledged and ignored');

      res = makeRes();
      await payment.handleRazorpayWebhook(webhookReq({
        event: 'order.paid',
        payload: {
          order: { entity: { id: 'order_A', notes: { purpose: 'typinghub_course' } } },
          payment: { entity: { id: 'pay_X', order_id: 'order_A', status: 'captured' } }
        }
      }), res);
      assert(res.statusCode === 200 && res.body.ignored === true && docs[0].paymentId === 'pay_A',
        'order.paid whose order notes lack competitionId is ignored');

      res = makeRes();
      await payment.handleRazorpayWebhook(webhookReq({ event: 'refund.processed', payload: {} }), res);
      assert(res.statusCode === 200 && res.body.ignored === true, 'Unrelated events are acknowledged with 200');

      CompetitionOrder.findOneAndUpdate = async () => { throw new Error('db down'); };
      res = makeRes();
      console.error = () => {};
      try { await payment.handleRazorpayWebhook(webhookReq(capturedEvent('order_Z', 'pay_Z')), res); } finally { console.error = origError; }
      assert(res.statusCode === 500, 'A database failure answers 5xx so Razorpay retries the delivery');
    }

    // --------------------------------------------------------- reconciler
    {
      const NOW = Date.parse('2026-10-04T12:00:00Z');
      const minsAgo = (m) => new Date(NOW - m * 60 * 1000);
      const docs = [
        // stale, captured, unregistered -> refund
        { orderId: 'o_stale', competitionId: 'c1', name: 'Asha', mobile: '9000000001', status: 'pending', paymentId: 'pay_stale', capturedAt: minsAgo(11) },
        // too recent -> untouched
        { orderId: 'o_fresh', competitionId: 'c1', status: 'pending', paymentId: 'pay_fresh', capturedAt: minsAgo(5) },
        // never paid -> untouched
        { orderId: 'o_unpaid', competitionId: 'c1', status: 'pending', paymentId: null, capturedAt: null },
        // stale but registration exists -> marked registered, no refund
        { orderId: 'o_reg', competitionId: 'c1', status: 'pending', paymentId: 'pay_reg', capturedAt: minsAgo(30) },
        // already settled -> untouched
        { orderId: 'o_done', competitionId: 'c1', status: 'registered', paymentId: 'pay_done', capturedAt: minsAgo(60) },
        { orderId: 'o_refunded', competitionId: 'c1', status: 'refunded', paymentId: 'pay_refunded', capturedAt: minsAgo(60) },
        // /register is holding it right now -> untouched
        { orderId: 'o_busy', competitionId: 'c1', status: 'registering', paymentId: 'pay_busy', capturedAt: minsAgo(20), claimedAt: minsAgo(1) },
        // refunded elsewhere already (gateway says so) -> settled without a second refund
        { orderId: 'o_ext', competitionId: 'c1', status: 'pending', paymentId: 'pay_ext', capturedAt: minsAgo(12) }
      ];
      clearStubs();
      installStore(docs);
      CompetitionRegistration.exists = async ({ paymentId }) => paymentId === 'pay_reg';
      const recorded = [];
      Competition.updateOne = async (q, update) => { if (update.$push && update.$push.refunds) recorded.push({ q, record: update.$push.refunds }); return {}; };

      const refundCalls = [];
      const orderOf = Object.fromEntries(docs.map((d) => [d.paymentId, d.orderId]));
      const razorpay = {
        payments: {
          fetch: async (id) => ({
            id, order_id: orderOf[id], amount: 1000,
            status: id === 'pay_ext' ? 'refunded' : 'captured',
            amount_refunded: id === 'pay_ext' ? 1000 : 0
          }),
          refund: async (id, opts) => { refundCalls.push({ id, opts }); return { id: `rfnd_${id}`, status: 'processed' }; }
        }
      };

      const outcomes = await orders.reconcileStaleOrders({ razorpay, now: NOW, logger: quietLogger });
      const byId = Object.fromEntries(docs.map((d) => [d.orderId, d]));
      assert(refundCalls.length === 1 && refundCalls[0].id === 'pay_stale' && refundCalls[0].opts.amount === 1000,
        'Reconciler refunds only the stale, captured, unregistered payment (full amount)');
      assert(byId.o_stale.status === 'refunded' && byId.o_stale.refundId === 'rfnd_pay_stale', 'Refunded order is marked refunded with its refund id');
      assert(recorded.length === 1 && recorded[0].q._id === 'c1' && recorded[0].record.paymentId === 'pay_stale'
        && recorded[0].record.name === 'Asha' && /10 minutes/.test(recorded[0].record.reason),
        'The refund is recorded in Competition.refunds like the other automatic refunds');
      assert(byId.o_fresh.status === 'pending' && byId.o_unpaid.status === 'pending', 'Payments younger than 10 minutes and unpaid orders are left alone');
      assert(byId.o_reg.status === 'registered', 'An order whose payment already has a registration is marked registered, not refunded');
      assert(byId.o_done.status === 'registered' && byId.o_refunded.status === 'refunded' && byId.o_busy.status === 'registering',
        'Settled orders and orders held by /register are skipped');
      assert(byId.o_ext.status === 'refunded', 'A payment already refunded at the gateway is settled without a second refund');
      assert(outcomes.length === 3, 'Reconciler processed exactly the three eligible orders');

      const again = await orders.reconcileStaleOrders({ razorpay, now: NOW + 60 * 1000, logger: quietLogger });
      assert(again.length === 0 && refundCalls.length === 1, 'A second pass refunds nothing more');
    }

    // Two instances racing for the same order: only one claim can win.
    {
      const NOW = Date.parse('2026-10-04T12:00:00Z');
      const docs = [{ orderId: 'o_race', competitionId: 'c1', status: 'pending', paymentId: 'pay_race', capturedAt: new Date(NOW - 20 * 60 * 1000) }];
      clearStubs();
      installStore(docs);
      CompetitionRegistration.exists = async () => false;
      Competition.updateOne = async () => ({});
      const refundCalls = [];
      const razorpay = {
        payments: {
          fetch: async (id) => {
            await new Promise((r) => setTimeout(r, 5));
            return { id, order_id: 'o_race', amount: 1000, status: 'captured', amount_refunded: 0 };
          },
          refund: async (id) => { refundCalls.push(id); return { id: 'rfnd_race', status: 'processed' }; }
        }
      };
      const [a, b] = await Promise.all([
        orders.reconcileStaleOrders({ razorpay, now: NOW, logger: quietLogger }),
        orders.reconcileStaleOrders({ razorpay, now: NOW, logger: quietLogger })
      ]);
      assert(refundCalls.length === 1 && a.length + b.length === 1 && docs[0].status === 'refunded',
        'Two concurrent reconcilers never double-refund (atomic pending -> processing claim)');

      // /register racing the reconciler: the reconciler's claim blocks registration's claim.
      const docs2 = [{ orderId: 'o_r2', status: 'processing', paymentId: 'pay_r2', claimedAt: new Date() }];
      installStore(docs2);
      const claim = await orders.claimForRegistration({ orderId: 'o_r2', paymentId: 'pay_r2' });
      assert(claim.state === 'processing' && docs2[0].status === 'processing', '/register cannot claim an order the reconciler is refunding');

      // ...and the reverse: a registration claim blocks the reconciler.
      const docs3 = [{ orderId: 'o_r3', status: 'pending', paymentId: 'pay_r3', capturedAt: new Date(NOW - 30 * 60 * 1000) }];
      installStore(docs3);
      const regClaim = await orders.claimForRegistration({ orderId: 'o_r3', paymentId: 'pay_r3', now: NOW });
      const out = await orders.reconcileStaleOrders({ razorpay, now: NOW + 1000, logger: quietLogger });
      assert(regClaim.state === 'claimed' && out.length === 0 && docs3[0].status === 'registering', 'The reconciler skips an order /register is holding');

      // A refund failure is terminal (refund_failed) and recorded, never retried blindly.
      const docs4 = [{ orderId: 'o_fail', competitionId: 'c1', status: 'pending', paymentId: 'pay_fail', capturedAt: new Date(NOW - 30 * 60 * 1000) }];
      installStore(docs4);
      const pushed = [];
      Competition.updateOne = async (q, u) => { pushed.push(u.$push.refunds); return {}; };
      const failing = {
        payments: {
          fetch: async (id) => ({ id, order_id: 'o_fail', amount: 1000, status: 'captured', amount_refunded: 0 }),
          refund: async () => { throw new Error('gateway down'); }
        }
      };
      await orders.reconcileStaleOrders({ razorpay: failing, now: NOW, logger: quietLogger });
      const retry = await orders.reconcileStaleOrders({ razorpay: failing, now: NOW + 120000, logger: quietLogger });
      assert(docs4[0].status === 'refund_failed' && pushed.length === 1 && pushed[0].status === 'failed' && retry.length === 0,
        'A failed refund is recorded as failed for the admin and not retried automatically');
    }

    // Background job guard.
    assert(orders.startCompetitionOrderReconciler({ getRazorpay: () => null, env: { NODE_ENV: 'test', RAZORPAY_KEY_ID: 'k', RAZORPAY_KEY_SECRET: 's' } }) === null
      && orders.startCompetitionOrderReconciler({ getRazorpay: () => null, env: { DISABLE_BACKGROUND_JOBS: 'true', RAZORPAY_KEY_ID: 'k', RAZORPAY_KEY_SECRET: 's' } }) === null
      && orders.startCompetitionOrderReconciler({ getRazorpay: () => null, env: {} }) === null,
      'Reconciler does not start under tests, with DISABLE_BACKGROUND_JOBS, or without Razorpay keys');
  } finally {
    clearStubs();
    if (savedSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET; else process.env.RAZORPAY_WEBHOOK_SECRET = savedSecret;
  }
}

module.exports = { runCompetitionOrderTests };

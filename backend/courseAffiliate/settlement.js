// Resumable accounting writes. No bank transfer or outgoing mail is performed
// here. Durable operation plans survive process crashes on standalone MongoDB
// as well as replica sets; unique ledger keys make retries safe.
const { CourseAffiliateSale: Sale, CourseAffiliateLedger: Ledger,
  CourseAffiliatePayout: Payout } = require('./models');

async function ensureLedger(entry, key) {
  try {
    await Ledger.updateOne(key, { $setOnInsert: entry }, { upsert: true });
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
  const saved = await Ledger.findOne(key).lean();
  if (!saved || saved.amountPaise !== entry.amountPaise
      || String(saved.affiliateId) !== String(entry.affiliateId)) {
    throw new Error('Accounting entry conflicts with the recorded settlement; reconciliation required.');
  }
}

async function resumeRefund(sale) {
  const op = sale.pendingRefund;
  if (!op) return sale;
  // Synchronise pending credits/reversals BEFORE clearing the operation. A
  // fully refunded held sale contributes neither a pending credit nor debit.
  if (op.ledgerStatus !== 'pending') {
    await Ledger.updateMany({ saleId: sale._id, status: 'pending' },
      { $set: { status: op.ledgerStatus } });
  }
  if (op.deltaPaise !== 0) {
    const refundKey = `refund:${sale._id}:${op.reference}`;
    await ensureLedger({
      affiliateId: sale.affiliateId, saleId: sale._id, type: 'REFUND_REVERSAL',
      amountPaise: op.deltaPaise, direction: op.deltaPaise < 0 ? 'debit' : 'credit',
      status: op.ledgerStatus, refundKey, availableAt: sale.availableAt,
      description: `Refund ${op.reference}`
    }, { refundKey });
  }
  await Sale.updateOne({ _id: sale._id, 'pendingRefund.reference': op.reference }, {
    $addToSet: { processedRefundIds: op.reference }, $set: { pendingRefund: null }
  });
  return Sale.findById(sale._id);
}

async function payoutPlan(affiliateId, amount) {
  const sales = await Sale.find({ affiliateId, commissionStatus: 'available' }).sort({ purchasedAt: 1, _id: 1 }).lean();
  const plan = [];
  let left = amount;
  for (const sale of sales) {
    if (left <= 0) break;
    const take = Math.min(left, Math.max(0, sale.netCommissionPaise - (sale.allocatedPaidPaise || 0)));
    if (take > 0) { plan.push({ saleId: sale._id, amountPaise: take }); left -= take; }
  }
  // Bonuses/manual credits need no sale allocation; the payout ledger remains
  // authoritative for the complete amount actually paid by the owner.
  return plan;
}

async function resumePayout(payout) {
  if (payout.status !== 'paid') return payout;
  if (payout.settlementCompleteAt) return payout;
  const amount = payout.paidAmountPaise;
  if (!(amount > 0)) throw new Error('Paid payout has no valid recorded amount; reconciliation required.');
  await ensureLedger({
    affiliateId: payout.affiliateId, type: 'PAYOUT', amountPaise: -amount,
    direction: 'debit', status: 'paid', payoutId: payout._id,
    description: `Payout ${payout.utr}`
  }, { payoutId: payout._id, type: 'PAYOUT' });
  // The allocation and its idempotency marker change in the SAME sale write.
  // Retrying after any individual sale write cannot allocate the amount twice.
  if (payout.settlementVersion === 1) {
    for (const part of payout.allocationPlan || []) {
      await Sale.updateOne({ _id: part.saleId, allocatedPayoutIds: { $ne: payout._id } }, {
        $inc: { allocatedPaidPaise: part.amountPaise }, $addToSet: { allocatedPayoutIds: payout._id }
      });
      await Sale.updateOne({ _id: part.saleId, commissionStatus: 'available',
        $expr: { $gte: ['$allocatedPaidPaise', '$netCommissionPaise'] } },
      { $set: { commissionStatus: 'paid' } });
    }
  }
  // Keep the unique openFor reservation until all financial writes succeeded.
  await Payout.updateOne({ _id: payout._id, status: 'paid' }, {
    $set: { settlementCompleteAt: new Date() }, $unset: { openFor: 1 }
  });
  return Payout.findById(payout._id);
}

async function recover(scope = {}) {
  let batch;
  do {
    batch = await Sale.find({ ...scope, pendingRefund: { $ne: null } }).limit(200);
    for (const sale of batch) await resumeRefund(sale);
  } while (batch.length === 200);
  do {
    batch = await Payout.find({ ...scope, status: 'paid', settlementVersion: 1,
      settlementCompleteAt: null }).limit(200);
    for (const payout of batch) await resumePayout(payout);
  } while (batch.length === 200);
}

async function releaseDue(scope = {}) {
  const now = new Date();
  let due;
  do {
    due = await Sale.find({ ...scope, commissionStatus: 'pending', pendingRefund: null,
      availableAt: { $lte: now } }).limit(200);
    for (const sale of due) {
      await Sale.updateOne({ _id: sale._id, commissionStatus: 'pending', pendingRefund: null,
        netCommissionPaise: sale.netCommissionPaise }, { $set: {
        commissionStatus: sale.netCommissionPaise > 0 ? 'available' : 'refunded',
        commissionReleasedAt: sale.netCommissionPaise > 0 ? now : null
      } });
    }
  } while (due.length === 200);
  // Reconcile from the pending ledger too, so an already-available sale whose
  // ledger write failed is rediscovered. A stale sale read is guarded below.
  let cursor;
  let pending;
  do {
    pending = await Ledger.find({ ...scope, status: 'pending', saleId: { $ne: null },
      ...(cursor ? { _id: { $gt: cursor } } : {}) }).sort({ _id: 1 }).limit(300).lean();
    const sales = await Sale.find({ _id: { $in: pending.map(entry => entry.saleId) } }).lean();
    const byId = new Map(sales.map(sale => [String(sale._id), sale]));
    for (const entry of pending) {
      const sale = byId.get(String(entry.saleId));
      if (!sale || sale.pendingRefund || sale.commissionStatus === 'pending'
          || !sale.availableAt || sale.availableAt > now) continue;
      const status = sale.commissionReleasedAt || ['available', 'paid', 'reversed'].includes(sale.commissionStatus)
        ? 'available' : 'refunded';
      await Ledger.updateOne({ _id: entry._id, status: 'pending' }, { $set: { status } });
    }
    if (pending.length) cursor = pending[pending.length - 1]._id;
  } while (pending.length === 300);
}

module.exports = { ensureLedger, resumeRefund, payoutPlan, resumePayout, recover, releaseDue };

// Fault-injection checks run in ordinary CI without a database. The optional
// *_flow suite also exercises these operations with real isolated MongoDB.
require('./testConfigPlaceholders');
const { CourseAffiliateSale: Sale, CourseAffiliateLedger: Ledger,
  CourseAffiliatePayout: Payout } = require('../courseAffiliate/models');
const settlement = require('../courseAffiliate/settlement');

async function runAffiliateSettlementTests(assert) {
  const originals = [Sale, Ledger, Payout].map(model => [model,
    Object.fromEntries(['find', 'findOne', 'findById', 'updateOne', 'updateMany'].map(k => [k, model[k]]))]);
  try {
    const entries = new Map(); let fail = true;
    Ledger.updateMany = async () => {};
    Ledger.updateOne = async (key, update) => {
      if (fail) { fail = false; throw new Error('injected write failure'); }
      const k = JSON.stringify(key); if (!entries.has(k)) entries.set(k, update.$setOnInsert);
    };
    Ledger.findOne = key => ({ lean: async () => entries.get(JSON.stringify(key)) });
    const sale = { _id: 'sale', affiliateId: 'partner', pendingRefund: {
      reference: 'refund', ledgerStatus: 'available', deltaPaise: -1000 } };
    Sale.updateOne = async () => { sale.pendingRefund = null; };
    Sale.findById = async () => sale;
    let failed = false;
    try { await settlement.resumeRefund(sale); } catch (err) { failed = /injected/.test(err.message); }
    assert(failed && Boolean(sale.pendingRefund), 'A failed reversal leaves its durable refund operation pending');
    await settlement.resumeRefund(sale); await settlement.resumeRefund(sale);
    assert(!sale.pendingRefund && entries.size === 1, 'Refund recovery creates one reversal and then clears its operation');

    fail = true;
    const payout = { _id: 'payout', affiliateId: 'partner', status: 'paid', paidAmountPaise: 1000,
      settlementVersion: 1, allocationPlan: [], openFor: 'partner' };
    Payout.updateOne = async () => { payout.settlementCompleteAt = new Date(); delete payout.openFor; };
    Payout.findById = async () => payout;
    failed = false;
    try { await settlement.resumePayout(payout); } catch (err) { failed = /injected/.test(err.message); }
    assert(failed && payout.openFor && !payout.settlementCompleteAt, 'A failed payout debit keeps its unique reservation');
    await settlement.resumePayout(payout); await settlement.resumePayout(payout);
    assert(!payout.openFor && payout.settlementCompleteAt && entries.size === 2,
      'Payout recovery writes one debit before releasing the reservation');

    const held = { _id: 'held', netCommissionPaise: 1000, commissionStatus: 'pending', availableAt: new Date(0) };
    const credit = { _id: 'credit', saleId: 'held', status: 'pending' };
    Sale.find = query => query.commissionStatus
      ? { limit: async () => held.commissionStatus === 'pending' ? [held] : [] }
      : { lean: async () => [held] };
    Sale.updateOne = async () => { held.commissionStatus = 'available'; held.commissionReleasedAt = new Date(); };
    Ledger.find = () => ({ sort: () => ({ limit: () => ({ lean: async () => credit.status === 'pending' ? [credit] : [] }) }) });
    fail = true;
    Ledger.updateOne = async () => { if (fail) { fail = false; throw Error('injected'); } credit.status = 'available'; };
    failed = false;
    try { await settlement.releaseDue(); } catch (err) { failed = /injected/.test(err.message); }
    assert(failed && held.commissionStatus === 'available' && credit.status === 'pending', 'Release failure is observable before reporting a balance');
    await settlement.releaseDue();
    assert(credit.status === 'available', 'An already-available sale with a pending ledger is rediscovered on retry');
  } finally {
    for (const [model, methods] of originals) Object.assign(model, methods);
  }
}
module.exports = { runAffiliateSettlementTests };

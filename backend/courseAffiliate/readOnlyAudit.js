// Deliberately independent of service/settlement/mail. Read stored BSON without
// Mongoose defaults, save hooks, settings migration or accounting recovery.
const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const models = require('./models');
const EmailLog = require('../models/EmailLog');
const { verifySuperAdminReadOnly } = require('../middleware/authMiddleware');

const fingerprint = value => value ? `sha256:${crypto.createHash('sha256').update(String(value)).digest('hex')}` : null;
const fields = names => Object.fromEntries(('_id ' + names + ' createdAt updatedAt').split(/\s+/).map(key => [key, 1]));
// Inclusion projections are the boundary: never return arbitrary document spreads
// without projection. Names, contacts, destinations, tokens, notes and mail error
// bodies are intentionally absent. References are fingerprints for matching only.
const specs = {
  settings: ['CourseAffiliateSettings', 'singleton programEnabled applicationsEnabled studentCourseRequestsEnabled affiliateCourseRequestsEnabled defaultCommissionBps defaultStudentDiscountBps minCommissionBps maxCommissionBps attributionWindowDays holdDays minimumPayoutPaise selfReferralAllowed termsVersion'],
  partners: ['CourseAffiliateProfile', 'affiliateCode status commissionRateOverrideBps approvedAt termsAcceptedVersion termsAcceptedAt'],
  courses: ['CourseAffiliateCourseConfig', 'course affiliateEnabled commissionRateBps couponAllowed referralAllowed'],
  'pair-rates': ['CourseAffiliatePairRate', 'affiliateId course rateBps'],
  coupons: ['CourseAffiliateCoupon', 'code affiliateId isActive isPrimary discountType discountBps discountPaise appliesTo validFrom validTo maxUses perUserLimit usedCount commissionRateBps'],
  sales: ['CourseAffiliateSale', 'affiliateId course courseId attributionSource couponId originalAmountPaise discountAmountPaise eligibleAmountPaise refundedAmountPaise commissionRateBps commissionAmountPaise reversedCommissionPaise netCommissionPaise allocatedPaidPaise commissionStatus availableAt purchasedAt commissionReleasedAt allocatedPayoutIds razorpayPaymentId razorpayOrderId orderRef processedRefundIds pendingRefund.reference pendingRefund.amountPaise pendingRefund.deltaPaise pendingRefund.previousStatus pendingRefund.ledgerStatus pendingRefund.startedAt'],
  ledger: ['CourseAffiliateLedger', 'affiliateId type amountPaise direction status saleId payoutId refundKey availableAt'],
  payouts: ['CourseAffiliatePayout', 'affiliateId amountPaise paidAmountPaise status method requestedAt paidAt settlementVersion settlementCompleteAt allocationPlan.saleId allocationPlan.amountPaise openFor utr'],
  refunds: ['CourseAffiliateRefundEvent', 'reference paymentId amountPaise appliedAt'],
  emails: [null, 'key kind status sentAt'],
  webhooks: ['CourseAffiliateWebhookEvent', 'eventId eventType status leaseExpiresAt completedAt']
};
const scoped = new Set(['partners', 'pair-rates', 'coupons', 'sales', 'ledger', 'payouts']);
const refs = ['razorpayPaymentId', 'razorpayOrderId', 'orderRef', 'refundKey', 'utr', 'reference', 'paymentId', 'key', 'eventId'];

function redact(row) {
  for (const key of refs) {
    if (Object.hasOwn(row, key)) {
      // Refund ledger keys also contain the sale id; expose the reference's
      // fingerprint separately to join it to sale and refund-event records.
      if (key === 'refundKey' && /^refund:[a-f0-9]{24}:/i.test(row[key] || '')) {
        row.refundReferenceFingerprint = fingerprint(row[key].split(':').slice(2).join(':'));
      }
      row[key + 'Fingerprint'] = fingerprint(row[key]);
      delete row[key];
    }
  }
  if (Array.isArray(row.processedRefundIds)) {
    row.processedRefundFingerprints = row.processedRefundIds.map(fingerprint);
    delete row.processedRefundIds;
  }
  if (row.pendingRefund && Object.hasOwn(row.pendingRefund, 'reference')) {
    row.pendingRefund.referenceFingerprint = fingerprint(row.pendingRefund.reference);
    delete row.pendingRefund.reference;
  }
  return row;
}

const router = express.Router();
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  next();
});
router.use(verifySuperAdminReadOnly);
router.use((req, res, next) => {
  if (req.method !== 'GET') return res.set('Allow', 'GET').status(405).json({ error: 'Audit supports GET only.' });
  next();
});
router.get('/:section', async (req, res) => {
  const section = req.params.section;
  if (!Object.hasOwn(specs, section) && section !== 'balances') return res.status(404).json({ error: 'Unknown audit section.' });
  const { page = '1', affiliateId } = req.query;
  if (Object.keys(req.query).some(key => !['page', 'affiliateId'].includes(key))
      || typeof page !== 'string' || !/^[1-9]\d{0,3}$/.test(page)
      || (affiliateId !== undefined && (typeof affiliateId !== 'string' || !/^[a-f0-9]{24}$/i.test(affiliateId)))) {
    return res.status(400).json({ error: 'Use a valid page and optional partner record ID.' });
  }
  if (affiliateId && !scoped.has(section) && section !== 'balances') {
    return res.status(400).json({ error: 'This section is global; remove the partner filter.' });
  }
  const startedAt = new Date().toISOString();
  const meta = { mode: 'stored-read-only', startedAt, historicalRatesRecalculated: false,
    consistency: 'Live reads, not an atomic snapshot. Stored balances may include overdue holds or incomplete settlements.' };
  try {
    const id = affiliateId ? new mongoose.Types.ObjectId(affiliateId) : null;
    if (section === 'balances') {
      if (!id) return res.status(400).json({ error: 'Choose a partner record ID for stored balances.' });
      const partner = await models.CourseAffiliateProfile.collection.findOne({ _id: id }, { projection: { _id: 1 }, maxTimeMS: 5000 });
      if (!partner) return res.status(404).json({ error: 'Stored partner not found.' });
      const rows = await models.CourseAffiliateLedger.collection.aggregate([
        { $match: { affiliateId: id } },
        { $group: { _id: { status: '$status', type: '$type' }, amountPaise: { $sum: '$amountPaise' }, entries: { $sum: 1 } } },
        { $sort: { '_id.status': 1, '_id.type': 1 } }
      ], { maxTimeMS: 5000 }).toArray();
      let pendingPaise = 0, availablePaise = 0, paidPaise = 0;
      for (const row of rows) {
        if (row._id.status === 'pending') pendingPaise += row.amountPaise;
        if (row._id.status === 'available') availablePaise += row.amountPaise;
        if (row._id.type === 'PAYOUT' && row._id.status === 'paid') {
          availablePaise += row.amountPaise;
          paidPaise -= row.amountPaise;
        }
      }
      return res.json({ ...meta, completedAt: new Date().toISOString(), affiliateId,
        summary: { pendingPaise, availablePaise, paidPaise, outstandingPaise: pendingPaise + availablePaise },
        items: rows, total: rows.length, page: 1, limit: rows.length });
    }
    const [modelName, names] = specs[section];
    const collection = (modelName ? models[modelName] : EmailLog).collection;
    const filter = section === 'settings' ? { singleton: 'default' }
      : section === 'emails' ? { kind: /^affiliate_/ } : {};
    if (id) filter[section === 'partners' ? '_id' : 'affiliateId'] = id;
    const limit = 50;
    const [items, total] = await Promise.all([
      collection.find(filter, { projection: fields(names), maxTimeMS: 5000 })
        .sort({ _id: 1 }).skip((Number(page) - 1) * limit).limit(limit).toArray(),
      collection.countDocuments(filter, { maxTimeMS: 5000 })
    ]);
    return res.json({ ...meta, completedAt: new Date().toISOString(), items: items.map(redact), total,
      page: Number(page), limit, ...(section === 'settings' ? { settingsMissing: total === 0 } : {}),
      ...(section === 'emails' ? { emailScope: 'affiliate_* only; sent means SMTP accepted, not inbox delivery. Recipient and error details omitted.' } : {}) });
  } catch (_) {
    // Driver errors can contain connection details or private query values.
    return res.status(503).json({ error: 'Stored audit data is unavailable. No recovery was attempted.' });
  }
});
router.use((req, res) => res.status(404).json({ error: 'Unknown audit section.' }));
module.exports = router;

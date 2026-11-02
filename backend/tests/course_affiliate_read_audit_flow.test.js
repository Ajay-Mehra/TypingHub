// No server.js or production credentials. Explicit loopback throwaway DB only.
const uri = process.env.COURSE_AFFILIATE_TEST_MONGO_URI || '';
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(uri)) {
  console.log('Read-only audit integration skipped: isolated loopback Mongo required.');
  process.exit(0);
}
Object.assign(process.env, { NODE_ENV: 'test', MONGO_URI: uri, ACCESS_TOKEN_SECRET: 'audit-test-only',
  DEFAULT_ADMIN_EMAIL: 'owner@example.invalid', EMAIL_USER: '', EMAIL_PASS: '', DISABLE_RATE_LIMIT: 'true' });
require('./testConfigPlaceholders');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const mongoose = require('mongoose');
const express = require('express');
const jwt = require('jsonwebtoken');
const models = require('../courseAffiliate/models');
const Admin = require('../models/Admin');
const EmailLog = require('../models/EmailLog');
const mailer = require('../utils/mailer');
let mails = 0, recovery = 0;
mailer.__setTransportForTests({ sendMail: async () => { mails++; throw Error('Audit sent email'); } });
require('../utils/transactionalEmails').dispatch = () => { mails++; throw Error('Audit dispatched email'); };
const settlement = require('../courseAffiliate/settlement');
for (const key of ['recover', 'releaseDue', 'resumeRefund', 'resumePayout']) {
  settlement[key] = async () => { recovery++; throw Error('Audit invoked recovery'); };
}
const { CourseAffiliateSettings: Settings, CourseAffiliateProfile: Profile,
  CourseAffiliateSale: Sale, CourseAffiliateLedger: Ledger, CourseAffiliatePayout: Payout } = models;
const affiliateRouter = require('../courseAffiliate/routes');
const id = () => new mongoose.Types.ObjectId();
const hash = value => 'sha256:' + crypto.createHash('sha256').update(value).digest('hex');
let passed = 0;
const check = async (name, test) => { await test(); passed++; console.log('PASS', name); };
(async () => {
  await mongoose.connect(uri, { dbName: 'affiliate_read_audit_isolated', monitorCommands: true });
  let server, observing = false;
  const commands = [];
  let writeAggregation = false;
  const commandListener = event => {
    if (!observing) return;
    commands.push(event.commandName);
    if ((event.command.pipeline || []).some(stage => Object.hasOwn(stage, '$out') || Object.hasOwn(stage, '$merge'))) writeAggregation = true;
  };
  mongoose.connection.getClient().on('commandStarted', commandListener);
  const collections = Object.values(mongoose.models);
  const snapshot = async () => JSON.stringify(await Promise.all(collections.map(model => model.collection.find({}).sort({ _id: 1 }).toArray())));
  const readOnly = async task => {
    const before = await snapshot(); commands.length = 0; writeAggregation = false; observing = true;
    try { await task(); } finally { observing = false; }
    assert.equal(await snapshot(), before, 'Every stored document must remain byte-equivalent');
    assert(commands.length > 0, 'Monitor actually observed DB reads');
    assert(commands.every(name => ['find', 'aggregate', 'getMore', 'killCursors'].includes(name)), `Non-read Mongo commands: ${commands}`);
    assert.equal(writeAggregation, false, 'Aggregate pipelines must not use $out or $merge');
    assert.equal(mails, 0); assert.equal(recovery, 0);
  };
  try {
    await mongoose.connection.dropDatabase();
    await Promise.all(collections.map(model => model.init()));
    const owner = id(), partner = id(), other = id(), sale = id(), payout = id(), course = id();
    const past = new Date('2020-01-01');
    await Admin.collection.insertOne({ _id: owner, name: 'PRIVATE_PERSON', email: 'PRIVATE_EMAIL@example.invalid',
      isApproved: true, role: 'super_admin', tokenVersion: 2, lastSeenAt: past });
    await Profile.collection.insertOne({ _id: partner, affiliateCode: 'AUDIT', status: 'active', commissionRateOverrideBps: 4000,
      email: 'PRIVATE_EMAIL@example.invalid', mobile: 'PRIVATE_MOBILE', claimCodeHash: 'PRIVATE_TOKEN',
      payoutProfile: { bankAccount: 'PRIVATE_BANK', upiId: 'PRIVATE_UPI', ifsc: 'PRIVATE_IFSC' }, internalNotes: 'PRIVATE_NOTE' });
    await models.CourseAffiliateCourseConfig.collection.insertOne({ course, affiliateEnabled: true, commissionRateBps: 4500 });
    await models.CourseAffiliatePairRate.collection.insertOne({ course, affiliateId: partner, rateBps: 3000 });
    await models.CourseAffiliateCoupon.collection.insertOne({ code: 'AUDIT', affiliateId: partner, isActive: true, validTo: past, commissionRateBps: 2000 });
    await Sale.collection.insertOne({ _id: sale, affiliateId: partner, studentId: id(), customerLabel: 'PRIVATE_PERSON',
      course, courseId: 'offline-course', commissionRateBps: 2500, commissionAmountPaise: 2500, netCommissionPaise: 2000,
      eligibleAmountPaise: 10000, originalAmountPaise: 10000, refundedAmountPaise: 2000, reversedCommissionPaise: 500,
      commissionStatus: 'pending', availableAt: past, allocatedPayoutIds: [payout], allocatedPaidPaise: 300,
      razorpayPaymentId: 'pay_PRIVATE_REFERENCE', processedRefundIds: ['rfnd_PRIVATE_REFERENCE'],
      pendingRefund: { reference: 'rfnd_PRIVATE_REFERENCE', amountPaise: 2000, deltaPaise: -500, ledgerStatus: 'pending', privateNote: 'PRIVATE_NOTE' } });
    await Ledger.collection.insertMany([
      { affiliateId: partner, saleId: sale, type: 'SALE_COMMISSION', direction: 'credit', amountPaise: 2500, status: 'pending', description: 'PRIVATE_NOTE' },
      { affiliateId: partner, saleId: sale, type: 'REFUND_REVERSAL', direction: 'debit', amountPaise: -500, status: 'pending', refundKey: `refund:${sale}:rfnd_PRIVATE_REFERENCE` },
      { affiliateId: partner, type: 'BONUS', direction: 'credit', amountPaise: 1000, status: 'available' },
      { affiliateId: partner, payoutId: payout, type: 'PAYOUT', direction: 'debit', amountPaise: -300, status: 'paid' },
      { affiliateId: other, type: 'BONUS', direction: 'credit', amountPaise: 9999, status: 'available' }
    ]);
    await Payout.collection.insertOne({ _id: payout, affiliateId: partner, amountPaise: 500, paidAmountPaise: 300, status: 'paid',
      settlementVersion: 1, settlementCompleteAt: null, openFor: partner, utr: 'PRIVATE_UTR',
      allocationPlan: [{ saleId: sale, amountPaise: 300, hidden: 'PRIVATE_NOTE' }], destinationSnapshot: { bankAccount: 'PRIVATE_BANK' }, note: 'PRIVATE_NOTE' });
    await models.CourseAffiliateRefundEvent.collection.insertOne({ reference: 'rfnd_PRIVATE_REFERENCE', paymentId: 'pay_PRIVATE_REFERENCE', amountPaise: 2000, appliedAt: null });
    await models.CourseAffiliateWebhookEvent.collection.insertOne({ eventId: 'PRIVATE_EVENT', status: 'processing', leaseToken: 'PRIVATE_TOKEN', leaseExpiresAt: past });
    await EmailLog.collection.insertMany([
      { key: 'affiliate_sale:' + sale, kind: 'affiliate_sale', status: 'failed', recipient: 'PRIVATE_EMAIL@example.invalid', error: 'PRIVATE_SMTP_ERROR' },
      { key: 'private-welcome', kind: 'welcome', status: 'sent', recipient: 'PRIVATE_EMAIL@example.invalid' }
    ]);
    const app = express(); app.use('/api/course-affiliates', affiliateRouter);
    await new Promise(resolve => { server = app.listen(0, '127.0.0.1', resolve); });
    const token = (extra = {}) => jwt.sign({ id: String(owner), role: 'super_admin', tokenVersion: 2, ...extra }, 'audit-test-only');
    const call = async (section, options = {}) => {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/course-affiliates/read-only-audit/${section}`, {
        method: options.method || 'GET', headers: options.noToken ? {} : { Authorization: `Bearer ${options.token || token()}` }
      });
      return { status: response.status, headers: response.headers, body: await response.json() };
    };
    await check('missing settings stay absent; audit does not seed defaults', () => readOnly(async () => {
      const result = await call('settings'); assert.equal(result.status, 200); assert(result.body.settingsMissing); assert.equal(result.body.items.length, 0);
    }));
    await Settings.collection.insertOne({ singleton: 'default', defaultCommissionBps: 1000, minCommissionBps: 700, maxCommissionBps: 1500 });
    await check('legacy settings read exactly as stored, with no migration or schema defaults', () => readOnly(async () => {
      const result = await call('settings'); assert.equal(result.body.items[0].defaultCommissionBps, 1000);
      assert.equal(result.body.items[0].holdDays, undefined);
    }));
    await check('all 12 sections are read-only; references correlate and private fields never leave the API', () => readOnly(async () => {
      const results = {};
      for (const section of ['settings', 'partners', 'courses', 'pair-rates', 'coupons', 'sales', 'ledger', 'payouts', 'refunds', 'emails', 'webhooks', `balances?affiliateId=${partner}`]) {
        const result = await call(section); assert.equal(result.status, 200, section);
        assert.equal(result.headers.get('cache-control'), 'no-store');
        assert.equal(result.body.historicalRatesRecalculated, false);
        assert(!JSON.stringify(result.body).includes('PRIVATE_'), section + ' must redact sensitive fields'); results[section] = result.body;
      }
      assert.equal(results.sales.items[0].commissionRateBps, 2500);
      assert.equal(results.sales.items[0].netCommissionPaise, 2000);
      assert.equal(results.sales.items[0].commissionStatus, 'pending');
      assert.equal(results.sales.items[0].razorpayPaymentIdFingerprint, results.refunds.items[0].paymentIdFingerprint);
      assert.equal(results.sales.items[0].pendingRefund.referenceFingerprint, hash('rfnd_PRIVATE_REFERENCE'));
      assert.equal(results.ledger.items.find(row => row.type === 'REFUND_REVERSAL').refundReferenceFingerprint, results.refunds.items[0].referenceFingerprint);
      assert.equal(results.payouts.items[0].amountPaise, 500); assert.equal(results.payouts.items[0].paidAmountPaise, 300);
      assert.equal(results.payouts.items[0].settlementCompleteAt, null);
      assert.equal(results.emails.total, 1); assert.equal(results.emails.items[0].status, 'failed');
      assert.deepEqual(results[`balances?affiliateId=${partner}`].summary,
        { pendingPaise: 2000, availablePaise: 700, paidPaise: 300, outstandingPaise: 2700 });
    }));
    await Profile.collection.insertMany(Array.from({ length: 52 }, (_, i) => ({ affiliateCode: 'PAGE' + i, status: 'active' })));
    await check('bounded pagination and partner filters do not mix another partner ledger', () => readOnly(async () => {
      const first = (await call('partners')).body, second = (await call('partners?page=2')).body;
      assert.equal(first.total, 53); assert.equal(first.items.length, 50); assert.equal(second.items.length, 3);
      assert(!second.items.some(row => first.items.some(otherRow => row._id === otherRow._id)));
      const filtered = (await call(`ledger?affiliateId=${partner}`)).body;
      assert.equal(filtered.total, 4); assert(filtered.items.every(row => row.affiliateId === String(partner)));
      assert.equal((await call('balances')).status, 400);
      assert.equal((await call(`balances?affiliateId=${id()}`)).status, 404);
      assert.equal((await call('partners?page=0')).status, 400);
      assert.equal((await call('partners?page=10000')).status, 400);
      assert.equal((await call('partners?affiliateId[$ne]=x')).status, 400);
      assert.equal((await call(`emails?affiliateId=${partner}`)).status, 400);
      assert.equal((await call('unknown')).status, 404);
      for (const method of ['POST', 'PATCH', 'PUT', 'DELETE']) assert.equal((await call('settings', { method })).status, 405);
    }));
    await check('HTTP authentication denies absent, student, expired and revoked credentials without writes', () => readOnly(async () => {
      assert.equal((await call('sales', { noToken: true })).status, 401);
      assert.equal((await call('sales', { token: token({ role: 'user' }) })).status, 403);
      assert.equal((await call('sales', { token: token({ exp: 1 }) })).status, 401);
      assert.equal((await call('sales', { token: token({ tokenVersion: 1 }) })).status, 401);
    }));
    for (const change of [{ role: 'sub_admin' }, { role: 'super_admin', isApproved: false }]) {
      await Admin.collection.updateOne({ _id: owner }, { $set: change });
      await check('live role/approval revocation rejects access without presence writes', () => readOnly(async () => assert.equal((await call('sales')).status, 403)));
    }
    await Admin.collection.updateOne({ _id: owner }, { $set: { isApproved: true } });
    await check('read failure returns a safe error, without repair or leaked driver details', () => readOnly(async () => {
      const find = Sale.collection.find;
      Sale.collection.find = () => { throw Error('PRIVATE_CONNECTION_DETAILS'); };
      try { const result = await call('sales'); assert.equal(result.status, 503); assert(!JSON.stringify(result.body).includes('PRIVATE_')); }
      finally { Sale.collection.find = find; }
    }));
    console.log(`${passed} read-only audit integration scenarios passed. Zero observed write commands, mail calls or recovery calls.`);
  } finally {
    observing = false;
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

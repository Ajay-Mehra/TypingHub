// Explicit loopback throwaway DB only; fake gateway/mail, no server.js/.env.
const uri = process.env.COURSE_AFFILIATE_TEST_MONGO_URI || '';
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(uri)) {
  console.log('affiliate extended integration skipped: isolated localhost DB required');
  process.exit(0);
}
Object.assign(process.env, { NODE_ENV: 'test', RAZORPAY_WEBHOOK_SECRET: 'offline-only-secret',
  AFFILIATE_PROGRAM_ENABLED: '', COURSE_REQUESTS_ENABLED: '' });
require('./testConfigPlaceholders');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const express = require('express');
const mail = require('../courseAffiliate/mail');
mail.sendPartnerMail = async () => ({ sent: true });
require('../utils/transactionalEmails').dispatch = () => {};
const models = require('../courseAffiliate/models');
const { CourseAffiliateProfile: Profile, CourseAffiliateSale: Sale,
  CourseAffiliateLedger: Ledger, CourseAffiliatePayout: Payout,
  CourseAffiliateWebhookEvent: Webhook } = models;
const service = require('../courseAffiliate/service');
const controller = require('../controllers/userController');
const Course = require('../models/Course');
const logic = require('../courseAffiliate/logic');
let count = 0;
const check = async (name, fn) => { await fn(); count++; console.log(`PASS ${name}`); };
(async () => {
  await mongoose.connect(uri, { dbName: 'affiliate_extended_isolated' });
  let server;
  try {
    await mongoose.connection.dropDatabase();
    await Promise.all([...Object.values(models), Course].map(m => m.init()));
    const profile = await Profile.create({ displayName: 'Offline Partner', email: 'period@example.invalid',
      affiliateCode: 'PERIOD', status: 'active' });
    await check('unfinished webhook claims are busy, expired leases recover, completed claims dedupe', async () => {
      const first = await service.claimWebhook('lease', 'test');
      assert(first.leaseToken); assert.equal((await service.claimWebhook('lease', 'test')).busy, true);
      await Webhook.updateOne({ eventId: 'lease' }, { $set: { leaseExpiresAt: new Date(0) } });
      const next = await service.claimWebhook('lease', 'test'); assert(next.leaseToken !== first.leaseToken);
      await service.releaseWebhook('lease', first.leaseToken);
      assert(await Webhook.exists({ eventId: 'lease', leaseToken: next.leaseToken }));
      await assert.rejects(() => service.completeWebhook('lease', first.leaseToken), /lease changed/);
      await service.completeWebhook('lease', next.leaseToken);
      assert.equal((await service.claimWebhook('lease', 'test')).duplicate, true);
      await Webhook.collection.insertOne({ eventId: 'legacy', eventType: 'test' });
      assert.equal((await service.claimWebhook('legacy', 'test')).duplicate, true);
    });
    const app = express();
    app.use(express.json({ verify: (req, res, buf) => { req.rawBody = buf; } }));
    app.use('/hooks', require('../courseAffiliate/routes'));
    await new Promise(resolve => { server = app.listen(0, '127.0.0.1', resolve); });
    const post = async (id, body) => {
      const raw = JSON.stringify(body);
      const response = await fetch(`http://127.0.0.1:${server.address().port}/hooks/webhooks/razorpay`, {
        method: 'POST', body: raw, headers: { 'Content-Type': 'application/json', 'x-razorpay-event-id': id,
          'x-razorpay-signature': crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(raw).digest('hex') }
      });
      return { status: response.status, body: await response.json() };
    };
    await check('HTTP delivery retries an abandoned claim instead of acknowledging a lost event', async () => {
      await service.claimWebhook('abandoned', 'test');
      await Webhook.updateOne({ eventId: 'abandoned' }, { $set: { leaseExpiresAt: new Date(0) } });
      const response = await post('abandoned', { event: 'test' });
      assert.equal(response.status, 200); assert(response.body.ignored); assert(!response.body.duplicate);
      assert.equal((await Webhook.findOne({ eventId: 'abandoned' })).status, 'completed');
    });
    await check('concurrent webhook receives retryable HTTP status until first delivery finishes', async () => {
      const oldFetch = service.fetchCourseOrder, oldFinish = controller.finalizeCoursePurchase;
      let unblock, started;
      const began = new Promise(resolve => { started = resolve; });
      service.fetchCourseOrder = async () => ({ notes: { purpose: 'typinghub_course' } });
      controller.finalizeCoursePurchase = async () => { started(); await new Promise(resolve => { unblock = resolve; }); return { status: 200, body: {} }; };
      try {
        const payload = { event: 'payment.captured', payload: { payment: { entity: { id: 'offline', order_id: 'offline' } } } };
        const first = post('concurrent', payload);
        await began;
        const second = await post('concurrent', payload); assert.equal(second.status, 503);
        unblock(); assert.equal((await first).status, 200);
        const third = await post('concurrent', payload); assert.equal(third.status, 200); assert(third.body.duplicate);
      } finally { if (unblock) unblock(); service.fetchCourseOrder = oldFetch; controller.finalizeCoursePurchase = oldFinish; }
    });
    await check('missing order verification and failed completion remain retryable', async () => {
      const oldFetch = service.fetchCourseOrder;
      const payload = { event: 'payment.captured', payload: { payment: { entity: { id: 'offline', order_id: 'offline' } } } };
      service.fetchCourseOrder = async () => null;
      try {
        assert.equal((await post('no-order', payload)).status, 500);
        assert.equal(await Webhook.countDocuments({ eventId: 'no-order' }), 0);
      } finally { service.fetchCourseOrder = oldFetch; }
      const oldComplete = service.completeWebhook;
      service.completeWebhook = async () => { throw Error('injected completion failure'); };
      try { assert.equal((await post('completion', { event: 'test' })).status, 500); }
      finally { service.completeWebhook = oldComplete; }
      assert.equal((await post('completion', { event: 'test' })).status, 200);
    });
    await check('approval retries reuse the reserved profile and preserve its agreed code/rate', async () => {
      const owner = { _id: new mongoose.Types.ObjectId() };
      const application = await models.CourseAffiliateApplication.create({ fullName: 'Retry Teacher', email: 'approval@example.invalid',
        mobile: '9000000000', partnerType: 'teacher', brandName: 'Offline school', preferredCode: 'APPROVAL' });
      const oldUpdate = models.CourseAffiliateApplication.findOneAndUpdate;
      models.CourseAffiliateApplication.findOneAndUpdate = async () => { throw Error('injected approval failure'); };
      try { await assert.rejects(() => service.approveApplication(owner, application._id, { affiliateCode: 'APPROVAL', commissionPercent: 25 }), /injected/); }
      finally { models.CourseAffiliateApplication.findOneAndUpdate = oldUpdate; }
      const reserved = await Profile.findOne({ applicationId: application._id }); assert(reserved);
      const retry = await service.approveApplication(owner, application._id, { affiliateCode: 'CHANGED', commissionPercent: 40 });
      assert.equal(String(retry.profile.id), String(reserved._id));
      assert.equal(retry.profile.affiliateCode, 'APPROVAL'); assert.equal(retry.profile.commissionRateOverrideBps, 2500);
      assert.equal(await Profile.countDocuments({ applicationId: application._id }), 1);
      assert.equal(await models.CourseAffiliateCoupon.countDocuments({ affiliateId: reserved._id }), 1);
      assert((await service.approveApplication(owner, application._id, {})).duplicate);
    });
    await check('Supreme Court referral lands on its own course and clicks use its catalogue id', async () => {
      const url = new URL(logic.buildReferralUrl('https://typinghub.in', { courseId: 'supreme-court', code: 'PERIOD' }));
      assert.equal(url.pathname, '/courses/junior-court-assistant'); assert.equal(url.searchParams.get('ref'), 'PERIOD');
      await service.recordClick({ code: 'PERIOD', courseId: 'junior-court-assistant', sessionId: 'alias', landingPage: url.pathname });
      const click = await models.CourseAffiliateClick.findOne({ affiliateId: profile._id, sessionId: 'alias' });
      assert.equal(click.courseId, 'supreme-court');
    });
    await check('monthly activity keeps later refunds in their own month and payouts on actual payment date', async () => {
      const sale = await Sale.create({ affiliateId: profile._id, studentId: new mongoose.Types.ObjectId(),
        idempotencyKey: 'period-sale', attributionSource: 'REFERRAL_LINK', originalAmountPaise: 10000,
        eligibleAmountPaise: 10000, commissionRateBps: 2500, commissionAmountPaise: 2500,
        netCommissionPaise: 2000, refundedAmountPaise: 2000, reversedCommissionPaise: 500,
        commissionStatus: 'available', availableAt: new Date('2026-10-01'), purchasedAt: new Date('2026-10-02') });
      await Ledger.create({ affiliateId: profile._id, saleId: sale._id, type: 'SALE_COMMISSION', amountPaise: 2500,
        status: 'available', direction: 'credit', createdAt: new Date('2026-10-02') });
      await Ledger.create({ affiliateId: profile._id, saleId: sale._id, type: 'REFUND_REVERSAL', amountPaise: -500,
        refundKey: 'period-refund', status: 'available', direction: 'debit', createdAt: new Date('2026-11-02') });
      const payout = await Payout.create({ affiliateId: profile._id, amountPaise: 1500, paidAmountPaise: 1000,
        status: 'paid', method: 'upi', paidAt: new Date('2026-11-01'), createdAt: new Date('2026-10-15') });
      await Ledger.create({ affiliateId: profile._id, payoutId: payout._id, type: 'PAYOUT', amountPaise: -1000,
        status: 'paid', direction: 'debit', createdAt: new Date('2026-12-01') });
      const oct = await service.monthlyStatement(profile, '2026-10');
      const nov = await service.monthlyStatement(profile, '2026-11');
      assert.equal(oct.commissionPaise, 2500); assert.equal(oct.refundAdjustmentPaise, 0); assert.equal(oct.paidPaise, 0);
      assert.equal(nov.commissionPaise, -500); assert.equal(nov.refundAdjustmentPaise, -500); assert.equal(nov.paidPaise, 1000);
      assert.equal(oct.availablePaise, 1000); assert.equal(nov.availablePaise, 1000);
      assert.equal((await service.monthlyStatement(profile, '2026-13')).status, 400);
    });
    await check('exports distinguish requested/paid amounts and commission CSV includes reversals and payouts', async () => {
      const own = await service.exportMine(profile, 'payouts');
      const admin = await service.exportAdmin('payouts', {});
      for (const file of [own, admin]) {
        assert(file.body.includes('"Requested amount paise","Paid amount paise"'));
        assert(file.body.includes('"1500","1000"'));
      }
      const ledger = await service.exportMine(profile, 'commissions');
      assert(ledger.body.includes('"REFUND_REVERSAL","-500"'));
      assert(ledger.body.includes('"PAYOUT","-1000"'));
      assert.equal(logic.csvCell(-500), '"-500"'); assert.equal(logic.csvCell('-500'), '"\'-500"');
      assert(!ledger.body.includes('period@example.invalid'));
    });
    await check('dashboard does not advertise an expired coupon as active', async () => {
      await models.CourseAffiliateCoupon.create({affiliateId:profile._id,code:'PERIOD',isPrimary:true,isActive:true,
        validTo:new Date('2020-01-01'),discountType:'percentage',discountBps:1000});
      const dashboard = await service.dashboardFor(profile);
      assert.equal(dashboard.coupon.isActive, false); assert.equal(dashboard.coupon.availabilityLabel, 'Expired');
    });
    await check('a refund delivered before capture is applied once when the affiliate sale is created', async () => {
      const p = await Profile.create({displayName:'Early refund',email:'early@example.invalid',affiliateCode:'EARLY',status:'active'});
      const course = await Course.create({courseId:'out-of-order',title:'Offline order test',description:'Offline',originalPrice:100,discountedPrice:100,category:'SSC'});
      await models.CourseAffiliateCourseConfig.create({course:course._id,affiliateEnabled:true});
      const ref = await service.recordClick({code:'EARLY',sessionId:'early',landingPage:'/typing-course'});
      const payload = {event:'refund.processed',payload:{refund:{entity:{id:'refund_before_capture',payment_id:'pay_early',amount:10000}}}};
      assert.equal((await post('early-refund',payload)).status,200);
      assert.equal((await models.CourseAffiliateRefundEvent.findOne({reference:'refund_before_capture'})).appliedAt,null);
      const args = {user:{_id:new mongoose.Types.ObjectId(),email:'buyer@example.invalid'},course,
        razorpayPaymentId:'pay_early',razorpayOrderId:'order_early',eligiblePaise:10000,originalPaise:10000,tokens:[ref.token]};
      const captured = await service.recordVerifiedCourseSale(args);
      assert.equal(captured.sale.netCommissionPaise,0);assert.equal(captured.sale.commissionStatus,'refunded');
      await service.recordVerifiedCourseSale(args);await post('early-refund-again',payload);
      assert.equal(await Ledger.countDocuments({saleId:captured.sale._id,type:'REFUND_REVERSAL'}),1);
      assert.equal((await service.balancesFor(p._id)).pendingPaise,0);
      await assert.rejects(()=>service.recordRefundEvent({paymentId:'other',amountPaise:10000,reference:'refund_before_capture'}),/conflicts/);
    });
    await check('balance recovery completes a refund event after its completion write fails', async () => {
      const p = await Profile.create({displayName:'Refund recovery',email:'event-recovery@example.invalid',affiliateCode:'EVENT',status:'active'});
      const sale=await Sale.create({affiliateId:p._id,studentId:new mongoose.Types.ObjectId(),idempotencyKey:'event-recovery',
        razorpayPaymentId:'pay_recovery',attributionSource:'REFERRAL_LINK',originalAmountPaise:10000,eligibleAmountPaise:10000,
        commissionRateBps:2500,commissionAmountPaise:2500,netCommissionPaise:2500,commissionStatus:'available',availableAt:new Date('2026-10-01')});
      await Ledger.create({affiliateId:p._id,saleId:sale._id,type:'SALE_COMMISSION',amountPaise:2500,status:'available',direction:'credit'});
      const original=models.CourseAffiliateRefundEvent.updateOne;
      models.CourseAffiliateRefundEvent.updateOne=async function(...args){
        if(args[1].$set?.appliedAt)throw Error('injected event completion failure');
        return original.apply(this,args);
      };
      try {await assert.rejects(()=>service.recordRefundEvent({paymentId:'pay_recovery',reference:'event_recovery',amountPaise:3000}),/injected/);}
      finally{models.CourseAffiliateRefundEvent.updateOne=original;}
      await service.balancesFor(profile._id);
      assert.equal((await models.CourseAffiliateRefundEvent.findOne({reference:'event_recovery'})).appliedAt,null,'another partner does not drain this recovery');
      assert.equal((await service.balancesFor(p._id)).availablePaise,1750);
      assert((await models.CourseAffiliateRefundEvent.findOne({reference:'event_recovery'})).appliedAt);
      assert.equal(await Ledger.countDocuments({saleId:sale._id,type:'REFUND_REVERSAL'}),1);
    });
    await check('performance CSV includes more than 50 partners while normal list remains paginated', async () => {
      await Profile.insertMany(Array.from({ length: 55 }, (_, i) => ({ displayName: `Export ${i}`,
        email: `export${i}@example.invalid`, affiliateCode: `EXPORT${i}`, status: 'active' })));
      const list = await service.listProfiles({ limit: 5000 }); assert.equal(list.items.length, 50);
      const file = await service.exportAdmin('performance', {});
      assert.equal(file.body.split('\n').length - 1, await Profile.countDocuments());
      assert(logic.csvCell('=1+1').startsWith('"\''));
    });
    console.log(`Affiliate extended integration: ${count} passed`);
    if (process.env.COURSE_AFFILIATE_UI_FIXTURE_PATH) {
      // Explicit optional local QA artifact, containing only this suite's fake
      // records. Ordinary test/CI runs do not write a fixture file.
      const Course = require('../models/Course');
      const course = await Course.create({courseId:'ssc-cgl',title:'Offline SSC CGL Course',description:'Offline QA',
        originalPrice:199,discountedPrice:100,category:'SSC',isActive:true});
      await models.CourseAffiliateCourseConfig.create({course:course._id,affiliateEnabled:true});
      await Profile.updateOne({_id:profile._id},{$set:{termsAcceptedVersion:(await service.getSettings()).termsVersion}});
      const p = await Profile.findById(profile._id);
      const fixtures = {
        dashboard:await service.dashboardFor(p),sales:await service.listAffiliateSales(p,{}),
        analytics:await service.affiliateAnalytics(p,{}),payouts:await service.listPayouts({affiliateId:p._id}),
        statement:await service.monthlyStatement(p,'2026-11'),terms:await service.termsFor(),
        overview:await service.adminOverview({}),settings:await service.getSettings(),
        applications:await service.listApplications({}),partners:await service.listProfiles({}),
        courses:{courses:await service.listCourseConfigs()},coupons:await service.listCoupons({}),
        adminSales:await service.listAdminSales({}),adminPayouts:await service.listPayouts({}, {full:true}),
        demands:await service.listDemands({}),audit:await service.listAudit({}),flags:await service.listFlags({}),
        coursePerformance:await service.adminCoursePerformance({})
      };
      require('node:fs').writeFileSync(process.env.COURSE_AFFILIATE_UI_FIXTURE_PATH,JSON.stringify(fixtures));
    }
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
  }
})().catch(e => { console.error(e.stack); process.exitCode = 1; });

// Explicit isolated localhost DB only. No backend server, payment or SMTP.
const uri = process.env.COURSE_AFFILIATE_TEST_MONGO_URI || '';
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(uri)) {
  console.log('affiliate settlement integration skipped: isolated localhost DB required');
  process.exit(0);
}
process.env.NODE_ENV = 'test';
require('./testConfigPlaceholders');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const models = require('../courseAffiliate/models');
const { CourseAffiliateSale: Sale, CourseAffiliateLedger: Ledger,
  CourseAffiliateProfile: Profile, CourseAffiliatePayout: Payout } = models;
require('../utils/transactionalEmails').dispatch = () => {};
const service = require('../courseAffiliate/service');
const Course = require('../models/Course');
let count = 0;
async function check(name, fn) { await fn(); count++; console.log(`PASS ${name}`); }
async function inject(model, method, when, fn) {
  const original = model[method]; let fired = false;
  model[method] = async function(...args) {
    if (!fired && when(...args)) { fired = true; throw new Error('injected write failure'); }
    return original.apply(this, args);
  };
  try { await fn(); assert(fired, 'fault injection must execute'); }
  finally { model[method] = original; }
}
(async () => {
  await mongoose.connect(uri, { dbName: 'affiliate_settlement_isolated' });
  try {
    await mongoose.connection.dropDatabase();
    await Promise.all([...Object.values(models), Course].map(m => m.init()));
    const profile = await Profile.create({displayName:'Offline partner',email:'audit@example.invalid',affiliateCode:'AUDIT',status:'active'});
    const owner = { _id: new mongoose.Types.ObjectId(), email: 'owner@example.invalid' };
    const seed = async (status='available') => {
      const sale = await Sale.create({affiliateId:profile._id,studentId:new mongoose.Types.ObjectId(),
        idempotencyKey:`audit:${new mongoose.Types.ObjectId()}`,attributionSource:'REFERRAL_LINK',
        originalAmountPaise:10000,eligibleAmountPaise:10000,commissionRateBps:2500,
        commissionAmountPaise:2500,netCommissionPaise:2500,commissionStatus:status,
        availableAt:new Date(Date.now()-86400000)});
      await Ledger.create({affiliateId:profile._id,saleId:sale._id,type:'SALE_COMMISSION',amountPaise:2500,
        direction:'credit',status,availableAt:sale.availableAt});
      return sale;
    };
    const refund = (s, reference, amountPaise=10000) => service.applySaleRefund({saleId:s._id,reference,amountPaise});
    await check('refund ledger failure resumes without double deduction',async()=>{
      const sale=await seed();
      await inject(Ledger,'updateOne',q=>Boolean(q.refundKey),async()=>{
        await assert.rejects(()=>refund(sale,'r1'),/injected/);
        const stored=await Sale.findById(sale._id);assert(stored.pendingRefund);assert.equal(stored.refundedAmountPaise,10000);
      });
      await Promise.all([refund(sale,'r1'),refund(sale,'r1')]);
      const stored=await Sale.findById(sale._id);assert.equal(stored.pendingRefund,null);
      assert.equal(stored.refundedAmountPaise,10000);assert.deepEqual(stored.processedRefundIds,['r1']);
      assert.equal(await Ledger.countDocuments({saleId:sale._id,type:'REFUND_REVERSAL'}),1);
    });
    await check('different concurrent refunds are serialised and totals agree',async()=>{
      const sale=await seed();await Promise.all([refund(sale,'a',3000),refund(sale,'b',2000)]);
      const stored=await Sale.findById(sale._id);assert.equal(stored.refundedAmountPaise,5000);
      assert.equal(stored.netCommissionPaise,1250);
      const entries=await Ledger.find({saleId:sale._id,type:'REFUND_REVERSAL'}).lean();
      assert.equal(entries.reduce((s,r)=>s+r.amountPaise,0),-1250);
    });
    await check('a lost response after the atomic refund write is resumable',async()=>{
      const sale=await seed();const original=Sale.findOneAndUpdate;let fired=false;
      Sale.findOneAndUpdate=async function(...args){
        const result=await original.apply(this,args);
        if(!fired && args[1].$set?.pendingRefund){fired=true;throw Error('response lost after commit');}
        return result;
      };
      try {await assert.rejects(()=>refund(sale,'committed',4000),/response lost/);}
      finally {Sale.findOneAndUpdate=original;}
      await refund(sale,'committed',4000);
      const stored=await Sale.findById(sale._id);assert.equal(stored.refundedAmountPaise,4000);
      assert.equal(stored.netCommissionPaise,1500);assert.equal(stored.pendingRefund,null);
      assert.equal(await Ledger.countDocuments({saleId:sale._id,type:'REFUND_REVERSAL'}),1);
    });
    await check('a lost allocation response cannot allocate the same payout twice',async()=>{
      await seed();
      const before=new Map((await Sale.find({affiliateId:profile._id}).lean()).map(s=>[String(s._id),s.allocatedPaidPaise]));
      const payout=await Payout.create({affiliateId:profile._id,amountPaise:500,status:'requested',method:'upi',openFor:profile._id});
      const original=Sale.updateOne;let fired=false;
      Sale.updateOne=async function(...args){
        const result=await original.apply(this,args);
        if(!fired && args[1].$addToSet?.allocatedPayoutIds){fired=true;throw Error('allocation response lost');}
        return result;
      };
      try {await assert.rejects(()=>service.markPayout(owner,payout._id,{action:'paid',paidAmountPaise:500,utr:'LOST_RESPONSE'}),/response lost/);}
      finally {Sale.updateOne=original;}
      await service.markPayout(owner,payout._id,{action:'paid',utr:'LOST_RESPONSE'});
      const allocated=await Sale.find({allocatedPayoutIds:payout._id}).lean();
      assert.equal(allocated.reduce((n,s)=>n+s.allocatedPaidPaise-(before.get(String(s._id))||0),0),500);
      const plan=(await Payout.findById(payout._id)).allocationPlan;
      for(const part of plan){const row=allocated.find(s=>String(s._id)===String(part.saleId));assert(row);assert.equal(row.allocatedPayoutIds.filter(x=>String(x)===String(payout._id)).length,1);}
      assert.equal(await Ledger.countDocuments({payoutId:payout._id,type:'PAYOUT'}),1);
    });
    await check('a failed hold release is repaired on the next balance read',async()=>{
      const sale=await seed('pending');
      await inject(Ledger,'updateOne',q=>q.status==='pending',async()=>{
        await assert.rejects(()=>service.balancesFor(profile._id),/injected/);
      });
      await service.balancesFor(profile._id);
      assert.equal((await Sale.findById(sale._id)).commissionStatus,'available');
      assert.equal((await Ledger.findOne({saleId:sale._id,type:'SALE_COMMISSION'})).status,'available');
    });
    await check('payout debit failure stays reserved and same request recovers',async()=>{
      await seed();
      const before=new Map((await Sale.find({affiliateId:profile._id}).lean()).map(s=>[String(s._id),s.allocatedPaidPaise]));
      const payout=await Payout.create({affiliateId:profile._id,amountPaise:1000,status:'requested',method:'upi',openFor:profile._id});
      const pay=()=>service.markPayout(owner,payout._id,{action:'paid',paidAmountPaise:1000,utr:'OFFLINE_ONLY'});
      await inject(Ledger,'updateOne',q=>Boolean(q.payoutId),async()=>{
        await assert.rejects(pay,/injected/);
        const stored=await Payout.findById(payout._id);assert.equal(stored.status,'paid');assert(stored.openFor);
        assert.equal(stored.settlementCompleteAt,null);
      });
      await Promise.all([pay(),pay()]);
      const stored=await Payout.findById(payout._id);assert(stored.settlementCompleteAt);assert(!stored.openFor);
      assert.equal(await Ledger.countDocuments({payoutId:payout._id,type:'PAYOUT'}),1);
      const allocated=await Sale.find({allocatedPayoutIds:payout._id}).lean();
      assert.equal(allocated.reduce((n,s)=>n+s.allocatedPaidPaise-(before.get(String(s._id))||0),0),1000);
    });
    await check('balance recovery resumes payout allocations after a partial sale write',async()=>{
      const payout=await Payout.create({affiliateId:profile._id,amountPaise:500,status:'requested',method:'upi',openFor:profile._id});
      await inject(Sale,'updateOne',q=>Boolean(q.allocatedPayoutIds),async()=>{
        await assert.rejects(()=>service.markPayout(owner,payout._id,{action:'paid',paidAmountPaise:500,utr:'OFFLINE_RETRY'}),/injected/);
      });
      await service.balancesFor(profile._id);await service.balancesFor(profile._id);
      assert.equal(await Ledger.countDocuments({payoutId:payout._id,type:'PAYOUT'}),1);
      assert((await Payout.findById(payout._id)).settlementCompleteAt);
    });
    await check('a refund racing a due release leaves the correct available balance',async()=>{
      const p=await Profile.create({displayName:'Race',email:'race@example.invalid',affiliateCode:'RACE',status:'active'});
      const sale=await seed('pending');await Sale.updateOne({_id:sale._id},{$set:{affiliateId:p._id}});
      await Ledger.updateMany({saleId:sale._id},{$set:{affiliateId:p._id}});
      await Promise.all([refund(sale,'race',3000),service.balancesFor(p._id)]);
      const balance=await service.balancesFor(p._id);assert.equal(balance.availablePaise,1750);assert.equal(balance.pendingPaise,0);
    });
    await check('one balance read releases a hold backlog larger than one batch',async()=>{
      const p=await Profile.create({displayName:'Backlog',email:'backlog@example.invalid',affiliateCode:'BACKLOG',status:'active'});
      const rows=Array.from({length:201},()=>({affiliateId:p._id,studentId:new mongoose.Types.ObjectId(),
        idempotencyKey:`backlog:${new mongoose.Types.ObjectId()}`,attributionSource:'REFERRAL_LINK',
        originalAmountPaise:10000,eligibleAmountPaise:10000,commissionRateBps:2500,
        commissionAmountPaise:2500,netCommissionPaise:2500,commissionStatus:'pending',
        availableAt:new Date(Date.now()-86400000)}));
      const sales=await Sale.insertMany(rows);
      await Ledger.insertMany(sales.map(s=>({affiliateId:p._id,saleId:s._id,type:'SALE_COMMISSION',
        amountPaise:2500,direction:'credit',status:'pending',availableAt:s.availableAt})));
      const balance=await service.balancesFor(p._id);
      assert.equal(balance.availablePaise,201*2500);assert.equal(balance.pendingPaise,0);
      assert.equal(await Sale.countDocuments({affiliateId:p._id,commissionStatus:'available'}),201);
    });
    await check('estimates honour coupon eligibility and split referral/coupon rates',async()=>{
      const course=await Course.create({courseId:'audit-course',title:'Audit',description:'Offline',originalPrice:100,discountedPrice:100,category:'Court'});
      const config=await models.CourseAffiliateCourseConfig.create({course:course._id,affiliateEnabled:true,couponAllowed:false,referralAllowed:true});
      const coupon=await models.CourseAffiliateCoupon.create({affiliateId:profile._id,code:'AUDIT',isPrimary:true,isActive:true,discountType:'percentage',discountBps:1000,commissionRateBps:4000,appliesTo:['all']});
      let row=(await service.promotableCourses(profile))[0];assert.equal(row.studentDiscountPaise,0);assert.equal(row.estimatedReferralCommissionPaise,2500);assert.equal(row.estimatedCouponCommissionPaise,null);
      config.couponAllowed=true;await config.save();row=(await service.promotableCourses(profile))[0];
      assert.equal(row.estimatedCouponCommissionPaise,3600);assert.equal(row.estimatedReferralCommissionPaise,2500);
      coupon.validTo=new Date('2020-01-01');await coupon.save();row=(await service.promotableCourses(profile))[0];assert.equal(row.studentDiscountPaise,0);
      coupon.validTo=null;coupon.validFrom=new Date(Date.now()+86400000);await coupon.save();
      row=(await service.promotableCourses(profile))[0];assert.equal(row.couponAvailable,false);
      coupon.validFrom=null;coupon.maxUses=1;coupon.usedCount=1;await coupon.save();
      row=(await service.promotableCourses(profile))[0];assert.equal(row.couponAvailable,false);
      coupon.usedCount=0;coupon.appliesTo=['another-course'];await coupon.save();
      row=(await service.promotableCourses(profile))[0];assert.equal(row.couponAvailable,false);
      coupon.appliesTo=['all'];await coupon.save();
      await models.CourseAffiliatePairRate.create({affiliateId:profile._id,course:course._id,rateBps:1500});
      row=(await service.promotableCourses(profile))[0];assert.equal(row.estimatedReferralCommissionPaise,1500);assert.equal(row.estimatedCouponCommissionPaise,1350);
    });
    await check('links reject suspended partners, referral-disabled and inactive courses',async()=>{
      const course=await Course.findOne({courseId:'audit-course'});
      assert((await service.buildLink(profile,{courseId:course.courseId})).url);
      assert.equal((await service.buildLink({...profile.toObject(),status:'suspended'},{courseId:course.courseId})).status,403);
      await models.CourseAffiliateCourseConfig.updateOne({course:course._id},{$set:{referralAllowed:false}});
      assert.equal((await service.buildLink(profile,{courseId:course.courseId})).status,400);
      course.isActive=false;await course.save();
      assert.equal((await service.buildLink(profile,{courseId:course.courseId})).status,404);
    });
    console.log(`Affiliate settlement integration: ${count} passed`);
  } finally { await mongoose.disconnect(); }
})().catch(e=>{console.error(e.stack);process.exitCode=1});

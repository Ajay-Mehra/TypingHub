/**
 * End-to-end course-affiliate flow over real HTTP routes and a real MongoDB.
 *
 * Safety: this only runs against a local throwaway database. Set
 * COURSE_AFFILIATE_TEST_MONGO_URI to a mongodb://127.0.0.1 or localhost URI
 * (for example one started by mongodb-memory-server). Anything else is refused,
 * so it can never touch the production cluster in backend/.env.
 *
 * Razorpay and outgoing mail are replaced with in-process fakes.
 */
const path = require('path');
const crypto = require('crypto');
const Module = require('module');

const MONGO_URI = process.env.COURSE_AFFILIATE_TEST_MONGO_URI || '';
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(MONGO_URI)) {
  console.log('course_affiliate_flow: skipped (set COURSE_AFFILIATE_TEST_MONGO_URI to a local test database)');
  process.exit(0);
}

const KEY_SECRET = 'test_key_secret_for_signatures';
const WEBHOOK_SECRET = 'test_webhook_secret';
Object.assign(process.env, {
  NODE_ENV: 'test',
  MONGO_URI,
  ACCESS_TOKEN_SECRET: 'test-access-secret',
  REFRESH_TOKEN_SECRET: 'test-refresh-secret',
  JWT_SECRET: 'test-jwt-secret',
  DEFAULT_ADMIN_EMAIL: 'owner@test.local',
  DEFAULT_ADMIN_PASSWORD: 'unused-password',
  FRONTEND_URL: 'https://typinghub.in',
  RAZORPAY_KEY_ID: 'rzp_test_key',
  RAZORPAY_KEY_SECRET: KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
  DISABLE_RATE_LIMIT: 'true',
  AFFILIATE_PROGRAM_ENABLED: '',
  COURSE_REQUESTS_ENABLED: '',
  EMAIL_USER: '',
  EMAIL_PASS: ''
});

// --- Fakes, installed before any app module loads -------------------------
const payments = new Map();
const orders = new Map();
let orderSeq = 0;
class FakeRazorpay {
  constructor() {
    this.orders = {
      create: async (input) => {
        orderSeq += 1;
        const order = { id: `order_T${orderSeq}`, status: 'created', ...input };
        orders.set(order.id, order);
        return order;
      },
      fetch: async (id) => {
        if (!orders.has(id)) throw new Error('order not found');
        return orders.get(id);
      }
    };
    this.payments = {
      fetch: async (id) => {
        if (!payments.has(id)) throw new Error('payment not found');
        return payments.get(id);
      }
    };
  }
}
function stubModule(request, exportsValue) {
  const resolved = require.resolve(request);
  const stub = new Module(resolved);
  stub.filename = resolved;
  stub.loaded = true;
  stub.exports = exportsValue;
  require.cache[resolved] = stub;
}
stubModule('razorpay', FakeRazorpay);
const mails = [];
stubModule(path.join(__dirname, '../courseAffiliate/mail'), {
  sendPartnerMail: async (to, subject, text) => {
    mails.push({ to, subject, text });
    return { sent: true };
  }
});

const mongoose = require('mongoose');
const express = require('express');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const Course = require('../models/Course');
const UserSession = require('../models/UserSession');
const models = require('../courseAffiliate/models');

let failures = 0;
let passes = 0;
function check(condition, label, detail) {
  if (condition) {
    passes += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failures += 1;
    console.log(`  ✗ ${label}${detail !== undefined ? ` — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}` : ''}`);
  }
}

let base = '';
async function call(method, url, { token, body, headers = {} } = {}) {
  const init = { method, headers: { ...headers } };
  if (token) init.headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  const response = await fetch(`${base}${url}`, init);
  const text = await response.text();
  let json = null;
  try { json = JSON.parse(text); } catch (err) { json = { raw: text }; }
  return { status: response.status, body: json, headers: response.headers };
}

const hmac = (secret, value) => crypto.createHmac('sha256', secret).update(value).digest('hex');

async function makeUser(name, email, mobile) {
  const user = await User.create({ name, email, mobile, password: 'Password#123' });
  const token = jwt.sign({ id: user._id, role: 'user', tokenVersion: 0 }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1h' });
  await UserSession.create({ userId: user._id, token, deviceLabel: 'test' });
  return { id: String(user._id), email, token, doc: user };
}

async function makeAdmin(name, email, superAdmin) {
  const admin = await Admin.create({
    name,
    email,
    password: 'hashed',
    isApproved: true,
    isDefaultAdmin: Boolean(superAdmin),
    role: superAdmin ? 'super_admin' : 'sub_admin',
    departments: superAdmin ? [] : ['courses-coupons']
  });
  const role = superAdmin ? 'super_admin' : 'sub_admin';
  const token = jwt.sign({ id: admin._id, role, tokenVersion: 0 }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1h' });
  return { id: String(admin._id), token };
}

async function buy(user, { coupon = '', ref = '', paymentId, status = 'captured', amountOverride } = {}) {
  const headers = ref ? { 'X-Course-Ref': ref } : {};
  const order = await call('POST', '/api/courses/create-order', {
    token: user.token,
    headers,
    body: { courseId: 'ssc-chsl', couponCode: coupon || undefined, attributionToken: ref }
  });
  if (order.status !== 200 || !order.body.razorpayOrderId) return { order };
  const orderId = order.body.razorpayOrderId;
  payments.set(paymentId, {
    id: paymentId,
    order_id: orderId,
    status,
    amount: amountOverride != null ? amountOverride : order.body.amountInPaise,
    notes: {}
  });
  const signature = hmac(KEY_SECRET, `${orderId}|${paymentId}`);
  const purchaseBody = {
    courseId: 'ssc-chsl',
    razorpayPaymentId: paymentId,
    razorpayOrderId: orderId,
    razorpaySignature: signature,
    couponCode: coupon || undefined,
    attributionToken: ref
  };
  return {
    order,
    orderId,
    purchase: () => call('POST', `/api/users/${user.id}/purchase`, { token: user.token, headers, body: purchaseBody })
  };
}

async function webhook(eventId, payload, { signature } = {}) {
  const raw = JSON.stringify(payload);
  return call('POST', '/api/course-affiliates/webhooks/razorpay', {
    body: raw,
    headers: {
      'x-razorpay-event-id': eventId,
      'x-razorpay-signature': signature || hmac(WEBHOOK_SECRET, raw)
    }
  });
}

const capturedEvent = (paymentId) => ({ event: 'payment.captured', payload: { payment: { entity: payments.get(paymentId) } } });
const refundEvent = (paymentId, refundId, amount) => ({
  event: 'refund.processed',
  payload: { refund: { entity: { id: refundId, payment_id: paymentId, amount } } }
});

async function main() {
  await mongoose.connect(MONGO_URI);
  await mongoose.connection.db.dropDatabase();
  await Promise.all(Object.values(models).map((model) => model.syncIndexes()));
  await Promise.all([User.syncIndexes(), Admin.syncIndexes(), Course.syncIndexes()]);

  const app = express();
  app.use(express.json({
    verify: (req, res, buf) => {
      if (req.originalUrl.startsWith('/api/course-affiliates/webhooks/razorpay')) req.rawBody = buf;
    }
  }));
  app.use(cookieParser());
  app.use(mongoSanitize());
  app.use('/api/users', require('../routes/userRoutes'));
  app.use('/api/courses', require('../routes/courseRoutes'));
  app.use('/api/course-affiliates', require('../courseAffiliate/routes'));
  const server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;

  const owner = await makeAdmin('Owner', 'owner@test.local', true);
  const normalAdmin = await makeAdmin('Operator', 'operator@test.local', false);
  const student1 = await makeUser('Student One', 'student1@test.local', '9000000001');
  const student2 = await makeUser('Student Two', 'student2@test.local', '9000000002');
  const student3 = await makeUser('Student Three', 'student3@test.local', '9000000003');
  const course = await Course.create({
    courseId: 'ssc-chsl', title: 'SSC CHSL Typing Course', description: 'x',
    originalPrice: 599, discountedPrice: 399, validityMonths: 12, category: 'SSC'
  });

  console.log('\n[1] Super Admin lock-out');
  check((await call('GET', '/api/course-affiliates/super/overview')).status === 401, 'No token → 401');
  check((await call('GET', '/api/course-affiliates/super/overview', { token: student1.token })).status === 403, 'Student → 403');
  check((await call('GET', '/api/course-affiliates/super/overview', { token: normalAdmin.token })).status === 403, 'Normal admin → 403');
  check((await call('PUT', '/api/course-affiliates/super/courses', { token: normalAdmin.token, body: { courseId: 'ssc-chsl', affiliateEnabled: true } })).status === 403,
    'Normal admin cannot enable a course for affiliates');
  check((await call('GET', '/api/course-affiliates/super/payouts', { token: normalAdmin.token })).status === 403, 'Normal admin cannot list payouts');
  check((await call('GET', '/api/course-affiliates/super/overview', { token: owner.token })).status === 200, 'Super Admin → 200');
  // The money checks below were written for a 35% default and no automatic
  // student discount; pin those so later default changes don't move them.
  check((await call('PATCH', '/api/course-affiliates/super/settings', { token: owner.token, body: { defaultCommissionBps: 3500, defaultStudentDiscountBps: 0 } })).status === 200, 'Settings pinned to 35% / no default discount');
  check((await call('GET', '/api/course-affiliates/dashboard', { token: student1.token })).status === 403, 'Non-partner student cannot open the partner dashboard');
  check((await call('POST', '/api/course-affiliates/payouts', { body: {} })).status === 401, 'Unauthenticated payout request → 401');

  console.log('\n[2] Application, approval, account link, terms');
  const applied = await call('POST', '/api/course-affiliates/apply', {
    body: { fullName: 'Aman Sir', email: 'aman@test.local', mobile: '9876543210', partnerType: 'youtuber', youtubeUrl: 'https://youtube.com/@aman', preferredCode: 'aman10' }
  });
  check(applied.status === 201, 'Teacher application accepted', applied.body);
  const dupApply = await call('POST', '/api/course-affiliates/apply', {
    body: { fullName: 'Aman Sir', email: 'aman@test.local', mobile: '9876543210', partnerType: 'youtuber', youtubeUrl: 'https://youtube.com/@aman' }
  });
  check(dupApply.status === 409, 'A second pending application is refused');
  const apps = await call('GET', '/api/course-affiliates/super/applications?status=pending', { token: owner.token });
  const appId = apps.body.items && apps.body.items[0] && apps.body.items[0]._id;
  check(Boolean(appId), 'Super Admin sees the pending application');
  // Password sign-up does not verify email ownership, so an account that merely
  // uses the partner's email must not inherit the partner profile.
  const aman = await makeUser('Aman', 'aman@test.local', '9876543210');
  const approved = await call('POST', `/api/course-affiliates/super/applications/${appId}/approve`, { token: owner.token, body: { affiliateCode: 'aman10', notes: '65K subscribers' } });
  check(approved.status === 200 && approved.body.profile.affiliateCode === 'AMAN10', 'Approval creates code AMAN10 (normalized)', approved.body);
  const amanProfileId = approved.body.profile && approved.body.profile.id;

  await call('POST', '/api/course-affiliates/claim/start', { token: aman.token, body: {} });
  const unverified = await call('GET', '/api/course-affiliates/dashboard', { token: aman.token });
  check(unverified.status === 403, 'An unverified account with the partner email is not linked automatically', unverified.status);
  const codeMail = mails.filter((mail) => mail.to === 'aman@test.local' && /code/i.test(mail.subject)).pop();
  const code = codeMail && (codeMail.text.match(/\b(\d{6})\b/) || [])[1];
  check(Boolean(code), 'A one-time link code is emailed to the partner address');
  const wrong = await call('POST', '/api/course-affiliates/claim/verify', { token: aman.token, body: { code: '000000' } });
  check(wrong.status === 400, 'A wrong link code is refused');
  const linked = await call('POST', '/api/course-affiliates/claim/verify', { token: aman.token, body: { code } });
  check(linked.status === 200, 'The correct code links the partner profile to this account', linked.body);

  let dash = await call('GET', '/api/course-affiliates/dashboard', { token: aman.token });
  check(dash.status === 200 && dash.body.termsAccepted === false && dash.body.profile.status === 'pending_terms', 'Dashboard asks for terms first');
  check(dash.body.profile && dash.body.profile.internalNotes === undefined, 'Partner never sees internal notes');
  check((await call('POST', '/api/course-affiliates/me/terms', { token: aman.token, body: {} })).status === 200, 'Terms accepted');
  dash = await call('GET', '/api/course-affiliates/dashboard', { token: aman.token });
  check(dash.body.profile.status === 'active' && dash.body.coupon && dash.body.coupon.isActive, 'Profile and primary coupon are active');
  check(dash.body.courses.length === 0, 'No courses are promotable until the owner enables them');

  console.log('\n[3] Course eligibility and referral clicks');
  const enable = await call('PUT', '/api/course-affiliates/super/courses', { token: owner.token, body: { courseId: 'ssc-chsl', affiliateEnabled: true } });
  check(enable.status === 200, 'Owner enables SSC CHSL for affiliates');
  dash = await call('GET', '/api/course-affiliates/dashboard', { token: aman.token });
  check(dash.body.courses.length === 1 && dash.body.courses[0].estimatedCommissionPaise === 13965, 'Partner sees ₹139.65 estimate on ₹399', dash.body.courses);
  const link = await call('POST', '/api/course-affiliates/links', { token: aman.token, body: { courseId: 'ssc-chsl', campaign: 'Sept YouTube' } });
  check(link.body.url === 'https://typinghub.in/courses/ssc-chsl?ref=AMAN10&campaign=sept-youtube', 'Course link with campaign', link.body.url);

  const click1 = await call('POST', '/api/course-affiliates/click', { body: { code: 'aman10', sessionId: 'sess-1', landingPage: '/courses/ssc-chsl', campaign: 'sept-youtube' } });
  check(click1.status === 200 && /th_cref=/.test(click1.headers.get('set-cookie') || ''), 'Click is recorded and sets the referral cookie');
  await call('POST', '/api/course-affiliates/click', { body: { code: 'AMAN10', sessionId: 'sess-1', landingPage: '/courses/ssc-chsl' } });
  const prof = await models.CourseAffiliateProfile.findById(amanProfileId).lean();
  check(prof.counters.clicks === 1 && prof.counters.uniqueVisitors === 1, 'Refreshing the same page does not inflate clicks', prof.counters);
  check((await call('POST', '/api/course-affiliates/click', { body: { code: 'NOPE99', sessionId: 's' } })).status === 404, 'Unknown code → invalid');

  console.log('\n[4] Referral purchase, verified payment, idempotency');
  const refToken = click1.body.token;
  const sale1Buy = await buy(student1, { ref: refToken, paymentId: 'pay_S1' });
  const p1 = await sale1Buy.purchase();
  check(p1.status === 200, 'Student purchase verified and enrolled', p1.body);
  let sales = await models.CourseAffiliateSale.find({ razorpayPaymentId: 'pay_S1' }).lean();
  check(sales.length === 1 && sales[0].attributionSource === 'REFERRAL_LINK' && sales[0].commissionAmountPaise === 13965 && sales[0].commissionRateBps === 3500,
    'One REFERRAL_LINK sale at 35% = ₹139.65', sales[0]);
  check(sales[0] && sales[0].commissionStatus === 'pending' && sales[0].campaign === 'sept-youtube', 'Commission starts pending with the campaign');

  for (const id of ['evt_1', 'evt_1', 'evt_2']) {
    await webhook(id, capturedEvent('pay_S1'));
  }
  await p1; await sale1Buy.purchase();
  sales = await models.CourseAffiliateSale.find({ razorpayPaymentId: 'pay_S1' }).lean();
  const ledger1 = await models.CourseAffiliateLedger.countDocuments({ saleId: sales[0]._id, type: 'SALE_COMMISSION' });
  check(sales.length === 1 && ledger1 === 1, 'Duplicate webhooks and a repeated callback create no second sale or ledger row');
  const studentDoc = await User.findById(student1.id).lean();
  check(studentDoc.courseEntitlements.length === 1, 'Student has exactly one entitlement');

  const affSales = await call('GET', '/api/course-affiliates/sales', { token: aman.token });
  const row = affSales.body.items && affSales.body.items[0];
  check(row && /^Customer #\d{4}$/.test(row.customerLabel) && row.studentId === undefined && !JSON.stringify(row).includes('student1@test.local'),
    'Partner sale row shows an anonymous customer only', row);

  console.log('\n[5] Payment not captured / amount mismatch');
  const authorized = await buy(student2, { ref: refToken, paymentId: 'pay_AUTH', status: 'authorized' });
  const authRes = await authorized.purchase();
  check(authRes.status === 400 && (await models.CourseAffiliateSale.countDocuments({ razorpayPaymentId: 'pay_AUTH' })) === 0,
    'Authorized-but-not-captured payment earns nothing');
  const cheap = await buy(student2, { ref: refToken, paymentId: 'pay_CHEAP', amountOverride: 100 });
  const cheapRes = await cheap.purchase();
  check(cheapRes.status === 400 && (await models.CourseAffiliateSale.countDocuments({ razorpayPaymentId: 'pay_CHEAP' })) === 0,
    'A paid amount that does not match the server price is refused');
  const badSig = await webhook('evt_bad', capturedEvent('pay_S1'), { signature: 'deadbeef' });
  check(badSig.status === 400, 'Webhook with a bad signature is rejected');

  console.log('\n[6] Coupon purchase with a use limit, webhook racing the browser');
  const coupon = await call('PUT', '/api/course-affiliates/super/coupons', {
    token: owner.token,
    body: { affiliateId: amanProfileId, code: 'AMAN10', discountType: 'percentage', discountPercent: 5, maxUses: 1, isActive: true }
  });
  check(coupon.status === 200, 'Owner sets a 5% student discount, one use', coupon.body);
  const quote = await call('POST', '/api/courses/coupons/validate', { token: student2.token, body: { code: 'aman10', courseId: 'ssc-chsl' } });
  check(quote.status === 200 && quote.body.finalPrice === 379.05, 'Checkout shows ₹379.05 after the coupon', quote.body);
  const couponBuy = await buy(student2, { coupon: 'aman10', paymentId: 'pay_C1' });
  check(couponBuy.order.body.amountInPaise === 37905, 'Server order is ₹379.05', couponBuy.order.body);
  const [browserRes] = await Promise.all([
    couponBuy.purchase(),
    webhook('evt_c1', capturedEvent('pay_C1'))
  ]);
  check(browserRes.status === 200, 'Browser callback succeeds even when the webhook arrives at the same time', browserRes.body);
  const c1 = await models.CourseAffiliateSale.find({ razorpayPaymentId: 'pay_C1' }).lean();
  check(c1.length === 1 && c1[0].attributionSource === 'AFFILIATE_COUPON' && c1[0].commissionAmountPaise === 13267,
    'The last allowed coupon use is still attributed to the partner (35% of ₹379.05)', c1[0] || 'no sale');
  const couponDoc = await models.CourseAffiliateCoupon.findOne({ code: 'AMAN10' }).lean();
  check(couponDoc.usedCount === 1, 'Coupon use counted once, not once per callback', couponDoc.usedCount);

  console.log('\n[7] Coupon beats an older referral from another partner');
  const rahulApp = await call('POST', '/api/course-affiliates/super/affiliates', {
    token: owner.token, body: { fullName: 'Rahul Sir', email: 'rahul@test.local', mobile: '9811111111', partnerType: 'teacher', affiliateCode: 'RAHUL8' }
  });
  check(rahulApp.status === 201, 'Owner creates a partner directly', rahulApp.body);
  const rahulId = rahulApp.body.profile && rahulApp.body.profile.id;
  await models.CourseAffiliateProfile.updateOne({ _id: rahulId }, { $set: { status: 'active', termsAcceptedVersion: '2026-09-30' } });
  await models.CourseAffiliateCoupon.updateOne({ affiliateId: rahulId, isPrimary: true }, { $set: { isActive: true } });
  const rahulClick = await call('POST', '/api/course-affiliates/click', { body: { code: 'RAHUL8', sessionId: 'sess-3', landingPage: '/typing-course' } });
  await models.CourseAffiliateCoupon.updateOne({ code: 'AMAN10' }, { $set: { maxUses: 0 } });
  const conflict = await buy(student3, { coupon: 'AMAN10', ref: rahulClick.body.token, paymentId: 'pay_X1' });
  await conflict.purchase();
  const x1 = await models.CourseAffiliateSale.findOne({ razorpayPaymentId: 'pay_X1' }).lean();
  check(x1 && String(x1.affiliateId) === String(amanProfileId) && x1.attributionSource === 'AFFILIATE_COUPON',
    'Partner B coupon wins over partner A referral', x1 && x1.attributionSource);

  console.log('\n[8] Rate change does not rewrite history; self-referral');
  await call('PATCH', '/api/course-affiliates/super/settings', { token: owner.token, body: { defaultCommissionBps: 1200, minimumPayoutPaise: 5000 } });
  const s1After = await models.CourseAffiliateSale.findOne({ razorpayPaymentId: 'pay_S1' }).lean();
  check(s1After.commissionRateBps === 3500, 'Earlier sale keeps its 35% snapshot after the default becomes 12%');
  const selfBuy = await buy(aman, { coupon: 'AMAN10', paymentId: 'pay_SELF' });
  await selfBuy.purchase();
  const selfSale = await models.CourseAffiliateSale.findOne({ razorpayPaymentId: 'pay_SELF' }).lean();
  check(selfSale && selfSale.commissionStatus === 'rejected' && selfSale.commissionAmountPaise === 0, 'Self-purchase earns no commission');
  check((await models.CourseAffiliateFlag.countDocuments({ type: 'self_referral' })) >= 1, 'Self-purchase is flagged for review');

  console.log('\n[9] Hold period, payout, and the paid balance');
  await models.CourseAffiliateSale.updateMany({ affiliateId: amanProfileId }, { $set: { availableAt: new Date(Date.now() - 1000) } });
  let bal = (await call('GET', '/api/course-affiliates/commissions', { token: aman.token })).body.balances;
  const expectedAvailable = 13965 + 13267 + x1.commissionAmountPaise;
  check(bal.availablePaise === expectedAvailable && bal.pendingPaise === 0, 'After the hold, commission becomes available', bal);
  const noMethod = await call('POST', '/api/course-affiliates/payouts', { token: aman.token, body: {} });
  check(noMethod.status === 400, 'Payout needs a payout method first');
  const upi = await call('PUT', '/api/course-affiliates/me/payout-profile', { token: aman.token, body: { method: 'upi', upiId: 'aman.sir@okaxis' } });
  check(upi.status === 200 && upi.body.payout.upiMasked === 'am•••@okaxis', 'UPI saved and masked', upi.body);
  const [req1, req2] = await Promise.all([
    call('POST', '/api/course-affiliates/payouts', { token: aman.token, body: {} }),
    call('POST', '/api/course-affiliates/payouts', { token: aman.token, body: {} })
  ]);
  const created = [req1, req2].filter((res) => res.status === 201);
  check(created.length === 1, 'Two simultaneous payout requests create only one', [req1.status, req2.status]);
  const payoutId = (created[0] || req1).body.payout && (created[0] || req1).body.payout.id;
  await call('PUT', '/api/course-affiliates/me/payout-profile', { token: aman.token, body: { method: 'upi', upiId: 'changed@okicici' } });
  const adminPayouts = await call('GET', '/api/course-affiliates/super/payouts', { token: owner.token });
  const pRow = adminPayouts.body.items.find((item) => String(item.id) === String(payoutId));
  check(pRow && pRow.destination.upiId === 'aman.sir@okaxis', 'Pending payout keeps the destination snapshot');
  const noUtr = await call('POST', `/api/course-affiliates/super/payouts/${payoutId}`, { token: owner.token, body: { action: 'paid' } });
  check(noUtr.status === 400, 'Marking paid needs a UTR');
  const [paidA, paidB] = await Promise.all([
    call('POST', `/api/course-affiliates/super/payouts/${payoutId}`, { token: owner.token, body: { action: 'paid', utr: 'UTR123456', paidAmountPaise: expectedAvailable } }),
    call('POST', `/api/course-affiliates/super/payouts/${payoutId}`, { token: owner.token, body: { action: 'paid', utr: 'UTR123456', paidAmountPaise: expectedAvailable } })
  ]);
  check(paidA.status === 200 && paidB.status === 200, 'Double-clicking Mark paid is harmless', [paidA.status, paidB.status]);
  check((await models.CourseAffiliateLedger.countDocuments({ payoutId, type: 'PAYOUT' })) === 1, 'Exactly one payout ledger row');
  bal = (await call('GET', '/api/course-affiliates/commissions', { token: aman.token })).body.balances;
  check(bal.availablePaise === 0 && bal.paidPaise === expectedAvailable, 'After payout, available balance is zero and paid shows the amount', bal);
  const again = await call('POST', '/api/course-affiliates/payouts', { token: aman.token, body: {} });
  check(again.status === 400, 'The same money cannot be requested again', again.body);
  const history = await call('GET', '/api/course-affiliates/payouts', { token: aman.token });
  check(history.body.items[0].utr === 'UTR123456' && history.body.items[0].status === 'paid', 'Partner sees the paid payout and UTR');

  console.log('\n[10] Refunds');
  const refund = await webhook('evt_r1', refundEvent('pay_S1', 'rfnd_1', 39900));
  await webhook('evt_r1b', refundEvent('pay_S1', 'rfnd_1', 39900));
  check(refund.status === 200, 'Refund webhook accepted');
  const s1Refunded = await models.CourseAffiliateSale.findOne({ razorpayPaymentId: 'pay_S1' }).lean();
  check(s1Refunded.netCommissionPaise === 0 && s1Refunded.commissionStatus === 'reversed', 'Full refund after payout marks the sale reversed', s1Refunded.commissionStatus);
  check((await models.CourseAffiliateLedger.countDocuments({ saleId: s1Refunded._id, type: 'REFUND_REVERSAL' })) === 1, 'The same refund applied twice creates one reversal');
  bal = (await call('GET', '/api/course-affiliates/commissions', { token: aman.token })).body.balances;
  check(bal.availablePaise === -13965, 'Refund after payout leaves a negative ₹139.65 balance to recover', bal);

  const partialBuy = await buy(student2, { ref: refToken, paymentId: 'pay_P1' });
  await models.CourseAffiliateCoupon.updateOne({ code: 'AMAN10' }, { $set: { isActive: true } });
  await partialBuy.purchase();
  const p1Sale = await models.CourseAffiliateSale.findOne({ razorpayPaymentId: 'pay_P1' }).lean();
  check(p1Sale && p1Sale.commissionRateBps === 1200 && p1Sale.commissionAmountPaise === 4788, 'New sale uses the new 12% default', p1Sale && p1Sale.commissionRateBps);
  await webhook('evt_r2', refundEvent('pay_P1', 'rfnd_2', 19950));
  const p1Partial = await models.CourseAffiliateSale.findOne({ razorpayPaymentId: 'pay_P1' }).lean();
  check(p1Partial.netCommissionPaise === 2394 && p1Partial.commissionStatus === 'pending', 'Half refund halves the pending commission', p1Partial.netCommissionPaise);
  bal = (await call('GET', '/api/course-affiliates/commissions', { token: aman.token })).body.balances;
  check(bal.pendingPaise === 2394, 'Pending balance reflects the partial refund', bal);

  console.log('\n[11] Suspension and expired attribution');
  await call('POST', `/api/course-affiliates/super/affiliates/${amanProfileId}/suspend`, { token: owner.token, body: { notes: 'test' } });
  const suspendedClick = await call('POST', '/api/course-affiliates/click', { body: { code: 'AMAN10', sessionId: 'sess-9' } });
  check(suspendedClick.status === 403, 'Suspended partner link does not attribute');
  const sBuy = await buy(student3, { ref: refToken, paymentId: 'pay_SUSP' });
  await sBuy.purchase();
  check((await models.CourseAffiliateSale.countDocuments({ razorpayPaymentId: 'pay_SUSP' })) === 0, 'Suspended partner earns nothing on a new sale');
  const suspendedDash = await call('GET', '/api/course-affiliates/dashboard', { token: aman.token });
  check(suspendedDash.status === 200 && suspendedDash.body.profile.status === 'suspended', 'Suspended partner still sees history');
  await call('POST', `/api/course-affiliates/super/affiliates/${amanProfileId}/reactivate`, { token: owner.token, body: {} });
  await models.CourseAffiliateAttribution.updateMany({}, { $set: { expiresAt: new Date(Date.now() - 1000) } });
  await models.CourseAffiliateCheckoutIntent.updateMany({}, { $set: { expiresAt: new Date(Date.now() - 1000) } });
  const student4 = await makeUser('Student Four', 'student4@test.local', '9000000004');
  const expiredBuy = await buy(student4, { ref: refToken, paymentId: 'pay_EXP' });
  await expiredBuy.purchase();
  check((await models.CourseAffiliateSale.countDocuments({ razorpayPaymentId: 'pay_EXP' })) === 0, 'Expired referral earns nothing');

  console.log('\n[12] Webhook-only purchase (browser closed after paying)');
  const student5 = await makeUser('Student Five', 'student5@test.local', '9000000005');
  const click5 = await call('POST', '/api/course-affiliates/click', { body: { code: 'AMAN10', sessionId: 'sess-5' } });
  const webOnly = await buy(student5, { ref: click5.body.token, paymentId: 'pay_W1' });
  const whOnly = await webhook('evt_w1', capturedEvent('pay_W1'));
  const s5 = await User.findById(student5.id).lean();
  const w1 = await models.CourseAffiliateSale.findOne({ razorpayPaymentId: 'pay_W1' }).lean();
  check(whOnly.status === 200 && s5.courseEntitlements.length === 1 && w1 && w1.attributionSource === 'REFERRAL_LINK',
    'Webhook alone enrols the student and records the referral sale', { status: whOnly.status, body: whOnly.body, sale: Boolean(w1) });
  void webOnly;

  console.log('\n[13] Partner isolation');
  const other = await makeUser('Rahul', 'rahul@test.local', '9811111111');
  await models.CourseAffiliateProfile.updateOne({ _id: rahulId }, { $set: { userId: other.doc._id } });
  const rahulSales = await call('GET', '/api/course-affiliates/sales?affiliateId=' + amanProfileId, { token: other.token });
  check(rahulSales.status === 200 && rahulSales.body.items.length === 0, 'Partner B cannot read partner A sales by passing an id');

  console.log('\n[14] Course demand');
  const r1 = await call('POST', '/api/course-affiliates/course-requests', { token: student1.token, body: { requestedTitle: 'SSC CHSL Advanced Typing Course', targetExam: 'SSC CHSL' } });
  const r2 = await call('POST', '/api/course-affiliates/course-requests', { token: student2.token, body: { requestedTitle: 'ssc chsl advanced typing course!!' } });
  const r1again = await call('POST', '/api/course-affiliates/course-requests', { token: student1.token, body: { requestedTitle: 'SSC CHSL advanced typing COURSE' } });
  const r3 = await call('POST', '/api/course-affiliates/course-requests/affiliate', { token: aman.token, body: { courseName: 'SSC CHSL Advanced Typing Course', reason: 'My students ask for it' } });
  check(r1.status === 201 && r2.status === 201 && /other students/.test(r2.body.message), 'Similar student requests join one demand record', r2.body);
  check(r1again.body.alreadyMine === true, 'The same student cannot inflate demand');
  check(r3.status === 201, 'Partner suggestion recorded');
  const demands = await call('GET', '/api/course-affiliates/super/demands', { token: owner.token });
  const d = demands.body.items && demands.body.items[0];
  check(d && d.studentRequestCount === 2 && d.affiliateRequestCount === 1 && d.total === 3 && d.uniqueUsers === 3, 'Demand shows 2 students + 1 partner = 3', d);
  check((await call('GET', '/api/course-affiliates/super/demands', { token: normalAdmin.token })).status === 403, 'Normal admin cannot see course demand');
  await call('PATCH', `/api/course-affiliates/super/demands/${d.id}`, { token: owner.token, body: { status: 'planned' } });
  const launched = await call('PATCH', `/api/course-affiliates/super/demands/${d.id}`, { token: owner.token, body: { status: 'launched', linkedCourseId: 'ssc-chsl' } });
  check(launched.status === 200 && launched.body.demand.status === 'launched' && launched.body.demand.launchedAt, 'Demand linked to a course and launched', launched.body);
  const amanNotes = await models.CourseAffiliateNotification.countDocuments({ affiliateId: amanProfileId, type: 'course_launched' });
  check(amanNotes === 1, 'Requesting partner is told the course is available');
  const mine = await call('GET', '/api/course-affiliates/course-requests/mine', { token: student2.token });
  check(mine.body.items[0].status === 'launched', 'Student sees the launched status');

  console.log('\n[15] Owner overview numbers');
  const overview = await call('GET', '/api/course-affiliates/super/overview?range=lifetime', { token: owner.token });
  const cards = overview.body.cards || {};
  bal = (await call('GET', '/api/course-affiliates/commissions', { token: aman.token })).body.balances;
  check(cards.commissionPaidPaise === expectedAvailable, 'Overview paid commission matches the payout', cards);
  check(cards.outstandingPaise === bal.pendingPaise + bal.availablePaise, 'Overview liability equals pending + available', { cards, bal });
  const perf = await call('GET', '/api/course-affiliates/super/course-performance?range=lifetime', { token: owner.token });
  check(perf.status === 200 && perf.body.courses.length === 1, 'Course performance returns SSC CHSL');

  console.log('\n[16] Tampering, owner tools, reports');
  await Course.create({
    courseId: 'ssc-cgl', title: 'SSC CGL Typing Course', description: 'x',
    originalPrice: 599, discountedPrice: 399, validityMonths: 12, category: 'SSC'
  });
  const student6 = await makeUser('Student Six', 'student6@test.local', '9000000006');
  const cross = await buy(student6, { paymentId: 'pay_CROSS' });
  const crossBody = {
    courseId: 'ssc-cgl',
    razorpayPaymentId: 'pay_CROSS',
    razorpayOrderId: cross.orderId,
    razorpaySignature: hmac(KEY_SECRET, `${cross.orderId}|pay_CROSS`)
  };
  const crossRes = await call('POST', `/api/users/${student6.id}/purchase`, { token: student6.token, body: crossBody });
  check(crossRes.status === 400, 'A payment for one course cannot unlock another course of the same price', crossRes.body);

  const swap = await buy(student6, { paymentId: 'pay_SWAP' });
  const swapBody = {
    courseId: 'ssc-chsl',
    razorpayPaymentId: 'pay_SWAP',
    razorpayOrderId: swap.orderId,
    razorpaySignature: hmac(KEY_SECRET, `${swap.orderId}|pay_SWAP`),
    couponCode: 'RAHUL8'
  };
  await call('POST', `/api/users/${student6.id}/purchase`, { token: student6.token, body: swapBody });
  check((await models.CourseAffiliateSale.countDocuments({ razorpayPaymentId: 'pay_SWAP' })) === 0,
    'A coupon added after payment does not attribute the sale');

  const unlinkedApp = await call('POST', '/api/course-affiliates/super/affiliates', {
    token: owner.token, body: { fullName: 'Neha Maam', email: 'neha@test.local', mobile: '9822222222', partnerType: 'coaching', affiliateCode: 'NEHA12', commissionPercent: 12 }
  });
  const nehaId = unlinkedApp.body.profile && unlinkedApp.body.profile.id;
  check(unlinkedApp.body.profile && unlinkedApp.body.profile.commissionRateOverrideBps === 1200, 'Owner can set a 12% partner rate');
  // The allowed partner range is 5%–50% (logic.ABS_MIN_BPS / ABS_MAX_BPS), so
  // 25% (the new default) must be accepted and anything above 50% refused.
  const tooHigh = await call('PATCH', `/api/course-affiliates/super/affiliates/${nehaId}`, { token: owner.token, body: { commissionPercent: 55 } });
  check(tooHigh.status === 400, '55% commission (above the 50% maximum) is refused', tooHigh.status);
  const atDefault = await call('PATCH', `/api/course-affiliates/super/affiliates/${nehaId}`, { token: owner.token, body: { commissionPercent: 25 } });
  check(atDefault.status === 200 && atDefault.body.profile && atDefault.body.profile.commissionRateOverrideBps === 2500, '25% partner rate is accepted', atDefault.body);
  const noAccount = await call('POST', `/api/course-affiliates/super/affiliates/${nehaId}/link-account`, { token: owner.token });
  check(noAccount.status === 404, 'Owner link needs an existing account with the partner email');
  await makeUser('Neha', 'neha@test.local', '9822222222');
  const ownerLink = await call('POST', `/api/course-affiliates/super/affiliates/${nehaId}/link-account`, { token: owner.token });
  check(ownerLink.status === 200 && ownerLink.body.profile.userLinked === true, 'Owner can link a verified partner to their account');
  check((await call('POST', `/api/course-affiliates/super/affiliates/${nehaId}/link-account`, { token: normalAdmin.token })).status === 403,
    'Normal admin cannot link partner accounts');

  const shortReason = await call('POST', '/api/course-affiliates/super/adjustments', { token: owner.token, body: { affiliateId: amanProfileId, type: 'BONUS', amountPaise: 1000, reason: 'x' } });
  check(shortReason.status === 400, 'An adjustment needs a real reason');
  const bonus = await call('POST', '/api/course-affiliates/super/adjustments', { token: owner.token, body: { affiliateId: amanProfileId, type: 'BONUS', amountPaise: 1000, reason: 'Festival bonus for September' } });
  check(bonus.status === 201, 'Owner adds a ₹10 bonus as a new ledger row');
  const audit = await call('GET', '/api/course-affiliates/super/audit', { token: owner.token });
  const actions = (audit.body.items || []).map((item) => item.action);
  check(['affiliate_approved', 'payout_marked_paid', 'manual_adjustment', 'settings_changed', 'course_affiliate_changed', 'affiliate_suspended']
    .every((action) => actions.includes(action)), 'Money-affecting actions are in the audit log', actions);

  const csv = await call('GET', '/api/course-affiliates/super/reports/sales?range=lifetime', { token: owner.token });
  check(csv.status === 200 && /^"Order",/.test(csv.body.raw || ''), 'Owner can export affiliate sales CSV');
  check((await call('GET', '/api/course-affiliates/super/reports/sales', { token: normalAdmin.token })).status === 403, 'Normal admin cannot export reports');
  const mineCsv = await call('GET', '/api/course-affiliates/reports/sales', { token: aman.token });
  check(mineCsv.status === 200 && !/student\d@test\.local/.test(mineCsv.body.raw || ''), 'Partner CSV has no student emails');
  const month = new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 7); // statements use IST months
  const statement = await call('GET', `/api/course-affiliates/statement?month=${month}`, { token: aman.token });
  check(statement.status === 200 && statement.body.orders >= 3, 'Monthly statement lists the month orders', statement.body);

  server.close();
  await mongoose.disconnect();
  console.log(`\ncourse_affiliate_flow: ${passes} passed, ${failures} failed`);
  process.exit(failures ? 1 : 0);
}

main().catch(async (err) => {
  console.error(err);
  try { await mongoose.disconnect(); } catch (e) { /* ignore */ }
  process.exit(1);
});

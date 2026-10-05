/**
 * Course-affiliate defaults and transactional emails, over real HTTP routes and
 * a real (throwaway) MongoDB.
 *
 * Covers the programme defaults with NO settings pinned: 25% commission and a
 * 10% student discount on a newly approved partner's primary coupon, the
 * partner's own rate in the terms text, and exactly one "sale credited" partner
 * email plus one student receipt when the browser callback and the Razorpay
 * webhook both report the same payment.
 *
 * Safety: same contract as course_affiliate_flow.test.js. Set
 * COURSE_AFFILIATE_TEST_MONGO_URI to a mongodb://127.0.0.1 or localhost URI
 * (for example one started by mongodb-memory-server); anything else is refused.
 * Razorpay is an in-process fake and every email goes to an in-memory transport
 * (utils/mailer __setTransportForTests), so no SMTP connection is opened.
 */
const path = require('path');
const crypto = require('crypto');
const Module = require('module');

const MONGO_URI = process.env.COURSE_AFFILIATE_TEST_MONGO_URI || '';
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(MONGO_URI)) {
  console.log('course_affiliate_defaults_flow: skipped (set COURSE_AFFILIATE_TEST_MONGO_URI to a local test database)');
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
  DISABLE_BACKGROUND_JOBS: 'true',
  AFFILIATE_PROGRAM_ENABLED: '',
  COURSE_REQUESTS_ENABLED: '',
  TRANSACTIONAL_EMAILS: 'true',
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
        const order = { id: `order_D${orderSeq}`, status: 'created', ...input };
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
const razorpayPath = require.resolve('razorpay');
const razorpayStub = new Module(razorpayPath);
razorpayStub.filename = razorpayPath;
razorpayStub.loaded = true;
razorpayStub.exports = FakeRazorpay;
require.cache[razorpayPath] = razorpayStub;

// Every mail (partner programme and transactional) ends in this array.
const mails = [];
const mailer = require('../utils/mailer');
mailer.__setTransportForTests({
  sendMail: async (message) => {
    mails.push(message);
    return { messageId: `fake-${mails.length}` };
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
const EmailLog = require('../models/EmailLog');
const models = require('../courseAffiliate/models');
const logic = require('../courseAffiliate/logic');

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
  return { status: response.status, body: json };
}

const hmac = (secret, value) => crypto.createHmac('sha256', secret).update(value).digest('hex');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mailsTo = (to, pattern) => mails.filter((mail) => String(mail.to).includes(to) && pattern.test(String(mail.subject)));

// Emails are fire-and-forget; wait until `predicate` holds, then a little
// longer so a late duplicate would also have arrived.
async function settle(predicate, timeoutMs = 4000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end && !predicate()) await sleep(50);
  await sleep(400);
}

async function makeUser(name, email, mobile) {
  const user = await User.create({ name, email, mobile, password: 'Password#123' });
  const token = jwt.sign({ id: user._id, role: 'user', tokenVersion: 0 }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1h' });
  await UserSession.create({ userId: user._id, token, deviceLabel: 'test' });
  return { id: String(user._id), email, token };
}

async function makeOwner() {
  const admin = await Admin.create({
    name: 'Owner', email: 'owner@test.local', password: 'hashed', isApproved: true, isDefaultAdmin: true, role: 'super_admin', departments: []
  });
  return { token: jwt.sign({ id: admin._id, role: 'super_admin', tokenVersion: 0 }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1h' }) };
}

async function main() {
  await mongoose.connect(MONGO_URI);
  await mongoose.connection.db.dropDatabase();
  await Promise.all(Object.values(models).map((model) => model.syncIndexes()));
  await Promise.all([User.syncIndexes(), Admin.syncIndexes(), Course.syncIndexes(), EmailLog.syncIndexes()]);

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

  const owner = await makeOwner();
  const student = await makeUser('Student Default', 'student.default@test.local', '9000000101');
  await Course.create({
    courseId: 'ssc-chsl', title: 'SSC CHSL Typing Course', description: 'x',
    originalPrice: 599, discountedPrice: 399, validityMonths: 12, category: 'SSC'
  });

  console.log('\n[1] Programme defaults (nothing pinned)');
  const settings = await call('GET', '/api/course-affiliates/super/settings', { token: owner.token });
  const s = (settings.body && (settings.body.settings || settings.body)) || {};
  check(settings.status === 200 && s.defaultCommissionBps === 2500 && s.defaultStudentDiscountBps === 1000,
    'Default settings are 25% commission and 10% student discount', { status: settings.status, commission: s.defaultCommissionBps, discount: s.defaultStudentDiscountBps });
  check((await call('PUT', '/api/course-affiliates/super/courses', { token: owner.token, body: { courseId: 'ssc-chsl', affiliateEnabled: true } })).status === 200,
    'Owner enables SSC CHSL for affiliates');

  console.log('\n[2] New partner: primary coupon gets the default 10% discount');
  const applied = await call('POST', '/api/course-affiliates/apply', {
    body: { fullName: 'Priya Maam', email: 'priya@test.local', mobile: '9876500000', partnerType: 'teacher', websiteUrl: 'https://priya-typing.example', preferredCode: 'priya25' }
  });
  check(applied.status === 201, 'Application accepted', applied.body);
  const apps = await call('GET', '/api/course-affiliates/super/applications?status=pending', { token: owner.token });
  const appId = apps.body.items && apps.body.items[0] && apps.body.items[0]._id;
  const approved = await call('POST', `/api/course-affiliates/super/applications/${appId}/approve`, { token: owner.token, body: { affiliateCode: 'priya25' } });
  check(approved.status === 200 && approved.body.profile && approved.body.profile.affiliateCode === 'PRIYA25', 'Approval creates code PRIYA25', approved.body);
  const profileId = approved.body.profile && approved.body.profile.id;
  const coupon = await models.CourseAffiliateCoupon.findOne({ affiliateId: profileId, isPrimary: true }).lean();
  check(coupon && coupon.code === 'PRIYA25' && coupon.discountType === 'percentage' && coupon.discountBps === 1000,
    'Primary coupon is a 10% percentage discount', coupon && { type: coupon.discountType, bps: coupon.discountBps });

  const partner = await makeUser('Priya', 'priya@test.local', '9876500000');
  const linked = await call('POST', `/api/course-affiliates/super/affiliates/${profileId}/link-account`, { token: owner.token });
  check(linked.status === 200, 'Owner links the partner account', linked.body);
  check((await call('POST', '/api/course-affiliates/me/terms', { token: partner.token, body: {} })).status === 200, 'Partner accepts terms');
  const dash = await call('GET', '/api/course-affiliates/dashboard', { token: partner.token });
  check(dash.status === 200 && dash.body.profile.status === 'active' && dash.body.coupon && dash.body.coupon.isActive, 'Partner and coupon are active');

  console.log('\n[3] Terms quote the partner\'s own rate');
  const own = logic.termsDocument(logic.DEFAULT_SETTINGS, 2500).paragraphs.join(' ');
  check(/Your commission rate is 25%/.test(own), 'termsDocument with a 25% rate says "Your commission rate is 25%"');
  const custom = logic.termsDocument(logic.DEFAULT_SETTINGS, 1800).paragraphs.join(' ');
  check(/Your commission rate is 18%/.test(custom) && !/Your commission rate is 25%/.test(custom), 'A partner-specific 18% rate is quoted instead of the default');
  const publicTerms = await call('GET', '/api/course-affiliates/terms');
  const publicText = (publicTerms.body.paragraphs || []).join(' ');
  check(publicTerms.status === 200 && /rate shown in your partner dashboard/.test(publicText) && !/Your commission rate is \d/.test(publicText),
    'Public terms (no partner known) point to the dashboard rate instead of a fixed number');
  await settle(() => mailsTo('priya@test.local', /partner account is active/).length >= 1);
  const termsMails = mailsTo('priya@test.local', /partner account is active/);
  check(termsMails.length === 1 && /25%/.test(`${termsMails[0].text}`), 'Terms-accepted ("partner account is active") email is sent once and states 25%',
    termsMails.map((m) => m.subject));

  console.log('\n[4] Student pays 10% less; partner earns 25% of the discounted amount');
  const quote = await call('POST', '/api/courses/coupons/validate', { token: student.token, body: { code: 'priya25', courseId: 'ssc-chsl' } });
  check(quote.status === 200 && quote.body.finalPrice === 359.1, 'Checkout quote is ₹359.10 (₹399 − 10%)', quote.body);
  const order = await call('POST', '/api/courses/create-order', { token: student.token, body: { courseId: 'ssc-chsl', couponCode: 'priya25' } });
  check(order.status === 200 && order.body.amountInPaise === 35910, 'Server order is 35910 paise', order.body);
  const orderId = order.body.razorpayOrderId;
  const paymentId = 'pay_DEF1';
  payments.set(paymentId, { id: paymentId, order_id: orderId, status: 'captured', amount: order.body.amountInPaise, notes: {} });
  const purchaseBody = {
    courseId: 'ssc-chsl',
    razorpayPaymentId: paymentId,
    razorpayOrderId: orderId,
    razorpaySignature: hmac(KEY_SECRET, `${orderId}|${paymentId}`),
    couponCode: 'priya25'
  };
  const purchase = () => call('POST', `/api/users/${student.id}/purchase`, { token: student.token, body: purchaseBody });
  const webhook = (eventId) => {
    const raw = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payments.get(paymentId) } } });
    return call('POST', '/api/course-affiliates/webhooks/razorpay', {
      body: raw,
      headers: { 'x-razorpay-event-id': eventId, 'x-razorpay-signature': hmac(WEBHOOK_SECRET, raw) }
    });
  };
  const [browser, hook] = await Promise.all([purchase(), webhook('evt_def_1')]);
  check(browser.status === 200, 'Browser callback succeeds', browser.body);
  check(hook.status === 200, 'Razorpay webhook succeeds', hook.body);
  // Retries from both sides.
  await webhook('evt_def_2');
  await purchase();

  const sales = await models.CourseAffiliateSale.find({ razorpayPaymentId: paymentId }).lean();
  const sale = sales[0];
  check(sales.length === 1 && sale.attributionSource === 'AFFILIATE_COUPON', 'Exactly one AFFILIATE_COUPON sale', sales.length);
  check(sale && sale.eligibleAmountPaise === 35910 && sale.commissionRateBps === 2500 && sale.commissionAmountPaise === 8978,
    'Commission is 25% of ₹359.10 = ₹89.78', sale && { eligible: sale.eligibleAmountPaise, bps: sale.commissionRateBps, commission: sale.commissionAmountPaise });
  const studentDoc = await User.findById(student.id).lean();
  check(studentDoc.courseEntitlements.length === 1, 'Student has exactly one entitlement');

  console.log('\n[5] Each email is sent exactly once');
  await settle(() => mailsTo('priya@test.local', /New sale credited/).length >= 1
    && mailsTo('student.default@test.local', /Payment received/).length >= 1);
  const saleMails = mailsTo('priya@test.local', /New sale credited/);
  const receipts = mailsTo('student.default@test.local', /Payment received|You are enrolled|Course renewed/);
  check(saleMails.length === 1, '"New sale credited" partner email sent exactly once', saleMails.length);
  check(receipts.length === 1, 'Student purchase receipt sent exactly once', receipts.length);
  check(saleMails[0] && /89\.78/.test(saleMails[0].text) && !/student\.default@test\.local|Student Default/.test(`${saleMails[0].text}${saleMails[0].html || ''}`),
    'Partner email shows ₹89.78 and no student identity');
  check(receipts[0] && /359\.10/.test(receipts[0].text) && /PRIYA25/.test(receipts[0].text), 'Receipt shows ₹359.10 and the coupon');
  check(await EmailLog.countDocuments({ key: `affiliate_sale:${sale && sale._id}` }) === 1
    && await EmailLog.countDocuments({ key: `course_receipt:${paymentId}` }) === 1, 'One EmailLog row per email key');

  mailer.__setTransportForTests(null);
  server.close();
  await mongoose.disconnect();
  console.log(`\ncourse_affiliate_defaults_flow: ${passes} passed, ${failures} failed`);
  process.exit(failures ? 1 : 0);
}

main().catch(async (err) => {
  console.error(err);
  try { await mongoose.disconnect(); } catch (e) { /* ignore */ }
  process.exit(1);
});

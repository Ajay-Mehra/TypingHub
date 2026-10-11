// Offline tests for the post-purchase flow: what checkout knows about access
// the buyer already holds, free (100% coupon) renewals, the coupon cache, the
// passage gate for pass holders whose course row is missing, and expiry
// reminders that a later pass makes wrong. Every model call is stubbed and
// restored; nothing contacts a database, Razorpay or SMTP.

require('./testConfigPlaceholders');

const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const Course = require('../models/Course');
const CourseCoupon = require('../models/CourseCoupon');
const cache = require('../utils/cache');
const courseAffiliate = require('../courseAffiliate/service');
const transactionalEmails = require('../utils/transactionalEmails');
const { describeExistingAccess, extendExpiry } = require('../utils/courseAccessState');
const courseController = require('../controllers/courseController');
const { finalizeCoursePurchase } = require('../controllers/userController');
const { gateCoursePassages } = require('../middleware/coursePassageGate');
const reminder = require('../utils/courseExpiryReminder');
const { missingCourses } = require('../scripts/upsertMissingCourses');

const DAY = 86400000;

/** A query result that can be awaited directly or through .select()/.lean(). */
const q = (value) => {
  const chain = {
    select: () => chain,
    lean: async () => value,
    sort: () => chain,
    limit: () => chain,
    then: (resolve, reject) => Promise.resolve(value).then(resolve, reject)
  };
  return chain;
};

const fakeRes = () => {
  const res = { statusCode: 200, body: null, headers: {} };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  res.set = (k, v) => { res.headers[k] = v; return res; };
  return res;
};

const sameDay = (a, b) => Math.abs(new Date(a).getTime() - new Date(b).getTime()) < 2 * DAY;

/** Replaces properties for the duration of `fn`, then restores them. */
async function withStubs(stubs, fn) {
  const saved = stubs.map(([obj, key]) => [obj, key, obj[key]]);
  for (const [obj, key, value] of stubs) obj[key] = value;
  try {
    return await fn();
  } finally {
    for (const [obj, key, value] of saved) obj[key] = value;
  }
}

async function runCoursePurchaseFlowTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Course Purchase Flow Tests ---');

  const now = new Date();
  const future = new Date(now.getTime() + 40 * DAY);
  const later = new Date(now.getTime() + 200 * DAY);
  const past = new Date(now.getTime() - 10 * DAY);
  const cgl = { _id: 'c-cgl', courseId: 'ssc-cgl', title: 'SSC CGL Typing Course', discountedPrice: 79, originalPrice: 249, validityMonths: 6, isActive: true };
  const pass = { _id: 'c-all', courseId: 'all-courses-access', title: 'All Courses Access', discountedPrice: 299, validityMonths: 12, isActive: true };
  const courses = { 'ssc-cgl': cgl, 'all-courses-access': pass };
  const freeCoupon = {
    _id: 'k1', code: 'FREE100', discountType: 'percentage', discountValue: 100,
    validFrom: new Date(now.getTime() - DAY), validTo: new Date(now.getTime() + DAY),
    usedCount: 0, maxUses: 10, appliesTo: ['all'], isActive: true
  };

  // --- 5. Existing access (pure) ----------------------------------------
  const base = { courseObjectId: 'c-cgl', passObjectId: 'c-all', validityMonths: 6, now };
  let a = describeExistingAccess({ ...base, entitlements: [{ course: 'c-all', expiresAt: future }] });
  assert(a.blocked && a.coveredByPass && sameDay(a.currentExpiry, future), 'A live pass covers a single course: checkout is blocked and reports the pass end date');
  a = describeExistingAccess({ ...base, entitlements: [{ course: 'c-cgl', expiresAt: future }] });
  assert(!a.blocked && a.alreadyOwned && sameDay(a.accessUntil, extendExpiry(future, 6, now)), 'A live single course is an early renewal: new end = current end + validity');
  a = describeExistingAccess({ ...base, entitlements: [{ course: 'c-cgl', expiresAt: past }] });
  assert(!a.blocked && !a.alreadyOwned && sameDay(a.accessUntil, extendExpiry(null, 6, now)), 'An expired single course renews from today');
  a = describeExistingAccess({ ...base, entitlements: [{ course: 'c-cgl', expiresAt: later }, { course: 'c-all', expiresAt: future }] });
  assert(!a.blocked && !a.coveredByPass, 'A single course that outlasts the pass can still be extended');
  a = describeExistingAccess({ ...base, entitlements: [], purchasedCourses: ['c-cgl'] });
  assert(a.blocked && a.lifetime, 'A legacy (no end date) purchase blocks a new payment');
  a = describeExistingAccess({ ...base, courseObjectId: 'c-all', entitlements: [{ course: 'c-all', expiresAt: future }] });
  assert(!a.blocked && a.alreadyOwned && sameDay(a.accessUntil, extendExpiry(future, 6, now)), 'The pass itself can be renewed early');

  // --- 5. createCourseOrder ----------------------------------------------
  const courseStubs = [
    [Course, 'findOne', (filter) => q(courses[filter.courseId] || null)],
    [Course, 'findById', () => q(null)],
    [CourseCoupon, 'findOne', (filter) => q(filter.code === 'FREE100' ? { ...freeCoupon } : null)],
    [courseAffiliate, 'stampCheckoutIntent', async () => {}],
    [courseAffiliate, 'quoteAffiliateCoupon', async () => null]
  ];
  await withStubs(courseStubs, async () => {
    const order = async (user, body) => {
      const res = fakeRes();
      await courseController.createCourseOrder({ user, body, headers: {}, cookies: {} }, res);
      return res;
    };
    let res = await order({ _id: 'u1', courseEntitlements: [{ course: 'c-all', expiresAt: future }], purchasedCourses: [] }, { courseId: 'ssc-cgl' });
    assert(res.statusCode === 409 && res.body.coveredByPass === true && res.body.alreadyOwned === true && sameDay(res.body.currentExpiry, future),
      'create-order refuses a course the live pass already opens (409, coveredByPass, currentExpiry)');
    assert(/All Courses Access/.test(res.body.error), 'The refusal names the All Courses Access pass');

    res = await order({ _id: 'u1', courseEntitlements: [{ course: 'c-cgl', expiresAt: future }], purchasedCourses: [] }, { courseId: 'ssc-cgl', couponCode: 'FREE100' });
    assert(res.statusCode === 200 && res.body.free === true && res.body.alreadyOwned === true && sameDay(res.body.accessUntil, extendExpiry(future, 6, now)),
      'create-order for a live single course reports alreadyOwned and the extended end date');
  });

  // --- 6 + 19. Free renewal of an existing (expired) row -----------------
  const runFree = async ({ holder, updateResult = { modifiedCount: 1 } }) => {
    const calls = { consumed: 0, released: 0, updates: [], emails: [] };
    cache.set('courses:coupons:active:all', [{ code: 'FREE100' }], 600);
    const stubs = [
      [Course, 'findOne', (filter) => q(courses[filter.courseId] || null)],
      [Course, 'findById', () => q(null)],
      [CourseCoupon, 'findOne', (filter) => q(filter.code === 'FREE100' ? { ...freeCoupon } : null)],
      [CourseCoupon, 'findOneAndUpdate', async () => { calls.consumed += 1; return { ...freeCoupon, usedCount: 1 }; }],
      [CourseCoupon, 'updateOne', async () => { calls.released += 1; return { modifiedCount: 1 }; }],
      [User, 'findById', () => q(holder)],
      [User, 'findOneAndUpdate', async () => null],
      [User, 'exists', async () => true],
      [User, 'findOne', () => q({ courseEntitlements: holder.courseEntitlements.filter((r) => r.course === 'c-cgl') })],
      [User, 'updateOne', async (filter, update) => { calls.updates.push({ filter, update }); return updateResult; }],
      [transactionalEmails, 'dispatch', (fn) => fn()],
      [transactionalEmails, 'sendCoursePurchaseEmail', async (args) => { calls.emails.push(args); return { sent: true }; }],
      [courseAffiliate, 'recordVerifiedCourseSale', async () => {}],
      [courseAffiliate, 'quoteAffiliateCoupon', async () => null]
    ];
    const result = await withStubs(stubs, () => finalizeCoursePurchase({
      userId: 'u1', courseId: 'ssc-cgl', couponCode: 'FREE100', req: { headers: {}, cookies: {}, body: {} }
    }));
    return { result, calls };
  };

  let run = await runFree({ holder: { _id: 'u1', name: 'Ravi', email: 'ravi@example.com', courseEntitlements: [{ course: 'c-cgl', expiresAt: past }], purchasedCourses: ['c-cgl'] } });
  const saved = run.calls.updates[0] && run.calls.updates[0].update.$set['courseEntitlements.$.expiresAt'];
  assert(run.result.status === 200 && saved && sameDay(saved, extendExpiry(null, 6, now)), 'A 100% coupon on an expired row saves a real new end date (today + validity)');
  assert(run.result.body.expiresAt && new Date(run.result.body.expiresAt).getTime() === new Date(saved).getTime(), 'The purchase response returns the saved end date');
  assert(run.calls.emails.length === 1 && run.calls.emails[0].renewal === true && new Date(run.calls.emails[0].expiresAt).getTime() === new Date(saved).getTime(),
    'The receipt email shows the saved end date and is a renewal');
  assert(run.calls.consumed === 1 && run.calls.released === 0, 'The coupon is used once');
  assert(cache.get('courses:coupons:active:all') === null, 'Using a coupon clears the cached active-coupon list');

  run = await runFree({
    holder: { _id: 'u1', courseEntitlements: [{ course: 'c-cgl', expiresAt: past }], purchasedCourses: ['c-cgl'] },
    updateResult: { modifiedCount: 0 }
  });
  assert(run.result.status === 409 && run.calls.released === 1 && run.calls.emails.length === 0, 'A racing free renewal returns 409, gives the coupon back and sends no email');

  run = await runFree({ holder: { _id: 'u1', courseEntitlements: [{ course: 'c-all', expiresAt: future }], purchasedCourses: ['c-all'] } });
  assert(run.result.status === 409 && run.result.body.coveredByPass === true && run.calls.consumed === 0, 'A free enrolment for a pass-covered course is refused before the coupon is used');

  // --- 10. Passage gate: pass holder, course row missing ----------------
  const sign = (id) => jwt.sign({ id, role: 'user', tokenVersion: 0 }, config.ACCESS_TOKEN_SECRET, { expiresIn: '5m' });
  const people = {
    p1: { _id: 'p1', tokenVersion: 0, courseEntitlements: [{ course: 'c-all', expiresAt: future }], purchasedCourses: [] },
    p2: { _id: 'p2', tokenVersion: 0, courseEntitlements: [{ course: 'c-all', expiresAt: past }], purchasedCourses: [] },
    p3: { _id: 'p3', tokenVersion: 0, courseEntitlements: [], purchasedCourses: [] }
  };
  await withStubs([
    [User, 'findById', (id) => q(people[id] || null)],
    // Only the pass exists: every exam course row is "missing".
    [Course, 'findOne', (filter) => q(filter.courseId === 'all-courses-access' ? pass : null)]
  ], async () => {
    const gate = async (testType, who) => {
      const req = { params: { testType }, headers: { authorization: `Bearer ${sign(who)}` } };
      const res = fakeRes();
      let passed = false;
      await gateCoursePassages(req, res, () => { passed = true; });
      return { passed, res, req };
    };
    let g = await gate('SSC CGL Course', 'p1');
    assert(g.passed && g.req.coursePassageAccess === 'ssc-cgl', 'A live pass opens course passages even when the course row is missing');
    g = await gate('Some New Course', 'p1');
    assert(g.passed, 'A live pass opens an unknown course category');
    g = await gate('SSC CGL Course', 'p2');
    assert(!g.passed && g.res.statusCode === 403 && g.res.body.code === 'ACCESS_EXPIRED', 'An expired pass gets ACCESS_EXPIRED for a missing course row');
    g = await gate('SSC CGL Course', 'p3');
    assert(!g.passed && g.res.statusCode === 403 && g.res.body.code === 'NOT_PURCHASED', 'No pass and no course row stays NOT_PURCHASED');
  });

  // --- 11. Expiry reminder skipped when a later pass covers the course ---
  const dueSoon = new Date(now.getTime() + 3 * DAY);
  const remUser = (passEnd) => ({
    _id: 'r1', name: 'Ravi', email: 'ravi@example.com',
    courseEntitlements: [{ course: 'c-cgl', expiresAt: dueSoon }, ...(passEnd !== undefined ? [{ course: 'c-all', expiresAt: passEnd }] : [])]
  });
  assert(reminder.coveredByLaterPass(remUser(later), remUser(later).courseEntitlements[0], 'c-all', now) === true, 'A live pass ending later covers a single course that ends soon');
  assert(reminder.coveredByLaterPass(remUser(new Date(now.getTime() + DAY)), remUser(undefined).courseEntitlements[0], 'c-all', now) === false, 'A pass ending earlier does not cover it');
  const sentFor = async (user) => {
    const sent = [];
    await withStubs([[transactionalEmails, 'sendCourseExpiryEmail', async (args) => { sent.push(args); return { sent: true }; }]], () =>
      reminder.sendDueReminders({
        User: { find: () => q([user]) },
        Course: { find: () => q([{ _id: 'c-cgl', title: 'SSC CGL Typing Course', courseId: 'ssc-cgl' }, { _id: 'c-all', title: 'All Courses Access', courseId: 'all-courses-access' }]) },
        now, env: {}, logger: { log() {}, error() {} }
      }));
    return sent;
  };
  assert((await sentFor(remUser(later))).length === 0, 'No single-course reminder while a live pass that ends later covers it');
  assert((await sentFor(remUser(undefined))).length === 1, 'The reminder is still sent without a pass');
  assert((await sentFor(remUser(past))).length === 1, 'An expired pass does not suppress the reminder');

  // --- Catalog upsert plan ----------------------------------------------
  const plan = missingCourses(['ssc-cgl'], [{ courseId: 'ssc-cgl' }, { courseId: 'kvs-nvs' }, { courseId: 'kvs-nvs' }, {}]);
  assert(plan.length === 1 && plan[0].courseId === 'kvs-nvs', 'The catalog upsert adds only missing courseIds, once each, and never existing ones');
}

module.exports = { runCoursePurchaseFlowTests };

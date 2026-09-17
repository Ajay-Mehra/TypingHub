const {
  flattenUserPurchases,
  decideGrant,
  applyGrant
} = require('../utils/coursePurchaseAdmin');

function runCoursePurchaseAdminTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Course Purchase Admin Unit Tests ---');

  const exam = { _id: 'exam1', courseId: 'ssc-cgl', title: 'SSC CGL Typing' };
  const other = { _id: 'exam2', courseId: 'rrb-ntpc', title: 'RRB NTPC Typing' };
  const now = new Date('2026-09-17T06:00:00.000Z');
  const future = new Date('2026-12-17T06:00:00.000Z');
  const past = new Date('2026-01-01T06:00:00.000Z');

  const legacyOnly = {
    _id: 'u1',
    name: 'Legacy Buyer',
    email: 'legacy@example.com',
    mobile: '9999999999',
    purchasedCourses: [exam],
    courseEntitlements: []
  };
  const legacyRows = flattenUserPurchases(legacyOnly, now.getTime());
  assert(legacyRows.length === 1 && legacyRows[0].status === 'legacy', 'Legacy-only purchase lists as Legacy — no expiry');
  assert(legacyRows[0].expiresAt === null, 'Legacy list rows do not invent an expiry');

  const liveUser = {
    _id: 'u2',
    name: 'Live Buyer',
    email: 'live@example.com',
    purchasedCourses: ['exam1'],
    courseEntitlements: [{
      course: exam,
      purchasedAt: now,
      expiresAt: future,
      amountPaid: 79,
      razorpayPaymentId: 'pay_live1'
    }]
  };
  const liveRows = flattenUserPurchases(liveUser, now.getTime());
  assert(liveRows.length === 1 && liveRows[0].status === 'live', 'Entitlement plus purchasedCourses is one live row, not a duplicate');
  assert(liveRows[0].amountPaid === 79, 'List shows amount paid from the entitlement');

  const expiredUser = {
    _id: 'u3',
    purchasedCourses: ['exam1'],
    courseEntitlements: [{ course: 'exam1', expiresAt: past, amountPaid: 79 }]
  };
  const expiredRows = flattenUserPurchases(expiredUser, now.getTime());
  assert(expiredRows[0].status === 'expired', 'Past expiresAt lists as expired');

  const lifetimeEntitlementUser = {
    purchasedCourses: ['exam1'],
    courseEntitlements: [{ course: 'exam1', expiresAt: null }]
  };
  assert(decideGrant(lifetimeEntitlementUser, exam, now.getTime()).action === 'already-lifetime', 'Lifetime entitlement is a no-op');
  assert(decideGrant(legacyOnly, exam, now.getTime()).action === 'already-legacy', 'Legacy purchasedCourses is a no-op');
  assert(decideGrant(liveUser, exam, now.getTime()).action === 'already-live', 'Live entitlement is a no-op');
  assert(decideGrant(expiredUser, exam, now.getTime()).action === 'extend', 'Expired entitlement is extend, not a second row');
  assert(decideGrant({ purchasedCourses: [], courseEntitlements: [] }, exam, now.getTime()).action === 'create', 'Missing access creates a new entitlement');

  const untouchedLegacy = {
    purchasedCourses: ['exam1'],
    courseEntitlements: []
  };
  const legacyDecision = decideGrant(untouchedLegacy, exam, now.getTime());
  const legacyResult = applyGrant({
    user: untouchedLegacy,
    course: exam,
    decision: legacyDecision,
    validityMonths: 6,
    now
  });
  assert(legacyResult.mutated === false, 'Grant does not convert a legacy lifetime buyer into an expiring entitlement');
  assert(untouchedLegacy.courseEntitlements.length === 0, 'Legacy buyer keeps an empty entitlements array');
  assert(untouchedLegacy.purchasedCourses.length === 1, 'Legacy purchasedCourses stays untouched');

  const liveClone = {
    purchasedCourses: ['exam1'],
    courseEntitlements: [{ course: 'exam1', expiresAt: future, amountPaid: 79 }]
  };
  const liveResult = applyGrant({
    user: liveClone,
    course: exam,
    decision: decideGrant(liveClone, exam, now.getTime()),
    validityMonths: 1,
    now
  });
  assert(liveResult.mutated === false, 'Grant does not rewrite a live expiry');
  assert(new Date(liveClone.courseEntitlements[0].expiresAt).getTime() === future.getTime(), 'Live expiresAt is unchanged after a no-op grant');

  const mixed = {
    purchasedCourses: ['exam1'],
    courseEntitlements: []
  };
  const createOther = applyGrant({
    user: mixed,
    course: other,
    decision: decideGrant(mixed, other, now.getTime()),
    validityMonths: 6,
    now,
    paymentId: 'pay_new',
    amountPaid: 199
  });
  assert(createOther.action === 'create' && createOther.mutated === true, 'Grant can add a different course without touching the legacy one');
  assert(mixed.purchasedCourses.includes('exam1') && mixed.purchasedCourses.includes('exam2'), 'Legacy course id remains on purchasedCourses after granting another course');
  assert(mixed.courseEntitlements.length === 1 && mixed.courseEntitlements[0].course === 'exam2', 'New entitlement is only for the granted course');
  assert(mixed.courseEntitlements[0].expiresAt instanceof Date, 'New grants store an expiry from validity months');

  const toExtend = {
    purchasedCourses: ['exam1'],
    courseEntitlements: [{ course: 'exam1', purchasedAt: past, expiresAt: past, amountPaid: 79, razorpayPaymentId: 'pay_old' }]
  };
  const extendResult = applyGrant({
    user: toExtend,
    course: exam,
    decision: decideGrant(toExtend, exam, now.getTime()),
    validityMonths: 12,
    now,
    paymentId: 'pay_old',
    amountPaid: 79
  });
  assert(extendResult.action === 'extend', 'Expired access is extended in place');
  assert(toExtend.courseEntitlements.length === 1, 'Extend does not stack a second entitlement');
  assert(new Date(toExtend.courseEntitlements[0].expiresAt).getTime() > now.getTime(), 'Extended expiry is in the future');
  assert(new Date(toExtend.courseEntitlements[0].purchasedAt).getTime() === past.getTime(), 'Original purchasedAt is preserved on extend');
}

module.exports = { runCoursePurchaseAdminTests };

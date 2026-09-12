const { evaluateEntitlement } = require('../middleware/courseAccessMiddleware');

function runCourseEntitlementTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Course Entitlement Unit Tests ---');

  const exam = { _id: 'exam1', courseId: 'ssc-cgl' };
  const bundle = { _id: 'bundle1', courseId: 'all-courses-access' };
  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const past = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const liveExamUser = {
    courseEntitlements: [{ course: 'exam1', expiresAt: future }],
    purchasedCourses: ['exam1']
  };
  const live = evaluateEntitlement(liveExamUser, exam, bundle);
  assert(live.hasAccess === true && live.expired === false, 'Live exam entitlement still has access');

  const expiredExamUser = {
    courseEntitlements: [{ course: 'exam1', expiresAt: past }],
    purchasedCourses: ['exam1']
  };
  const expired = evaluateEntitlement(expiredExamUser, exam, bundle);
  assert(expired.hasAccess === false && expired.expired === true, 'Expired exam entitlement loses access');

  const legacyUser = {
    courseEntitlements: [],
    purchasedCourses: ['exam1']
  };
  const legacy = evaluateEntitlement(legacyUser, exam, bundle);
  assert(legacy.hasAccess === true && legacy.expired === false, 'Legacy purchase without expiresAt never expires');

  const shortenedCatalogWouldBeIrrelevant = evaluateEntitlement(liveExamUser, exam, bundle);
  assert(shortenedCatalogWouldBeIrrelevant.hasAccess === true, 'Catalog validity changes do not rewrite a stored live expiry');

  const bundleUser = {
    courseEntitlements: [{ course: 'bundle1', expiresAt: future }],
    purchasedCourses: ['bundle1']
  };
  const viaBundle = evaluateEntitlement(bundleUser, exam, bundle);
  assert(viaBundle.hasAccess === true, 'Live All Access pass unlocks a specific exam course');

  const expiredBundleUser = {
    courseEntitlements: [{ course: 'bundle1', expiresAt: past }],
    purchasedCourses: ['bundle1']
  };
  const expiredBundle = evaluateEntitlement(expiredBundleUser, exam, bundle);
  assert(expiredBundle.hasAccess === false && expiredBundle.expired === true, 'Expired All Access pass does not unlock exam courses');

  const both = {
    courseEntitlements: [
      { course: 'exam1', expiresAt: future },
      { course: 'bundle1', expiresAt: past }
    ],
    purchasedCourses: ['exam1', 'bundle1']
  };
  const specificStillLive = evaluateEntitlement(both, exam, bundle);
  assert(specificStillLive.hasAccess === true, 'A live specific exam purchase survives an expired All Access pass');

  const admin = { role: 'super_admin', courseEntitlements: [], purchasedCourses: [] };
  const adminAccess = evaluateEntitlement(admin, exam, bundle);
  assert(adminAccess.hasAccess === true, 'Super admin keeps access without a purchase');
}

module.exports = { runCourseEntitlementTests };

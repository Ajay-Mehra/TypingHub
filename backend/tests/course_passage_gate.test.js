// Offline tests for the course passage gate: free test categories stay public,
// paid course categories need a buyer (or an admin). Model lookups are stubbed.

require('./testConfigPlaceholders');

const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const Course = require('../models/Course');
const { coursePassageCourseId } = require('../controllers/passageController');
const { gateCoursePassages } = require('../middleware/coursePassageGate');

const fakeRes = () => {
  const res = { statusCode: 200, body: null, headers: {} };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  res.set = (k, v) => { res.headers[k] = v; return res; };
  return res;
};

const run = async (testType, token) => {
  const req = { params: { testType }, headers: token ? { authorization: `Bearer ${token}` } : {} };
  const res = fakeRes();
  let passed = false;
  await gateCoursePassages(req, res, () => { passed = true; });
  return { passed, res };
};

async function runCoursePassageGateTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Course Passage Gate Tests ---');

  assert(coursePassageCourseId('SSC CGL') === null, 'A free exam test category is public');
  assert(coursePassageCourseId('Certificate Test') === null, 'The certificate test category is public');
  assert(coursePassageCourseId('SSC CGL Course') === 'ssc-cgl', 'A course category maps to its course');
  assert(coursePassageCourseId('Junior Court Assistant Course') === 'supreme-court', 'The JCA course category maps to the supreme-court course');
  assert(coursePassageCourseId('Level 30') === 'complete-typing-course', 'Course level aliases map to the Complete Typing Course');
  assert(coursePassageCourseId('Some New Course') === 'unknown-course', 'An unknown course-like category is treated as paid');
  // 9 Oct 2026 courses: '<courseId>-course' keys map back to the course id.
  assert(coursePassageCourseId('CAPF HCM Course') === 'capf-hcm', 'The CAPF HCM course category maps to the capf-hcm course');
  assert(coursePassageCourseId('capf-hcm-course') === 'capf-hcm', 'The kebab CAPF HCM course key maps to the capf-hcm course');
  assert(coursePassageCourseId('CAPF HCM') === null, 'The CAPF HCM test category stays free');
  assert(coursePassageCourseId('Delhi High Court Course') === 'delhi-high-court', 'The Delhi High Court course category maps to its course');
  assert(coursePassageCourseId('Delhi High Court') === null, 'The Delhi High Court test category stays free');
  assert(coursePassageCourseId('Punjab & Haryana High Court Course') === 'punjab-haryana-high-court', 'The P&H High Court course category maps to its course');
  assert(coursePassageCourseId('UPSSSC JA Course') === 'upsssc-ja', 'The UPSSSC JA course category maps to the upsssc-ja course');
  assert(coursePassageCourseId('AP Court Typist Course') === 'ap-court-typist', 'The AP court typist course category maps to its course');
  assert(coursePassageCourseId('AP Court Typist') === null, 'The AP court typist test category stays free');
  // 17 Oct 2026 courses and their free test categories.
  for (const [category, courseId] of [
    ['MP High Court Course', 'mp-high-court'], ['mp-high-court-course', 'mp-high-court'],
    ['MP High Court Assistant Grade-III Hindi Typing Course', 'mp-high-court'],
    ['UKSSSC JA Course', 'uksssc-ja'], ['uksssc-ja-course', 'uksssc-ja'],
    ['MP Police ASI Course', 'mp-police-asi'], ['BSSC Inter Level Course', 'bssc-inter-level'],
    ['Agniveer Clerk Course', 'agniveer-clerk'], ['agniveer-clerk-course', 'agniveer-clerk'],
  ]) {
    assert(coursePassageCourseId(category) === courseId, `The ${category} category maps to the ${courseId} course`);
  }
  for (const category of ['MP High Court', 'mp-high-court', 'UKSSSC Junior Assistant', 'MP Police ASI', 'BSSC Inter Level', 'Agniveer Clerk']) {
    assert(coursePassageCourseId(category) === null, `The ${category} test category stays free`);
  }

  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const buyer = { _id: 'u1', tokenVersion: 0, courseEntitlements: [{ course: 'c-cgl', expiresAt: future }], purchasedCourses: [] };
  const stranger = { _id: 'u2', tokenVersion: 0, courseEntitlements: [], purchasedCourses: [] };
  const courses = { 'mp-high-court': { _id: 'c-mphc', courseId: 'mp-high-court' }, 'ssc-cgl': { _id: 'c-cgl', courseId: 'ssc-cgl' }, 'all-courses-access': { _id: 'c-all', courseId: 'all-courses-access' } };

  const origFindById = User.findById;
  const origFindOne = Course.findOne;
  User.findById = (id) => ({ select: async () => ({ u1: buyer, u2: stranger }[id] || null) });
  Course.findOne = (q) => {
    const doc = courses[q.courseId] || null;
    return Object.assign(Promise.resolve(doc), { select: () => ({ lean: async () => doc }) });
  };

  try {
    const sign = (id) => jwt.sign({ id, role: 'user', tokenVersion: 0 }, config.ACCESS_TOKEN_SECRET, { expiresIn: '5m' });

    let r = await run('SSC CGL');
    assert(r.passed, 'Free test passages load without signing in');

    r = await run('SSC CGL Course');
    assert(!r.passed && r.res.statusCode === 401, 'Course passages without a session get 401 (the client then refreshes)');
    assert(r.res.headers['Cache-Control'] === 'private, no-store', 'Course passage responses are never cached publicly');

    r = await run('SSC CGL Course', sign('u2'));
    assert(!r.passed && r.res.statusCode === 403 && r.res.body.code === 'NOT_PURCHASED', 'A signed-in non-buyer gets 403');

    r = await run('SSC CGL Course', sign('u1'));
    assert(r.passed, 'A buyer with a live entitlement gets the course passages');

    assert((await run('MP High Court')).passed, 'MPHC free practice remains public');
    r = await run('MP High Court Course');
    assert(!r.passed && r.res.statusCode === 401 && r.res.headers['Cache-Control'] === 'private, no-store', 'MPHC paid requests are private');
    r = await run('mp-high-court-course', sign('u1'));
    assert(!r.passed && r.res.statusCode === 403, 'An unrelated course does not unlock MPHC');
    buyer.courseEntitlements = [{ course: 'c-mphc', expiresAt: future }];
    assert((await run('MP High Court Course', sign('u1'))).passed, 'MPHC entitlement unlocks its own bank');
    buyer.courseEntitlements = [{ course: 'c-all', expiresAt: future }];
    assert((await run('MP High Court Course', sign('u1'))).passed, 'All Courses Access unlocks MPHC');

    r = await run('SSC CGL Course', 'not-a-token');
    assert(!r.passed && r.res.statusCode === 401, 'A forged token is rejected');
  } finally {
    User.findById = origFindById;
    Course.findOne = origFindOne;
  }
}

module.exports = { runCoursePassageGateTests };

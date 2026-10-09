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

  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const buyer = { _id: 'u1', tokenVersion: 0, courseEntitlements: [{ course: 'c-cgl', expiresAt: future }], purchasedCourses: [] };
  const stranger = { _id: 'u2', tokenVersion: 0, courseEntitlements: [], purchasedCourses: [] };
  const courses = { 'ssc-cgl': { _id: 'c-cgl', courseId: 'ssc-cgl' }, 'all-courses-access': { _id: 'c-all', courseId: 'all-courses-access' } };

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

    r = await run('SSC CGL Course', 'not-a-token');
    assert(!r.passed && r.res.statusCode === 401, 'A forged token is rejected');
  } finally {
    User.findById = origFindById;
    Course.findOne = origFindOne;
  }
}

module.exports = { runCoursePassageGateTests };

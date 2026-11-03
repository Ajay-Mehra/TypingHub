// Offline regression tests for the 10 Oct 2026 audit fixes:
//   - paid course passages: the gate and the controller read the same
//     category, run together through the real Express router (no DB; model
//     lookups are stubbed and Passage.find matches an in-memory list);
//   - one text clean-up for the competition and certificate scorers (NFC,
//     curly quotes, invisible joiners);
//   - a certificate stage cannot run long past its 10 minutes;
//   - the competition passage cannot change under running attempts.

require('./testConfigPlaceholders');

const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken');
const config = require('../config');
const cache = require('../utils/cache');
const Passage = require('../models/Passage');
const User = require('../models/User');
const Course = require('../models/Course');
const Admin = require('../models/Admin');
const Competition = require('../models/Competition');
const CompetitionRegistration = require('../models/CompetitionRegistration');
const CertificateAttempt = require('../models/CertificateAttempt');
const passagesRouter = require('../routes/passages');
const { getPassagesByTestType } = require('../controllers/passageController');
const { computeTypingMetrics, normalizeQuotes } = require('../utils/typingScore');
const attempts = require('../utils/certificateAttempts');

const fakeRes = () => {
  const res = { statusCode: 200, body: null, headers: {} };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  res.set = (k, v) => { res.headers[k] = v; return res; };
  return res;
};

// Saves and restores model statics around a block of stubs.
const stubber = () => {
  const saved = [];
  return {
    stub(model, name, fn) { saved.push([model, name, model[name]]); model[name] = fn; },
    restore() { while (saved.length) { const [model, name, fn] = saved.pop(); model[name] = fn; } }
  };
};

// GET with the path sent exactly as written (percent-encoding included).
const get = (port, path, token) => new Promise((resolve, reject) => {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  http.get({ host: '127.0.0.1', port, path, headers, agent: false }, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
      let body = null;
      try { body = JSON.parse(data); } catch { body = data; }
      resolve({ status: res.statusCode, headers: res.headers, body });
    });
  }).on('error', reject);
});

const titles = (body) => (Array.isArray(body) ? body.map((p) => p.title).sort().join(',') : '');

async function runPassageGateHttpTests(assert) {
  const DOCS = [
    { _id: 'f1', title: 'free-cgl', testTypes: ['SSC CGL'], createdAt: 1 },
    { _id: 'f2', title: 'free-hindi', testTypes: ['Hindi Typing Test'], createdAt: 2 },
    { _id: 'p1', title: 'paid-cgl', testTypes: ['SSC CGL Course'], createdAt: 3 },
    { _id: 'p2', title: 'paid-chsl-hindi', testTypes: ['SSC CHSL Course'], createdAt: 4 },
    { _id: 'p3', title: 'paid-level', testTypes: ['Level 30'], createdAt: 5 },
    { _id: 'm1', title: 'mixed', testTypes: ['SSC CGL', 'SSC CGL Course'], createdAt: 6 }
  ];
  // 'match' mimics MongoDB on the controller's query; 'all' returns every
  // passage, as if the database matched more than the checks expected (its
  // case-insensitive regex folds some non-ASCII letters to ASCII ones).
  let mode = 'match';
  let finds = 0;
  const s = stubber();
  s.stub(Passage, 'find', (q) => {
    finds += 1;
    const names = q.$or[0].testTypes.$in;
    const pattern = q.$or[1].testTypes;
    const hits = mode === 'all'
      ? DOCS
      : DOCS.filter((d) => d.testTypes.some((t) => names.includes(t) || pattern.test(t)));
    return { sort: () => ({ lean: async () => hits.map((d) => ({ ...d, testTypes: [...d.testTypes] })) }) };
  });

  const future = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const users = {
    u1: { _id: 'u1', tokenVersion: 0, courseEntitlements: [{ course: 'c-cgl', expiresAt: future }], purchasedCourses: [] },
    u2: { _id: 'u2', tokenVersion: 0, courseEntitlements: [], purchasedCourses: [] }
  };
  const courses = { 'ssc-cgl': { _id: 'c-cgl', courseId: 'ssc-cgl' }, 'all-courses-access': { _id: 'c-all', courseId: 'all-courses-access' } };
  s.stub(User, 'findById', (id) => ({ select: async () => users[id] || null }));
  s.stub(Course, 'findOne', (q) => {
    const doc = courses[q.courseId] || null;
    return Object.assign(Promise.resolve(doc), { select: () => ({ lean: async () => doc }) });
  });
  s.stub(Admin, 'findById', async (id) => (id === 'a1' ? { _id: 'a1', isApproved: true, tokenVersion: 0, lastSeenAt: new Date() } : null));
  s.stub(Admin, 'updateOne', () => Promise.resolve());

  const sign = (id, role = 'user') => jwt.sign({ id, role, tokenVersion: 0 }, config.ACCESS_TOKEN_SECRET, { expiresIn: '5m' });
  const buyer = sign('u1');
  const stranger = sign('u2');
  const admin = sign('a1', 'super_admin');

  const app = express();
  app.use('/api/passages', passagesRouter);
  const server = await new Promise((resolve) => { const srv = app.listen(0, '127.0.0.1', () => resolve(srv)); });
  const { port } = server.address();
  const T = (encoded) => `/api/passages/test/${encoded}`;

  try {
    cache.clear();

    // The audit's bypasses: each looked free to the gate and became
    // 'ssc-cgl-course' (or a Complete Typing Course alias) in the controller.
    const bypasses = [
      ['ssc-cgl-couonx%3Drse', "'on<word>=' inside 'course'"],
      ['ssc-cgl-couonx=rse', "'on<word>=' sent unencoded"],
      ['ssc-cgl-cjavascript%3Aourse', "'javascript:' inside 'course'"],
      ['SSC%20CGL%20Co%3Cscript%3E%3C%2Fscript%3Eurse', 'a script block inside the category'],
      ['Complete%20Typing%20Cojavascript%3Aurse', "'javascript:' in the Complete Typing Course"],
      ['ssc-chsl-couonx%3Drse', 'the CHSL course (Hindi premium pool)'],
      ['ssc-cgl-couONX%20%3Drse', "'on<word> =' with a space and mixed case"]
    ];
    for (const [path, label] of bypasses) {
      finds = 0;
      const r = await get(port, T(path));
      assert(r.status === 400 && finds === 0 && !Array.isArray(r.body),
        `Paid passages gate: ${label} is refused (400) before any passage lookup`);
    }
    for (const [path, label] of bypasses.slice(0, 2)) {
      const r = await get(port, T(path), buyer);
      assert(r.status === 400, `Paid passages gate: ${label} is refused for a buyer too`);
    }

    // A double-encoded value reaches the controller as a literal '%3D' and
    // matches nothing.
    let r = await get(port, T('ssc-cgl-couonx%253Drse'));
    assert(r.status === 200 && Array.isArray(r.body) && r.body.length === 0, 'Paid passages gate: a double-encoded bypass matches no passages');

    // Free categories still work, in every spelling the site uses.
    r = await get(port, T('SSC%20CGL'));
    assert(r.status === 200 && titles(r.body) === 'free-cgl', 'Free test passages load without signing in and carry no course passage');
    r = await get(port, T('ssc-cgl'));
    assert(r.status === 200 && titles(r.body) === 'free-cgl', 'The kebab-case free category loads the same passages');
    r = await get(port, T('SSC%20%20CGL%20'));
    assert(r.status === 200 && titles(r.body) === 'free-cgl', 'Extra spaces in a free category are still accepted');
    r = await get(port, T('Hindi%20Typing%20Test'));
    assert(r.status === 200 && titles(r.body) === 'free-hindi', 'The Hindi fallback category loads');

    // Course categories need a session and a purchase.
    r = await get(port, T('SSC%20CGL%20Course'));
    assert(r.status === 401 && r.headers['cache-control'] === 'private, no-store', 'Course passages without a session get 401 and no-store');
    r = await get(port, T('ssc-cgl-course'), stranger);
    assert(r.status === 403 && r.body.code === 'NOT_PURCHASED', 'A signed-in non-buyer gets 403');
    r = await get(port, T('SSC%20CGL%20Course'), buyer);
    assert(r.status === 200 && titles(r.body) === 'mixed,paid-cgl' && r.headers['cache-control'] === 'private, no-store',
      'A buyer gets the course passages with Cache-Control: private, no-store');
    r = await get(port, T('Some%20New%20Course'), admin);
    assert(r.status === 200 && Array.isArray(r.body), 'An approved admin can browse any course category');

    // The paid result is cached now. Neither an anonymous request nor the
    // controller called without the gate may read it.
    r = await get(port, T('SSC%20CGL%20Course'));
    assert(r.status === 401, 'A warm cache does not open course passages to an anonymous request');
    const direct = fakeRes();
    await getPassagesByTestType({ params: { testType: 'SSC CGL Course' }, headers: {} }, direct);
    assert(direct.statusCode === 403 && !Array.isArray(direct.body) && direct.headers['Cache-Control'] === 'private, no-store',
      'The controller refuses a course category that the gate did not open');
    const wrongCourse = fakeRes();
    await getPassagesByTestType({ params: { testType: 'SSC CHSL Course' }, headers: {}, coursePassageAccess: 'ssc-cgl' }, wrongCourse);
    assert(wrongCourse.statusCode === 403, 'Access opened for one course does not open another');

    // Defence in depth: whatever the database returns, a free category never
    // serves a course passage, and that filtered result is what gets cached.
    cache.clear();
    mode = 'all';
    r = await get(port, T('SSC%20CGL'));
    assert(r.status === 200 && titles(r.body) === 'free-cgl,free-hindi', 'A free category drops every course passage the database returns');
    mode = 'match';
    r = await get(port, T('SSC%20CGL'));
    assert(r.status === 200 && titles(r.body) === 'free-cgl,free-hindi', 'The cached free result is the filtered one');
    cache.clear();
  } finally {
    await new Promise((resolve) => server.close(resolve));
    s.restore();
    cache.clear();
  }
}

function runScoringNormalisationTests(assert) {
  // Precomposed nukta letters (U+0958 qa, U+095B za) are not NFC; the browser
  // sends NFC text, so the certificate scorer used to mark every one wrong.
  const word = '\u0958\u093E\u0928\u0942\u0928 \u095B\u093F\u0932\u093E \u2018\u0928\u094D\u092F\u093E\u092F\u2019 ';
  const nuktaPassage = word.repeat(60).trim();
  const typedNfc = nuktaPassage.replace(/[\u2018\u2019]/g, "'").normalize('NFC');
  const cert = attempts.scoreStage(nuktaPassage, typedNfc);
  const comp = computeTypingMetrics({ typedText: typedNfc, passage: nuktaPassage, timeTakenSeconds: 600 });
  assert(cert.mistakes === 0 && cert.accuracy === 100 && cert.passed, 'Certificate: a non-NFC Hindi passage typed exactly scores 100% with no mistakes');
  assert(comp.mistakes === 0 && comp.accuracy === 100, 'Competition: the same Hindi text scores 100% with no mistakes');

  // Zero-width joiners from a Hindi or phone keyboard do not change the word.
  const hindi = '\u092F\u0939 \u0935\u093F\u0926\u094D\u092F\u093E\u0932\u092F \u0915\u093E \u0915\u094D\u0937\u0947\u0924\u094D\u0930 \u0939\u0948\u0964 ';
  const hindiPassage = hindi.repeat(40).trim();
  const withJoiners = hindiPassage
    .replace(/\u0926\u094D\u092F/g, '\u0926\u094D\u200D\u092F')
    .replace(/\u0915\u094D\u0937/g, '\u0915\u094D\u0937\u200C');
  const certZw = attempts.scoreStage(hindiPassage, withJoiners);
  const compZw = computeTypingMetrics({ typedText: withJoiners, passage: hindiPassage, timeTakenSeconds: 600 });
  assert(withJoiners !== hindiPassage && certZw.mistakes === 0 && certZw.accuracy === 100, 'Certificate: ZWJ/ZWNJ typed inside Hindi words are not mistakes');
  assert(compZw.mistakes === 0 && compZw.accuracy === 100, 'Competition: ZWJ/ZWNJ typed inside Hindi words are not mistakes');

  const english = 'the clerk filed the order before noon';
  const invisible = 'the cl\u00ADerk fi\u200Bled the\uFEFF order be\u2060fore noon';
  assert(computeTypingMetrics({ typedText: invisible, passage: english, timeTakenSeconds: 60 }).mistakes === 0,
    'Soft hyphen, zero-width space, BOM and word joiner are ignored');
  assert(normalizeQuotes('a\u200Db\u200Cc\u200Bd\u2060e\uFEFFf\u00ADg') === 'abcdefg', 'normalizeQuotes strips every invisible joiner');
  const wrong = computeTypingMetrics({ typedText: 'the cl\u200Derk filled the order before noon', passage: english, timeTakenSeconds: 60 });
  assert(wrong.mistakes >= 1, 'A real wrong word still counts after the invisible characters are dropped');

  // Curly quotes in the passage, straight quotes typed: both scorers agree.
  const curly = ('He said \u201Cthe court\u2019s order is final\u201D and left. ').repeat(40).trim();
  const straight = curly.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
  const certQ = attempts.scoreStage(curly, straight);
  const compQ = computeTypingMetrics({ typedText: straight, passage: curly, timeTakenSeconds: 600 });
  assert(certQ.accuracy === 100 && compQ.accuracy === 100 && certQ.mistakes === 0 && compQ.mistakes === 0,
    'Curly-quote passages typed with straight quotes score 100% in both scorers');
}

async function runCertificateStageWindowTests(assert) {
  const WORDS = 'the court clerk typed the order in plain english and checked every figure before the hearing began'.split(' ');
  const passageText = Array.from({ length: 400 }, (_, i) => WORDS[i % WORDS.length]).join(' ');
  const typed = passageText.split(' ').slice(0, 250).join(' ');
  const store = new Map();
  const passages = [{ _id: 'p1', content: passageText }];
  const s = stubber();
  const wrap = (doc) => Object.assign(doc, { save: async () => doc, markModified() {} });
  s.stub(CertificateAttempt, 'create', async (row) => { const doc = wrap({ stages: [], certificateId: null, ...row }); store.set(row.attemptId, doc); return doc; });
  s.stub(CertificateAttempt, 'findOne', async (q) => store.get(q.attemptId) || null);
  s.stub(Passage, 'find', () => ({ sort: () => ({ select: () => ({ lean: async () => passages }) }) }));
  s.stub(Passage, 'findById', (id) => ({ select: () => ({ lean: async () => passages.find((p) => p._id === id) || null }) }));

  try {
    const t0 = new Date('2026-10-10T10:00:00Z');
    const at = (sec) => new Date(t0.getTime() + sec * 1000);
    const finishAfter = async (seconds) => {
      const id = (await attempts.createAttempt()).body.attemptId;
      // This fixture exercises pre-upgrade timing, independently of the new
      // 30/95 standard covered in certificate_assessment_v2.test.js.
      store.get(id).ruleProfile = undefined;
      await attempts.startStage({ attemptId: id, stage: 1, now: t0 });
      return attempts.finishStage({ attemptId: id, stage: 1, typedText: typed, now: at(seconds) });
    };

    let r = await finishAfter(600 + 120);
    assert(r.status === 200 && r.body.passed, 'Certificate: a stage submitted within 2 minutes of its 10 minutes is accepted');
    r = await finishAfter(600 + 121);
    assert(r.status === 400 && /too long/.test(r.body.message), 'Certificate: a stage submitted more than 2 minutes late is refused');
    r = await finishAfter(600 + 30 * 60);
    assert(r.status === 400, 'Certificate: thirty minutes of pauses no longer fit inside a stage');
    r = await finishAfter(600 - 21);
    assert(r.status === 400 && /10 minutes/.test(r.body.message), 'Certificate: a stage still cannot end early');
  } finally {
    s.restore();
  }
}

async function runCompetitionPassageGuardTests(assert) {
  const controller = require('../controllers/competitionController');
  const PASSAGE = 'The quick brown fox jumps over the lazy dog while the typist keeps a steady rhythm and checks every word.';
  const makeCompetition = (overrides = {}) => ({
    _id: 'c1',
    isNew: false,
    title: 'Test Competition',
    isRegistrationActive: false,
    isCompetitionActive: true,
    entryFee: 0,
    maxSlots: 100,
    minSlots: 2,
    passage: PASSAGE,
    durationSeconds: 600,
    totalRegistrations: 5,
    status: 'live',
    save: async function save() { this.saved = true; return this; },
    ...overrides
  });
  const makeRes = () => {
    const res = { statusCode: 0, body: null };
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (payload) => { res.body = payload; return res; };
    return res;
  };

  const s = stubber();
  let comp;
  let started = [];
  let lookups = 0;
  s.stub(Competition, 'findOne', () => ({ sort: async () => comp }));
  s.stub(CompetitionRegistration, 'find', (q) => {
    lookups += 1;
    const rows = q.competitionId === 'c1' ? started : [];
    return { select: () => ({ lean: async () => rows }) };
  });

  const update = async (body) => {
    const res = makeRes();
    await controller.updateCompetitionSettings({ body }, res);
    return res;
  };
  const NEW_TEXT = 'A different passage the admin pasted in while the test was running, long enough to be usable here.';

  try {
    const now = Date.now();
    comp = makeCompetition();
    started = [{ startedAt: new Date(now - 60 * 1000), attemptDurationSeconds: 600 }];
    let r = await update({ passage: NEW_TEXT });
    assert(r.statusCode === 409 && comp.passage === PASSAGE && !comp.saved, 'Competition: the passage cannot change while an attempt is running');

    comp = makeCompetition();
    r = await update({ passage: PASSAGE.replace(/ /g, '  ').replace('fox', 'fox\r\n'), isCompetitionActive: false });
    assert(r.statusCode === 200 && comp.saved && comp.isCompetitionActive === false,
      'Competition: Stop with the same passage (spacing aside) still saves while attempts run');

    comp = makeCompetition();
    started = [{ startedAt: new Date(now - 700 * 1000), attemptDurationSeconds: 600 }];
    r = await update({ passage: NEW_TEXT });
    assert(r.statusCode === 200 && comp.passage === NEW_TEXT, 'Competition: an abandoned attempt past its window does not block an edit');

    comp = makeCompetition({ isCompetitionActive: false });
    started = [];
    r = await update({ passage: NEW_TEXT, isCompetitionActive: true, forceActivate: true });
    assert(r.statusCode === 200 && comp.passage === NEW_TEXT && comp.isCompetitionActive === true,
      'Competition: the passage can be set and the test started before anyone begins');

    lookups = 0;
    comp = makeCompetition();
    r = await update({ passage: PASSAGE });
    assert(r.statusCode === 200 && lookups === 0, 'Competition: an unchanged passage needs no registration lookup');
  } finally {
    s.restore();
  }
}

async function runSecurityParityTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Paid Passage Gate + Scorer Parity Tests ---');
  await runPassageGateHttpTests(assert);
  runScoringNormalisationTests(assert);
  await runCertificateStageWindowTests(assert);
  await runCompetitionPassageGuardTests(assert);
}

module.exports = { runSecurityParityTests };

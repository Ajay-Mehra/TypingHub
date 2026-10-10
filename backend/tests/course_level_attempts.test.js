// Offline tests for the server-scored Level 30 assessment, the course
// certificate that is issued only from it, and the server copy of course
// progress. Every model is stubbed; nothing connects to MongoDB.

const Passage = require('../models/Passage');
const Course = require('../models/Course');
const User = require('../models/User');
const Certificate = require('../models/Certificate');
const CourseLevelAttempt = require('../models/CourseLevelAttempt');
const CourseProgress = require('../models/CourseProgress');
const attempts = require('../utils/courseLevelAttempts');
const progress = require('../utils/courseProgress');
const { generateCourseCertificate } = require('../controllers/certificateController');

const WORDS = 'the clerk filed every order before noon and checked each figure twice while the court waited patiently'.split(' ');
const OTHER = 'rain fell over the hills as farmers carried grain to market along muddy village roads at dawn'.split(' ');
const make = (list, n) => Array.from({ length: n }, (_, i) => list[i % list.length]).join(' ');
const passageText = make(WORDS, 900);
const otherText = make(OTHER, 900);
const typedWords = (n, text = passageText) => text.split(' ').slice(0, n).join(' ');

// A query stand-in: chainable like a Mongoose query, awaitable for its value.
const q = (value) => {
  const chain = {
    sort: () => chain,
    limit: () => chain,
    select: () => chain,
    lean: () => chain,
    then: (ok, bad) => Promise.resolve(typeof value === 'function' ? value() : value).then(ok, bad)
  };
  return chain;
};

const makeRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};

function stubAll(t) {
  const saved = [];
  const stub = (obj, key, fn) => { saved.push([obj, key, obj[key]]); obj[key] = fn; };
  t.restore = () => { for (const [obj, key, fn] of saved.reverse()) obj[key] = fn; };
  return stub;
}

async function runCourseLevelAttemptTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Course Level 30 Attempt, Certificate & Progress Tests ---');

  // Scoring alone, by the level page's rule (30 WPM, 95%, at least 60 s).
  let score = attempts.scoreLevel30(passageText, typedWords(600), { seconds: 900 });
  const chars600 = typedWords(600).length;
  assert(score.passed && score.netSpeed === Math.round(chars600 / 5 / 15) && score.accuracy === 100,
    'A clean 15-minute Level 30 is scored at 5 characters per word and passes');
  score = attempts.scoreLevel30(passageText, typedWords(40), { seconds: 50 });
  assert(!score.passed && score.tooShort && score.minSeconds === 60, 'A Level 30 shorter than 60 seconds does not count');
  const sloppy = typedWords(600).split(' ').map((w, i) => (i % 4 === 0 ? 'zzzz' : w)).join(' ');
  score = attempts.scoreLevel30(passageText, sloppy, { seconds: 900 });
  assert(!score.passed && score.accuracy < 95, 'Below 95% accuracy fails Level 30');

  const ranked = attempts.rankPassages([{ _id: 'a', content: otherText }, { _id: 'b', content: passageText }, { _id: 'c', content: otherText.split(' ').reverse().join(' ') }], typedWords(50), 1);
  assert(ranked.length === 1 && ranked[0]._id === 'b', 'The typed opening finds the passage the learner chose');

  const t = {};
  const stub = stubAll(t);
  const attemptStore = new Map();
  const progressStore = new Map();
  const certStore = [];
  const passages = [{ _id: 'p1', content: otherText }, { _id: 'p2', content: passageText }];
  const course = { _id: 'course1', courseId: 'complete-typing-course', title: 'Complete Typing Course' };
  const buyer = { _id: 'u1', purchasedCourses: ['course1'], courseEntitlements: [] };
  const stranger = { _id: 'u2', purchasedCourses: [], courseEntitlements: [] };
  const wrap = (doc) => Object.assign(doc, { save: async () => doc });

  stub(Passage, 'find', (filter) => q(() => (filter && filter._id ? passages.filter((p) => filter._id.$in.includes(p._id)) : passages)));
  stub(CourseLevelAttempt, 'create', async (row) => {
    const doc = wrap({ _id: `a${attemptStore.size + 1}`, finishedAt: null, passed: false, certificateId: null, expiresAt: new Date(), ...row });
    attemptStore.set(row.attemptId, doc);
    return doc;
  });
  stub(CourseLevelAttempt, 'findOne', (filter) => q(() => {
    const rows = [...attemptStore.values()];
    if (filter.attemptId) return rows.find((r) => r.attemptId === filter.attemptId && String(r.user) === String(filter.user)) || null;
    const passed = rows.filter((r) => String(r.user) === String(filter.user) && r.passed && r.level === filter.level);
    return passed.sort((a, b) => b.netSpeed - a.netSpeed)[0] || null;
  }));
  stub(CourseLevelAttempt, 'updateOne', async () => ({}));
  const key = (f) => `${f.user}:${f.courseId}`;
  const applyUpdate = (doc, update) => {
    for (const [k, v] of Object.entries(update.$set || {})) doc[k] = v;
    for (const [k, v] of Object.entries(update.$max || {})) doc[k] = Math.max(doc[k] || 0, v);
    for (const [k, v] of Object.entries(update.$addToSet || {})) {
      const values = v && v.$each ? v.$each : [v];
      doc[k] = [...new Set([...(doc[k] || []), ...values])];
    }
    return doc;
  };
  stub(CourseProgress, 'findOne', (filter) => q(() => progressStore.get(key(filter)) || null));
  stub(CourseProgress, 'findOneAndUpdate', (filter, update) => q(() => {
    const doc = progressStore.get(key(filter)) || { user: filter.user, courseId: filter.courseId, completedLevels: [], level30Result: null, history: {} };
    progressStore.set(key(filter), applyUpdate(doc, update));
    return doc;
  }));
  stub(CourseProgress, 'updateOne', async (filter, update) => {
    const doc = progressStore.get(key(filter));
    const wpm = update.$set.level30Result.wpm;
    if (doc && (!doc.level30Result || doc.level30Result.wpm < wpm)) doc.level30Result = update.$set.level30Result;
    return {};
  });
  stub(Course, 'findOne', (filter) => q(() => (filter.courseId === course.courseId ? course : null)));
  stub(User, 'findById', (id) => q(() => [buyer, stranger].find((u) => u._id === String(id)) || null));
  stub(Certificate, 'findOne', async (filter) => certStore.find((c) => c.userId === filter.userId && c.courseId === filter.courseId) || null);
  stub(Certificate, 'create', async (row) => { const doc = { ...row, testDate: new Date() }; certStore.push(doc); return doc; });

  const claim = async (user, body) => {
    const res = makeRes();
    await generateCourseCertificate({ user, body: { userName: 'Asha Verma', fatherName: 'Ravi Verma', courseId: 'complete-typing-course', ...body } }, res);
    return res;
  };

  try {
    const t0 = new Date('2026-10-10T10:00:00Z');
    const at = (sec) => new Date(t0.getTime() + sec * 1000);

    // The forgery: a buyer posts 99 WPM / 100% with no Level 30 attempt.
    let res = await claim(buyer, { typingSpeed: 99, accuracy: 100 });
    assert(res.statusCode === 400 && /Level 30/.test(res.body.message) && certStore.length === 0,
      'A course certificate is refused without a server-scored Level 30 pass, whatever the body claims');

    const started = await attempts.startAttempt({ userId: 'u1', now: t0 });
    const id = started.body.attemptId;
    assert(started.status === 201 && /^[a-f0-9]{32}$/.test(id) && attemptStore.get(id).passageIds.length === 2,
      'Starting Level 30 records the start time and the passages the engine offers');

    let r = await attempts.finishAttempt({ userId: 'u2', attemptId: id, typedText: typedWords(600), timeTaken: 900, now: at(905) });
    assert(r.status === 404, 'Another account cannot submit this attempt');

    // 600 words claimed in 900 s, but only 300 s passed on the server: the
    // typing time is capped at what the server measured (plus slack), and a
    // text that fast is refused as implausible.
    r = await attempts.finishAttempt({ userId: 'u1', attemptId: id, typedText: typedWords(900), timeTaken: 900, now: at(120) });
    assert(r.status === 400 && /could not be accepted/.test(r.body.message), 'Text typed faster than humanly plausible for the measured time is refused');

    r = await attempts.finishAttempt({ userId: 'u1', attemptId: id, typedText: typedWords(600), timeTaken: 900, backspaces: 4, now: at(930) });
    const expected = attempts.scoreLevel30(passageText, typedWords(600), { seconds: 900, backspaces: 4 });
    assert(r.status === 200 && r.body.passed && r.body.wpm === expected.netSpeed && r.body.accuracy === 100,
      'Level 30 is scored on the server against the passage that was typed');
    assert(attemptStore.get(id).expiresAt === null && attemptStore.get(id).passageId === 'p2', 'A passed attempt is kept for a later claim');
    const stored = progressStore.get('u1:complete-typing-course');
    assert(stored && stored.completedLevels.includes(30) && stored.level30Result.wpm === expected.netSpeed,
      'A pass marks Level 30 complete in the server progress');

    r = await attempts.finishAttempt({ userId: 'u1', attemptId: id, typedText: typedWords(600), timeTaken: 900, now: at(940) });
    assert(r.status === 409, 'An attempt cannot be submitted twice');

    // A failed second attempt does not lower the stored result.
    const second = await attempts.startAttempt({ userId: 'u1', now: at(1000) });
    r = await attempts.finishAttempt({ userId: 'u1', attemptId: second.body.attemptId, typedText: typedWords(200), timeTaken: 900, now: at(1905) });
    assert(r.status === 200 && !r.body.passed && progressStore.get('u1:complete-typing-course').level30Result.wpm === expected.netSpeed,
      'A failed retake keeps the earlier pass');

    res = await claim(buyer, { typingSpeed: 99, accuracy: 100, testResults: [{ wpm: 99, accuracy: 100 }] });
    assert(res.statusCode === 201 && res.body.certificate.typingSpeed === expected.netSpeed && res.body.certificate.accuracy === 100,
      'The course certificate prints the server-scored Level 30 result, not the request body');
    assert(certStore[0].testResults[0].testNumber === 30 && certStore[0].testResults[0].wpm === expected.netSpeed, 'The stored certificate carries the Level 30 row');

    res = await claim(buyer, { typingSpeed: 120 });
    assert(res.statusCode === 200 && res.body.certificate.typingSpeed === expected.netSpeed && certStore.length === 1,
      'Claiming again returns the certificate already issued');

    res = await claim(stranger, {});
    assert(res.statusCode === 403, 'A learner who has not bought the course gets no certificate');

    res = await claim(buyer, { courseId: 'ssc-cgl' });
    assert(res.statusCode === 404 || res.statusCode === 400, 'No new certificate for a course without a server-scored assessment');

    // Progress: sanitise, merge, and the server-only Level 30 result.
    const clean = progress.sanitizeProgress({
      completedLevels: [1, 2, 2, 31, 0, '3', 'x'],
      currentWPM: 9999,
      bestAccuracy: 140,
      level30Result: { wpm: 200, accuracy: 100 },
      history: { 1: [{ timestamp: 5, wpm: 20, accuracy: 90, errors: 1, time: 60 }, { timestamp: 'bad' }], 99: [{ timestamp: 6 }] }
    }, { now: 1000 });
    assert(clean.completedLevels.join() === '1,2,3' && clean.currentWPM === 250 && clean.bestAccuracy === 100 && clean.level30Result === null,
      'A progress upload is bounded and cannot set the Level 30 result');
    assert(Object.keys(clean.history).join() === '1' && clean.history['1'].length === 1, 'Only valid levels and records are kept in the history');

    const merged = progress.mergeProgress(
      { completedLevels: [1, 2, 5], currentWPM: 40, bestAccuracy: 90, history: { 1: [{ timestamp: 1 }, { timestamp: 2 }] }, level30Result: { wpm: 31 } },
      { completedLevels: [1, 3], currentWPM: 35, bestAccuracy: 97, history: { 1: [{ timestamp: 2 }, { timestamp: 3 }], 2: [{ timestamp: 4 }] } }
    );
    assert(merged.completedLevels.join() === '1,2,3,5' && merged.currentWPM === 40 && merged.bestAccuracy === 97,
      'Merging keeps the union of completed levels and the best results');
    assert(merged.history['1'].map((x) => x.timestamp).join() === '1,2,3' && merged.history['2'].length === 1 && merged.level30Result.wpm === 31,
      'Merging joins attempt histories by timestamp and keeps the server Level 30 result');
    const many = progress.mergeRecords(Array.from({ length: 80 }, (_, i) => ({ timestamp: i + 1 })), []);
    assert(many.length === progress.MAX_HISTORY && many[0].timestamp === 31, 'Only the newest attempts of a level are kept');

    let p = await progress.saveProgress({ userId: 'u3', courseId: 'complete-typing-course', body: { progress: { completedLevels: [1, 2], currentWPM: 22, history: { 2: [{ timestamp: 10, wpm: 22, accuracy: 96, errors: 0, time: 300 }] } } }, now: 100000 });
    assert(p.status === 200 && p.body.progress.completedLevels.join() === '1,2' && p.body.progress.history['2'][0].wpm === 22, 'A first upload creates the server progress');
    p = await progress.saveProgress({ userId: 'u3', courseId: 'complete-typing-course', body: { progress: { completedLevels: [1], currentWPM: 10 } }, now: 100000 });
    assert(p.body.progress.completedLevels.join() === '1,2' && p.body.progress.currentWPM === 22 && p.body.progress.history['2'].length === 1,
      'An older browser copy cannot undo completed levels or lower best results');
    p = await progress.getProgress({ userId: 'u1', courseId: 'complete-typing-course' });
    assert(p.status === 200 && p.body.progress.level30Result && p.body.progress.level30Result.verified && p.body.progress.completedLevels.includes(30),
      'Reading progress returns the server-verified Level 30 result');
    p = await progress.getProgress({ userId: 'u1', courseId: 'constructor' });
    assert(p.status === 404, 'Progress is kept only for courses that have it');
  } finally {
    t.restore();
  }
}

module.exports = { runCourseLevelAttemptTests };

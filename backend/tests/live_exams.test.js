// Offline unit tests for the free daily Live Typing Test: IST window rules,
// passage exposure, request validation, Telegram announce-once logic and the
// /live-exam/:id route recognition. No database, network or server.js.

const {
  examStatus,
  isValidObjectId,
  passageForDate,
  publicExamDetail,
  publicExamList,
  validateExamInput
} = require('../utils/liveExamSchedule');
const { validateLiveExamRequest } = require('../utils/liveExamRequest');
const { announceDueExams, announceExamNow, buildAnnouncement, getTelegramConfig } = require('../utils/liveExamTelegram');

const ID = '64b7f0c2a1b2c3d4e5f60718';

const baseExam = () => ({
  _id: ID,
  name: 'SSC CGL',
  isLive: true,
  language: 'English',
  timeLimit: 15,
  startTime: '10:00',
  endTime: '18:00',
  startDate: '2026-10-04',
  endDate: '2026-10-06',
  passages: ['Passage one text.', 'Passage two text.', 'Passage three text.']
});

const at = (iso) => new Date(iso);

function runScheduleTests(assert) {
  const exam = baseExam();
  // 08:30 IST on the first day.
  let s = examStatus(exam, at('2026-10-04T03:00:00Z'));
  assert(s.status === 'later-today', 'Before the window on a range day is later-today');
  assert(s.opensAt.toISOString() === '2026-10-04T04:30:00.000Z', 'Window opens at 10:00 IST (04:30 UTC)');

  // 01:30 IST on 4 Oct is still 3 Oct in UTC: the IST date must win.
  s = examStatus(exam, at('2026-10-03T20:00:00Z'));
  assert(s.today === '2026-10-04' && s.status === 'later-today', 'IST date is used, not the server/UTC date');

  assert(examStatus(exam, at('2026-10-04T04:30:00Z')).status === 'live', 'Window is open exactly at the start time');
  assert(examStatus(exam, at('2026-10-04T12:29:00Z')).status === 'live', 'Window is open at 17:59 IST');

  s = examStatus(exam, at('2026-10-04T12:30:00Z'));
  assert(s.status === 'closed-today', 'Window closes at the end time');
  assert(s.opensAt.toISOString() === '2026-10-05T04:30:00.000Z', 'Closed-today points at tomorrow 10:00 IST');

  s = examStatus(exam, at('2026-10-03T12:00:00Z'));
  assert(s.status === 'upcoming' && s.opensAt.toISOString() === '2026-10-04T04:30:00.000Z', 'Before the start date is upcoming with the first window');

  assert(examStatus(exam, at('2026-10-06T08:00:00Z')).status === 'live', 'Last day window is open');
  assert(examStatus(exam, at('2026-10-06T12:30:00Z')).status === 'ended', 'After the last window the exam has ended');
  assert(examStatus(exam, at('2026-10-06T19:00:00Z')).status === 'ended', 'The day after the last day is ended');
  assert(examStatus({ ...exam, isLive: false }, at('2026-10-04T05:00:00Z')).status === 'inactive', 'Switched-off exam is inactive');

  // Pre-redesign documents: `date` + `passage`, empty times meant all day.
  const legacy = {
    _id: ID, name: 'Old exam', isLive: true, timeLimit: 10, passage: 'Legacy passage.',
    date: new Date('2026-10-10T00:00:00Z'), startTime: '', endTime: '', createdAt: new Date('2026-10-01T00:00:00Z')
  };
  const legacyView = publicExamDetail(legacy, at('2026-10-04T22:00:00Z'));
  assert(legacyView.status === 'live' && legacyView.allDay === true, 'Legacy exam without times is open all day');
  assert(legacyView.passage === 'Legacy passage.', 'Legacy single passage is used');
  assert(legacyView.endDate === '2026-10-10' && legacyView.language === 'English', 'Legacy date maps to endDate with English default');
  assert(examStatus({ ...legacy, startTime: '07:00', endTime: '07:00' }, at('2026-10-04T22:00:00Z')).status === 'live', 'Equal legacy times mean all day');
  assert(examStatus({ ...legacy, date: new Date('2026-09-01T00:00:00Z') }, at('2026-10-04T05:00:00Z')).status === 'ended', 'Legacy exam with a past date is ended');
  assert(examStatus({ _id: ID, name: 'x', isLive: true, timeLimit: 5 }, at('2026-10-04T05:00:00Z')).status === 'ended', 'Exam with no dates at all never opens');
}

function runPassageExposureTests(assert) {
  const exam = baseExam();
  const live = publicExamDetail(exam, at('2026-10-04T05:00:00Z'));
  assert(typeof live.passage === 'string' && live.passage.length > 0, 'Passage is returned while the window is open');
  const before = publicExamDetail(exam, at('2026-10-04T03:00:00Z'));
  assert(!('passage' in before) && before.opensAt, 'No passage before the window, but the next opening is given');
  const after = publicExamDetail(exam, at('2026-10-04T13:00:00Z'));
  assert(!('passage' in after), 'No passage after the window closes');
  assert(!('passage' in publicExamDetail({ ...exam, isLive: false }, at('2026-10-04T05:00:00Z'))), 'No passage for an inactive exam');

  const list = publicExamList([exam, { ...exam, _id: 'b', name: 'Ended', endDate: '2026-10-01', startDate: '2026-09-01' }], at('2026-10-04T05:00:00Z'));
  assert(list.length === 1 && list[0].name === 'SSC CGL', 'Public list drops ended exams');
  assert(list.every(item => !('passage' in item) && !('passages' in item)), 'Public list never carries passages');

  assert(live.backspaceAllowed === true, 'Exam without the field reports Backspace allowed (legacy behaviour)');
  const locked = publicExamDetail({ ...exam, backspaceAllowed: false }, at('2026-10-04T05:00:00Z'));
  assert(locked.backspaceAllowed === false && typeof locked.passage === 'string', 'Public detail carries backspaceAllowed=false with the passage');
  assert(publicExamDetail({ ...exam, backspaceAllowed: false }, at('2026-10-04T03:00:00Z')).backspaceAllowed === false, 'Backspace rule is shown before the window opens');
  assert(publicExamList([{ ...exam, backspaceAllowed: false }], at('2026-10-04T05:00:00Z'))[0].backspaceAllowed === false, 'Public list carries the Backspace rule');

  const p1 = passageForDate(exam, '2026-10-04');
  assert(p1 === passageForDate(exam, '2026-10-04'), 'Same IST day gives the same passage');
  const days = ['2026-10-04', '2026-10-05', '2026-10-06'].map(d => passageForDate(exam, d));
  assert(new Set(days).size === 3, 'Three passages rotate across three consecutive days');
  assert(passageForDate({ passages: [] , passage: 'only' }, '2026-10-05') === 'only', 'Empty passages list falls back to the legacy passage');

  const ordered = publicExamList([
    { ...exam, _id: 'u', name: 'Upcoming', startDate: '2026-10-10', endDate: '2026-10-12' },
    { ...exam, _id: 'l', name: 'Later', startTime: '20:00', endTime: '21:00' },
    { ...exam, _id: 'n', name: 'Now' }
  ], at('2026-10-04T05:00:00Z')).map(e => e.status);
  assert(ordered.join(',') === 'live,later-today,upcoming', 'Public list is ordered live, later today, upcoming');

  const byPriority = publicExamList([
    { ...exam, _id: 'z', name: 'A unnumbered' },
    { ...exam, _id: 'p2', name: 'B second', priority: 2 },
    { ...exam, _id: 'p1', name: 'C first', priority: 1 }
  ], at('2026-10-04T05:00:00Z')).map(e => e.name);
  assert(byPriority.join(',') === 'C first,B second,A unnumbered', 'Within a status, page order (priority) comes before the name');
  assert(validateExamInput({ ...exam, priority: 3 }).value.priority === 3, 'Priority is accepted from admin input');
  assert(!('priority' in validateExamInput({ ...exam, priority: 0 }).value), 'Out-of-range priority is ignored');
}

function runValidationTests(assert) {
  const good = {
    name: '  SSC   CGL ', language: 'Hindi', timeLimit: 15, startTime: '10:00', endTime: '18:00',
    startDate: '2026-10-04', endDate: '2026-10-20', passages: [' a passage ', ''], practicePath: '/ssc-cgl-test'
  };
  const ok = validateExamInput(good);
  assert(ok.errors.length === 0, 'Valid admin input passes');
  assert(ok.value.name === 'SSC CGL' && ok.value.passages.length === 1 && ok.value.passage === 'a passage', 'Input is trimmed and empty passages dropped');
  assert(!('isLive' in ok.value), 'Omitting isLive does not change the active switch');
  assert(validateExamInput({ ...good, isLive: true }).value.isLive === true, 'Explicit isLive is kept');
  assert(validateExamInput({ ...good, name: '' }).errors.length > 0, 'Name is required');
  assert(validateExamInput({ ...good, endTime: '09:00' }).errors.length > 0, 'Window must end after it starts');
  assert(validateExamInput({ ...good, startTime: '25:00' }).errors.length > 0, 'Invalid HH:mm is rejected');
  assert(validateExamInput({ ...good, endDate: '2026-10-01' }).errors.length > 0, 'Last day before start date is rejected');
  assert(validateExamInput({ ...good, endDate: '2026-02-30' }).errors.length > 0, 'Impossible calendar date is rejected');
  assert(validateExamInput({ ...good, timeLimit: 0 }).errors.length > 0, 'Zero duration is rejected');
  assert(validateExamInput({ ...good, timeLimit: 61 }).errors.length > 0, 'Duration above 60 minutes is rejected');
  assert(validateExamInput({ ...good, passages: [] }).errors.length > 0, 'At least one passage is required');
  assert(validateExamInput({ ...good, practicePath: 'https://evil.example' }).errors.length > 0, 'Practice path must be a site path');
  assert(validateExamInput({ ...good, language: 'French' }).value.language === 'English', 'Unknown language falls back to English');
  assert(!('backspaceAllowed' in ok.value), 'Omitting backspaceAllowed keeps the stored rule (schema default on create)');
  assert(validateExamInput({ ...good, backspaceAllowed: false }).value.backspaceAllowed === false, 'Explicit backspaceAllowed=false is kept');
  assert(validateExamInput({ ...good, backspaceAllowed: true }).value.backspaceAllowed === true, 'Explicit backspaceAllowed=true is kept');
  assert(validateExamInput({ ...good, backspaceAllowed: 'no' }).errors.length > 0, 'Non-boolean backspaceAllowed is rejected');

  assert(isValidObjectId(ID) && !isValidObjectId('abc') && !isValidObjectId(`${ID}x`) && !isValidObjectId({}), 'ObjectId check accepts only 24 hex chars');

  // Public request form.
  assert(validateLiveExamRequest({ examName: 'SSC CHSL', website: 'http://spam' }).spam === true, 'Filled honeypot is treated as spam');
  assert(validateLiveExamRequest({}).errors.length > 0, 'Request needs an exam name');
  assert(validateLiveExamRequest({ examName: 'x'.repeat(121) }).errors.length > 0, 'Overlong exam name is rejected');
  assert(validateLiveExamRequest({ examName: 'RRB', notificationUrl: 'javascript:alert(1)' }).errors.length > 0, 'Non-http notification link is rejected');
  assert(validateLiveExamRequest({ examName: 'RRB', email: 'not-an-email' }).errors.length > 0, 'Invalid email is rejected');
  assert(validateLiveExamRequest({ examName: 'RRB', expectedDate: '2026-13-01' }).errors.length > 0, 'Invalid expected date is rejected');
  const req = validateLiveExamRequest({ examName: '  RRB  NTPC ', expectedDate: '2026-11-02', notificationUrl: 'https://rrb.example/notice.pdf', email: ' Student@Example.com ' });
  assert(req.errors.length === 0 && req.value.examName === 'RRB NTPC' && req.value.email === 'student@example.com', 'Valid request is normalised');
}

// In-memory stand-in for the LiveExam model with just the calls the
// announcer makes. findOneAndUpdate is atomic, like MongoDB's.
const makeModel = (docs) => {
  const matches = (doc, filter) => Object.entries(filter).every(([key, cond]) => {
    const value = doc[key];
    if (cond && typeof cond === 'object' && '$ne' in cond) return value !== cond.$ne;
    return String(value) === String(cond);
  });
  const calls = { claims: 0, releases: 0 };
  return {
    docs,
    calls,
    find(filter) {
      const rows = docs.filter(doc => matches(doc, filter)).map(doc => ({ ...doc }));
      return { select: () => ({ lean: async () => rows }) };
    },
    findOneAndUpdate(filter, update) {
      return {
        lean: async () => {
          const doc = docs.find(d => matches(d, filter));
          if (!doc) return null;
          const before = { ...doc };
          Object.assign(doc, update.$set);
          calls.claims++;
          return before;
        }
      };
    },
    async updateOne(filter, update) {
      const doc = docs.find(d => matches(d, filter));
      if (doc) { Object.assign(doc, update.$set); calls.releases++; }
      return { matchedCount: doc ? 1 : 0 };
    }
  };
};

const okFetch = (sent) => async (url, options) => {
  sent.push({ url, body: JSON.parse(options.body) });
  return { ok: true, status: 200, json: async () => ({ ok: true }) };
};
const failingFetch = (status) => async () => ({ ok: false, status, json: async () => ({ ok: false, description: 'nope' }) });
const quiet = { error: () => {} };
const ENV = { TELEGRAM_BOT_TOKEN: '123:abc', TELEGRAM_CHANNEL_IDS: '@TypingHubOfficial' };
const LIVE_NOW = at('2026-10-04T05:00:00Z');

async function runAnnounceTests(assert) {
  assert(getTelegramConfig({}) === null, 'Telegram is not configured without env vars');
  assert(getTelegramConfig({ TELEGRAM_BOT_TOKEN: 'x', TELEGRAM_CHANNEL_IDS: ' @a, ,-100123 ' }).chatIds.length === 2, 'Channel ids are split on commas');

  let sent = [];
  const unconfigured = await announceDueExams({ Model: makeModel([baseExam()]), now: LIVE_NOW, fetchImpl: okFetch(sent), env: {}, logger: quiet });
  assert(unconfigured.skipped === 'not-configured' && sent.length === 0, 'Missing env is a silent no-op');

  // Two PM2 instances tick at the same moment against the same collection.
  sent = [];
  const model = makeModel([baseExam(), { ...baseExam(), _id: 'later', startTime: '20:00', endTime: '21:00' }, { ...baseExam(), _id: 'muted', announceOnTelegram: false }]);
  await Promise.all([
    announceDueExams({ Model: model, now: LIVE_NOW, fetchImpl: okFetch(sent), env: ENV, logger: quiet }),
    announceDueExams({ Model: model, now: LIVE_NOW, fetchImpl: okFetch(sent), env: ENV, logger: quiet })
  ]);
  assert(sent.length === 1, 'Only one instance posts for an open window');
  assert(sent[0].body.chat_id === '@TypingHubOfficial' && sent[0].url.endsWith('/bot123:abc/sendMessage'), 'Message goes to the configured chat via sendMessage');
  assert(sent[0].body.text.includes(`https://typinghub.in/live-exam/${ID}`) && sent[0].body.text.includes('IST'), 'Message has the link and the IST window');
  assert(!sent[0].body.text.includes('Passage one'), 'Message never includes passage text');

  await announceDueExams({ Model: model, now: at('2026-10-04T09:00:00Z'), fetchImpl: okFetch(sent), env: ENV, logger: quiet });
  assert(sent.length === 1, 'No second post later the same day');
  await announceDueExams({ Model: model, now: at('2026-10-05T05:00:00Z'), fetchImpl: okFetch(sent), env: ENV, logger: quiet });
  assert(sent.length === 2, 'A new post on the next day in range');

  const retryModel = makeModel([baseExam()]);
  await announceDueExams({ Model: retryModel, now: LIVE_NOW, fetchImpl: failingFetch(502), env: ENV, logger: quiet });
  assert(retryModel.docs[0].lastAnnouncedOn === '' && retryModel.calls.releases === 1, 'Temporary Telegram failure releases the day for a retry');

  const badTokenModel = makeModel([baseExam()]);
  await announceDueExams({ Model: badTokenModel, now: LIVE_NOW, fetchImpl: failingFetch(401), env: ENV, logger: quiet });
  assert(badTokenModel.docs[0].lastAnnouncedOn === '2026-10-04', 'Permanent failure keeps the claim so it does not retry every minute');

  sent = [];
  const manualModel = makeModel([baseExam()]);
  const manual = await announceExamNow({ Model: manualModel, exam: baseExam(), now: LIVE_NOW, fetchImpl: okFetch(sent), env: ENV, logger: quiet });
  assert(manual.ok && sent.length === 1 && manualModel.docs[0].lastAnnouncedOn === '2026-10-04', 'Announce now posts and marks today so the automatic post does not repeat');
  const early = await announceExamNow({ Model: manualModel, exam: baseExam(), now: at('2026-10-04T03:00:00Z'), fetchImpl: okFetch(sent), env: ENV, logger: quiet });
  assert(early.ok && sent[1].body.text.includes('opens today'), 'Announce now before the window says it opens today');
  const ended = await announceExamNow({ Model: manualModel, exam: baseExam(), now: at('2026-10-08T05:00:00Z'), fetchImpl: okFetch(sent), env: ENV, logger: quiet });
  assert(!ended.ok && ended.reason === 'not-schedulable', 'Ended exams cannot be announced');
  assert(buildAnnouncement({ ...baseExam(), isLive: false }, LIVE_NOW) === null, 'Inactive exams produce no message');
}

async function runLiveExamRouteTests(assert) {
  const LiveExam = require('../models/LiveExam');
  const { isKnownRoute, agentReadinessMiddleware } = require('../middleware/agentHandler');
  const original = LiveExam.exists;
  let lookups = 0;
  try {
    LiveExam.exists = async (query) => { lookups++; return query._id === ID && query.isLive === true ? { _id: ID } : null; };
    assert(await isKnownRoute('/live-exam/not-an-id') === false && lookups === 0, 'Malformed live exam id is unknown without a DB lookup');
    assert(await isKnownRoute(`/live-exam/${ID}`) === true, 'Existing active live exam is a known route');
    assert(await isKnownRoute('/live-exam/64b7f0c2a1b2c3d4e5f60719') === false, 'Missing live exam id is unknown');
    assert(await isKnownRoute('/live-typing-test') === true, '/live-typing-test stays a known route');

    const run = async (pathname) => {
      const res = { headers: {}, statusCode: 200 };
      res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
      res.status = (code) => { res.statusCode = code; return res; };
      res.send = (body) => { res.body = body; return res; };
      res.json = (body) => { res.body = body; return res; };
      await agentReadinessMiddleware({ path: pathname, originalUrl: pathname, query: {}, headers: { accept: 'text/markdown' } }, res, () => {});
      return res;
    };
    assert((await run('/live-exam/bad')).statusCode === 404, 'Bad live exam id returns HTTP 404');
    LiveExam.exists = async () => { throw new Error('db down'); };
    assert((await run(`/live-exam/${ID}`)).statusCode === 503, 'Lookup failure returns 503, not 404');
  } finally {
    LiveExam.exists = original;
  }
}

async function runLiveExamTests(assert) {
  runScheduleTests(assert);
  runPassageExposureTests(assert);
  runValidationTests(assert);
  await runAnnounceTests(assert);
  await runLiveExamRouteTests(assert);
}

module.exports = { runLiveExamTests };

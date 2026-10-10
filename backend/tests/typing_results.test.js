// Offline tests for saved practice results: validation, idempotent saves,
// running stats, per-user trimming and the per-account rate limit. The models
// are in-memory fakes; nothing touches a database.

require('./testConfigPlaceholders');

const {
  sanitizeTypingResult,
  nextTypingStats,
  createTypingResultHandlers
} = require('../utils/typingResults');

const fakeRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};

/** Just enough of a Mongoose model for the handlers. */
const makeFakeModels = () => {
  const rows = [];
  let seq = 0;
  const query = (list) => {
    let out = list.slice();
    const chain = {
      sort: (spec) => {
        const dir = spec.createdAt || -1;
        out.sort((a, b) => dir * (a.createdAt - b.createdAt) || dir * (a.seq - b.seq));
        return chain;
      },
      skip: (n) => { out = out.slice(n); return chain; },
      limit: (n) => { out = out.slice(0, n); return chain; },
      select: () => chain,
      lean: async () => out.map((row) => ({ ...row }))
    };
    return chain;
  };
  const TypingResult = {
    rows,
    findOne: (filter) => {
      const found = rows.filter((r) => String(r.user) === String(filter.user) && r.attemptId === filter.attemptId);
      const chain = { select: () => chain, lean: async () => (found[0] ? { _id: found[0]._id } : null) };
      return chain;
    },
    find: (filter) => query(rows.filter((r) => String(r.user) === String(filter.user))),
    create: async (doc) => {
      if (rows.some((r) => String(r.user) === String(doc.user) && r.attemptId === doc.attemptId)) {
        const err = new Error('dup'); err.code = 11000; throw err;
      }
      seq += 1;
      const row = { _id: `r${seq}`, seq, createdAt: new Date(Date.now() + seq), ...doc };
      rows.push(row);
      return row;
    },
    deleteMany: async (filter) => {
      const ids = new Set(filter._id.$in);
      for (let i = rows.length - 1; i >= 0; i -= 1) if (ids.has(rows[i]._id)) rows.splice(i, 1);
    }
  };
  const updates = [];
  const User = { updateOne: async (filter, update) => { updates.push({ filter, update }); } };
  return { TypingResult, User, updates };
};

const validBody = (overrides = {}) => ({
  attemptId: 'a1b2c3d4-0000-4000-8000-000000000001',
  testName: 'SSC CHSL Typing Test',
  pagePath: '/ssc-chsl-typing-test',
  language: 'english',
  layout: 'english',
  durationSeconds: 600,
  netWpm: 38.4,
  grossWpm: 41.2,
  accuracy: 96.3,
  wordAccuracy: 94,
  mistakes: 7,
  qualified: true,
  ...overrides
});

async function runTypingResultTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Saved Typing Result Tests ---');

  // Validation
  const ok = sanitizeTypingResult(validBody());
  assert(ok.value && ok.value.netWpm === 38.4 && ok.value.qualified === true, 'A valid result passes validation unchanged');
  assert(sanitizeTypingResult(validBody({ attemptId: 'x' })).error, 'A short attempt id is refused');
  assert(sanitizeTypingResult(validBody({ attemptId: { $gt: '' } })).error, 'An object attempt id is refused');
  assert(sanitizeTypingResult(validBody({ pagePath: 'https://evil.example/' })).error, 'A page path must be a site path');
  assert(sanitizeTypingResult(validBody({ pagePath: '/test?email=a@b.com' })).error, 'A page path cannot carry a query string');
  assert(sanitizeTypingResult(validBody({ language: 'french' })).error, 'An unknown language is refused');
  assert(sanitizeTypingResult(validBody({ netWpm: 'fast' })).error, 'Non-numeric speed is refused');
  assert(sanitizeTypingResult(validBody({ durationSeconds: 0 })).error, 'A zero-length attempt is refused');
  assert(sanitizeTypingResult(validBody({ testName: '   ' })).error, 'An empty test name is refused');
  assert(sanitizeTypingResult([]).error && sanitizeTypingResult(null).error, 'Non-object bodies are refused');
  const clamped = sanitizeTypingResult(validBody({ netWpm: 900, grossWpm: 50, accuracy: 140, mistakes: -3, layout: 'qwerty' })).value;
  assert(clamped.netWpm === 50 && clamped.accuracy === 100 && clamped.mistakes === 0, 'Figures are clamped and net never exceeds gross');
  assert(clamped.layout === null, 'An unknown layout is dropped');
  const tidy = sanitizeTypingResult(validBody({ testName: '<b>Delhi\nHC</b>' })).value;
  assert(tidy.testName === 'bDelhi HC/b', 'Markup and control characters are stripped from the test name');
  assert(!('typedText' in sanitizeTypingResult(validBody({ typedText: 'secret', email: 'a@b.com' })).value)
    && !('email' in sanitizeTypingResult(validBody({ email: 'a@b.com' })).value), 'Only summary fields are kept');
  assert(sanitizeTypingResult(validBody({ qualified: 'true' })).value.qualified === false, 'Qualified must be a real boolean');

  // Running stats
  const stats = nextTypingStats({ testsCompleted: 1, averageSpeed: 30, averageAccuracy: 90, bestSpeed: 30 }, { netWpm: 40, accuracy: 100 });
  assert(stats.testsCompleted === 2 && stats.averageSpeed === 35 && stats.averageAccuracy === 95 && stats.bestSpeed === 40,
    'Running averages and best speed update correctly');
  assert(nextTypingStats(undefined, { netWpm: 20, accuracy: 80 }).testsCompleted === 1, 'Stats start from zero for a new account');

  // Handlers
  const models = makeFakeModels();
  const handlers = createTypingResultHandlers({ ...models, maxPerUser: 3 });
  const user = { _id: 'u1', typingStats: { testsCompleted: 0 } };

  const bad = fakeRes();
  await handlers.saveResult({ user, body: validBody({ pagePath: 'nope' }) }, bad);
  assert(bad.statusCode === 400 && models.TypingResult.rows.length === 0, 'An invalid result is rejected with 400 and not stored');

  const first = fakeRes();
  await handlers.saveResult({ user, body: validBody() }, first);
  assert(first.statusCode === 201 && first.body.success === true, 'A valid result is saved with 201');
  assert(models.TypingResult.rows.length === 1 && models.TypingResult.rows[0].user === 'u1', 'The row belongs to the signed-in user');
  assert(models.updates.length === 1 && models.updates[0].update.$set['typingStats.testsCompleted'] === 1, 'Dashboard stats are updated');

  const again = fakeRes();
  await handlers.saveResult({ user, body: validBody() }, again);
  assert(again.statusCode === 200 && again.body.duplicate === true && models.TypingResult.rows.length === 1,
    'Saving the same attempt twice stores one row');

  for (let i = 2; i <= 5; i += 1) {
    await handlers.saveResult({ user, body: validBody({ attemptId: `a1b2c3d4-0000-4000-8000-00000000000${i}`, netWpm: 30 + i }) }, fakeRes());
  }
  assert(models.TypingResult.rows.length === 3, 'Each user keeps only the newest results');

  await handlers.saveResult({ user: { _id: 'u2' }, body: validBody() }, fakeRes());
  const list = fakeRes();
  await handlers.listResults({ user }, list);
  const results = list.body.results;
  assert(list.body.success && results.length === 3 && results.every((r) => r.testName), 'The dashboard list returns the user\'s rows');
  assert(results[0].netWpm === 35, 'The list is newest first');
  assert(results.every((r) => !('user' in r) && !('attemptId' in r)), 'The list does not expose internal ids');
  const other = fakeRes();
  await handlers.listResults({ user: { _id: 'u2' } }, other);
  assert(other.body.results.length === 1, 'Another user sees only their own results');

  // Route wiring: auth comes first and the limiter is keyed per account.
  const router = require('../routes/userRoutes');
  const layer = router.stack.find((l) => l.route && l.route.path === '/typing-results' && l.route.methods.post);
  assert(layer && layer.route.stack.length === 3, 'POST /typing-results runs auth, a rate limiter and the handler');
  const getLayer = router.stack.find((l) => l.route && l.route.path === '/typing-results' && l.route.methods.get);
  assert(getLayer && getLayer.route.stack.length === 2, 'GET /typing-results requires auth');

  const limiter = layer.route.stack[1].handle;
  const callLimiter = (userId) => new Promise((resolve) => {
    const res = fakeRes();
    res.setHeader = () => {};
    res.getHeader = () => undefined;
    res.send = (body) => { res.body = body; resolve(res); return res; };
    res.json = (body) => { res.body = body; resolve(res); return res; };
    const req = { user: { _id: userId }, ip: '203.0.113.9', method: 'POST', headers: {}, get: () => undefined, app: { get: () => false } };
    limiter(req, res, () => resolve({ passed: true }));
  });
  let blocked = null;
  for (let i = 0; i < 61; i += 1) {
    const r = await callLimiter('limited-user');
    if (!r.passed) { blocked = r; break; }
  }
  assert(blocked && blocked.statusCode === 429, 'The 61st save in an hour from one account is throttled');
  const otherUser = await callLimiter('fresh-user');
  assert(otherUser.passed === true, 'The limit is per account, not shared');
}

module.exports = { runTypingResultTests };

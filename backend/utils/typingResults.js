/**
 * Saved practice results (POST/GET /api/users/typing-results).
 *
 * The report sheet saves a signed-in candidate's result so it shows on their
 * dashboard. Only summary figures are accepted and stored: no typed text,
 * passage or personal data. The figures are the browser's own report, so they
 * are a practice history and are never used for certificates or prizes.
 */

const MAX_TYPING_RESULTS_PER_USER = 200;
const RECENT_LIMIT = 20;
const LAYOUTS = new Set(['english', 'remington', 'krutidev', 'inscript', 'system']);
const LANGUAGES = new Set(['english', 'hindi']);

const round1 = (n) => Math.round(n * 10) / 10;

/** A finite number clamped to [min, max], or null when missing/invalid. */
const bounded = (value, min, max, { integer = false } = {}) => {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  const clamped = Math.min(max, Math.max(min, n));
  return integer ? Math.round(clamped) : round1(clamped);
};

/** Validates a client result. Returns { value } or { error }. */
const sanitizeTypingResult = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'Invalid result.' };

  const attemptId = typeof body.attemptId === 'string' ? body.attemptId.trim() : '';
  if (!/^[A-Za-z0-9-]{8,64}$/.test(attemptId)) return { error: 'Invalid attempt id.' };

  const testName = typeof body.testName === 'string'
    // eslint-disable-next-line no-control-regex
    ? body.testName.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120)
    : '';
  if (!testName) return { error: 'Invalid test name.' };

  const pagePath = typeof body.pagePath === 'string' ? body.pagePath.trim() : '';
  if (!/^\/[A-Za-z0-9\-_/]{0,199}$/.test(pagePath)) return { error: 'Invalid page.' };

  const language = body.language === undefined ? 'english' : body.language;
  if (!LANGUAGES.has(language)) return { error: 'Invalid language.' };
  const layout = typeof body.layout === 'string' && LAYOUTS.has(body.layout) ? body.layout : null;

  const durationSeconds = bounded(body.durationSeconds, 0, 7200, { integer: true });
  const grossWpm = bounded(body.grossWpm, 0, 300);
  const netWpm = bounded(body.netWpm, 0, 300);
  const accuracy = bounded(body.accuracy, 0, 100);
  if (durationSeconds === null || durationSeconds < 1 || grossWpm === null || netWpm === null || accuracy === null) {
    return { error: 'Invalid result figures.' };
  }
  const wordAccuracy = bounded(body.wordAccuracy, 0, 100) ?? 0;
  const mistakes = bounded(body.mistakes, 0, 10000, { integer: true }) ?? 0;

  return {
    value: {
      attemptId,
      testName,
      pagePath,
      language,
      layout,
      durationSeconds,
      grossWpm,
      // Net speed can never exceed gross speed.
      netWpm: Math.min(netWpm, grossWpm),
      accuracy,
      wordAccuracy,
      mistakes,
      qualified: body.qualified === true
    }
  };
};

/** Running averages for User.typingStats after one more result. */
const nextTypingStats = (stats, result) => {
  const current = stats || {};
  const n = Math.max(0, Number(current.testsCompleted) || 0);
  const avgSpeed = Number(current.averageSpeed) || 0;
  const avgAccuracy = Number(current.averageAccuracy) || 0;
  return {
    testsCompleted: n + 1,
    bestSpeed: Math.max(Number(current.bestSpeed) || 0, result.netWpm),
    averageSpeed: round1((avgSpeed * n + result.netWpm) / (n + 1)),
    averageAccuracy: round1((avgAccuracy * n + result.accuracy) / (n + 1))
  };
};

const toPublic = (row) => ({
  id: String(row._id),
  testName: row.testName,
  pagePath: row.pagePath,
  language: row.language,
  layout: row.layout || undefined,
  durationSeconds: row.durationSeconds,
  netWpm: row.netWpm,
  grossWpm: row.grossWpm,
  accuracy: row.accuracy,
  wordAccuracy: row.wordAccuracy,
  mistakes: row.mistakes,
  qualified: !!row.qualified,
  createdAt: row.createdAt
});

/** Route handlers; the models are injected so tests run without a database. */
const createTypingResultHandlers = ({ TypingResult, User, maxPerUser = MAX_TYPING_RESULTS_PER_USER }) => {
  const saveResult = async (req, res) => {
    const parsed = sanitizeTypingResult(req.body);
    if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });
    const userId = req.user._id;
    const result = parsed.value;
    try {
      const existing = await TypingResult.findOne({ user: userId, attemptId: result.attemptId }).select('_id').lean();
      if (existing) return res.json({ success: true, duplicate: true });
      try {
        await TypingResult.create({ ...result, user: userId });
      } catch (err) {
        if (err && err.code === 11000) return res.json({ success: true, duplicate: true });
        throw err;
      }
    } catch (err) {
      console.error('Typing result save error:', err.message);
      return res.status(500).json({ success: false, message: 'Could not save the result.' });
    }

    // The row is saved; the aggregate and the trim are best effort.
    try {
      const stats = nextTypingStats(req.user.typingStats, result);
      await User.updateOne({ _id: userId }, {
        $set: {
          'typingStats.testsCompleted': stats.testsCompleted,
          'typingStats.bestSpeed': stats.bestSpeed,
          'typingStats.averageSpeed': stats.averageSpeed,
          'typingStats.averageAccuracy': stats.averageAccuracy
        }
      });
      const stale = await TypingResult.find({ user: userId })
        .sort({ createdAt: -1 }).skip(maxPerUser).select('_id').lean();
      if (stale.length) await TypingResult.deleteMany({ _id: { $in: stale.map((row) => row._id) } });
    } catch (err) {
      console.error('Typing result bookkeeping error:', err.message);
    }
    return res.status(201).json({ success: true });
  };

  const listResults = async (req, res) => {
    try {
      const rows = await TypingResult.find({ user: req.user._id })
        .sort({ createdAt: -1 }).limit(RECENT_LIMIT).select('-user -__v -attemptId').lean();
      return res.json({ success: true, results: rows.map(toPublic) });
    } catch (err) {
      console.error('Typing result list error:', err.message);
      return res.status(500).json({ success: false, message: 'Could not load results.' });
    }
  };

  return { saveResult, listResults };
};

module.exports = {
  MAX_TYPING_RESULTS_PER_USER,
  RECENT_LIMIT,
  sanitizeTypingResult,
  nextTypingStats,
  createTypingResultHandlers
};

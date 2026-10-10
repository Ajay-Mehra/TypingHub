/**
 * Server copy of a learner's Complete Typing Course progress.
 *
 * The browser keeps its own copy in localStorage (completeTypingCourseProgress
 * and level_practice_history_complete_course_N) and works without an account
 * exactly as before. A signed-in browser uploads its copy; the server merges
 * it into what it holds and returns the result, so progress made on another
 * device or before a cleared browser is never lost:
 *  - completed levels are the union of both sides (progress never goes back),
 *  - best speed, best accuracy and the other counters keep the higher value,
 *  - attempt histories are merged by timestamp, newest MAX_HISTORY kept.
 *
 * level30Result (the result the certificate prints) is set only from a
 * server-scored Level 30 pass (utils/courseLevelAttempts.js), never from an
 * upload.
 */
const CourseProgress = require('../models/CourseProgress');

const PROGRESS_COURSES = { 'complete-typing-course': { levels: 30 } };
const MAX_HISTORY = 50;
const MAX_WPM = 250;

const fail = (status, message) => ({ status, body: { success: false, message } });

const clamp = (value, min, max, fallback = min) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

const emptyProgress = () => ({
  completedLevels: [],
  currentLevel: 1,
  currentWPM: 0,
  bestAccuracy: 0,
  totalPracticeTime: 0,
  dailyStreak: 0,
  level30Result: null,
  history: {}
});

function sanitizeRecord(record, now) {
  if (!record || typeof record !== 'object') return null;
  const timestamp = Number(record.timestamp);
  // A record from the future (a wrong device clock aside) is not real.
  if (!Number.isFinite(timestamp) || timestamp <= 0 || timestamp > now + 24 * 60 * 60 * 1000) return null;
  const consistency = record.consistency === undefined || record.consistency === null
    ? null
    : Math.round(clamp(record.consistency, 0, 100));
  return {
    timestamp: Math.floor(timestamp),
    wpm: Math.round(clamp(record.wpm, 0, MAX_WPM)),
    accuracy: Math.round(clamp(record.accuracy, 0, 100)),
    consistency,
    errors: Math.round(clamp(record.errors, 0, 100000)),
    time: Math.round(clamp(record.time, 0, 24 * 60 * 60))
  };
}

/** Union of two record lists by timestamp, oldest first, newest MAX_HISTORY kept. */
function mergeRecords(a = [], b = []) {
  const byTime = new Map();
  for (const row of [...a, ...b]) if (row && !byTime.has(row.timestamp)) byTime.set(row.timestamp, row);
  return [...byTime.values()].sort((x, y) => x.timestamp - y.timestamp).slice(-MAX_HISTORY);
}

/**
 * Pure: the bounded, numeric progress an upload may contain. Unknown fields,
 * out-of-range levels and level30Result are dropped.
 */
function sanitizeProgress(input, { levels = 30, now = Date.now() } = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const progress = emptyProgress();
  const completed = Array.isArray(src.completedLevels) ? src.completedLevels.slice(0, 500) : [];
  progress.completedLevels = [...new Set(completed
    .map((n) => Number(n))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= levels))].sort((x, y) => x - y);
  progress.currentLevel = Math.round(clamp(src.currentLevel, 1, levels, 1));
  progress.currentWPM = Math.round(clamp(src.currentWPM, 0, MAX_WPM));
  progress.bestAccuracy = Math.round(clamp(src.bestAccuracy, 0, 100));
  progress.totalPracticeTime = Math.round(clamp(src.totalPracticeTime, 0, 1e7));
  progress.dailyStreak = Math.round(clamp(src.dailyStreak, 0, 10000));

  const history = src.history && typeof src.history === 'object' && !Array.isArray(src.history) ? src.history : {};
  for (const [key, list] of Object.entries(history)) {
    const level = Number(key);
    if (!Number.isInteger(level) || level < 1 || level > levels || !Array.isArray(list)) continue;
    const rows = list.slice(-500).map((r) => sanitizeRecord(r, now)).filter(Boolean);
    if (rows.length) progress.history[String(level)] = mergeRecords([], rows);
  }
  return progress;
}

/** Pure: stored progress merged with an upload. Never loses a completed level. */
function mergeProgress(stored, incoming) {
  const a = { ...emptyProgress(), ...(stored || {}) };
  const b = { ...emptyProgress(), ...(incoming || {}) };
  const history = { ...(a.history || {}) };
  for (const [level, rows] of Object.entries(b.history || {})) {
    history[level] = mergeRecords(history[level], rows);
  }
  return {
    completedLevels: [...new Set([...(a.completedLevels || []), ...(b.completedLevels || [])])].sort((x, y) => x - y),
    currentLevel: Math.max(a.currentLevel || 1, b.currentLevel || 1),
    currentWPM: Math.max(a.currentWPM || 0, b.currentWPM || 0),
    bestAccuracy: Math.max(a.bestAccuracy || 0, b.bestAccuracy || 0),
    totalPracticeTime: Math.max(a.totalPracticeTime || 0, b.totalPracticeTime || 0),
    dailyStreak: Math.max(a.dailyStreak || 0, b.dailyStreak || 0),
    // Only the server's own record; an upload never carries one.
    level30Result: a.level30Result || null,
    history
  };
}

const plainHistory = (history) => {
  if (!history) return {};
  if (history instanceof Map) return Object.fromEntries(history);
  return { ...history };
};

/** The shape the browser stores, from a stored document (or nothing). */
function toClient(doc, { levels = 30 } = {}) {
  const p = { ...emptyProgress(), ...(doc || {}) };
  const completedLevels = [...new Set(p.completedLevels || [])].sort((x, y) => x - y);
  const level30 = p.level30Result && Number.isFinite(Number(p.level30Result.wpm))
    ? {
      wpm: p.level30Result.wpm,
      accuracy: p.level30Result.accuracy,
      passedAt: p.level30Result.passedAt ? new Date(p.level30Result.passedAt).getTime() : null,
      attemptId: p.level30Result.attemptId || null,
      verified: true
    }
    : null;
  const history = {};
  for (const [level, rows] of Object.entries(plainHistory(p.history))) {
    history[level] = (rows || []).map(({ timestamp, wpm, accuracy, consistency, errors, time }) => ({
      timestamp, wpm, accuracy, ...(consistency === null || consistency === undefined ? {} : { consistency }), errors, time
    }));
  }
  return {
    completedLevels,
    currentLevel: p.currentLevel || 1,
    overallProgress: Math.round((completedLevels.length / levels) * 1000) / 10,
    totalPracticeTime: p.totalPracticeTime || 0,
    currentWPM: p.currentWPM || 0,
    bestAccuracy: p.bestAccuracy || 0,
    dailyStreak: p.dailyStreak || 0,
    level30Result: level30,
    history
  };
}

const courseConfig = (courseId) => (Object.prototype.hasOwnProperty.call(PROGRESS_COURSES, courseId) ? PROGRESS_COURSES[courseId] : null);

async function getProgress({ userId, courseId }) {
  const course = courseConfig(String(courseId || ''));
  if (!course) return fail(404, 'Progress is not kept for this course.');
  const doc = await CourseProgress.findOne({ user: userId, courseId }).lean();
  return { status: 200, body: { success: true, progress: toClient(doc, course) } };
}

/** Merges an upload into the stored progress and returns the merged result. */
async function saveProgress({ userId, courseId, body, now = Date.now() }) {
  const course = courseConfig(String(courseId || ''));
  if (!course) return fail(404, 'Progress is not kept for this course.');
  const incoming = sanitizeProgress(body && body.progress ? body.progress : body, { levels: course.levels, now });
  const filter = { user: userId, courseId };

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const stored = await CourseProgress.findOne(filter).lean();
    const merged = mergeProgress(stored ? { ...stored, history: plainHistory(stored.history) } : null, incoming);
    // Levels and best results are merged by the database itself, so two
    // tabs saving at once cannot undo each other's completed levels.
    const update = {
      $addToSet: { completedLevels: { $each: merged.completedLevels } },
      $max: {
        currentLevel: merged.currentLevel,
        currentWPM: merged.currentWPM,
        bestAccuracy: merged.bestAccuracy,
        totalPracticeTime: merged.totalPracticeTime,
        dailyStreak: merged.dailyStreak
      },
      $set: { history: merged.history }
    };
    try {
      const saved = await CourseProgress.findOneAndUpdate(filter, update, { upsert: true, new: true, setDefaultsOnInsert: true }).lean();
      return { status: 200, body: { success: true, progress: toClient(saved, course) } };
    } catch (err) {
      // Two first saves raced on the unique (user, course) index; the retry
      // finds the row the other one created.
      if (err && err.code === 11000 && attempt === 0) continue;
      throw err;
    }
  }
  return fail(409, 'Progress could not be saved. Please try again.');
}

/** Marks Level 30 complete from a server-scored pass, keeping the best result. */
async function recordLevel30Pass({ userId, courseId, wpm, accuracy, attemptId, passedAt = new Date() }) {
  const filter = { user: userId, courseId };
  const base = {
    $addToSet: { completedLevels: 30 },
    $max: { currentLevel: 30, currentWPM: wpm, bestAccuracy: accuracy }
  };
  try {
    await CourseProgress.findOneAndUpdate(filter, base, { upsert: true, new: true, setDefaultsOnInsert: true });
  } catch (err) {
    if (!err || err.code !== 11000) throw err;
    await CourseProgress.findOneAndUpdate(filter, base, { new: true });
  }
  await CourseProgress.updateOne(
    { ...filter, $or: [{ level30Result: null }, { 'level30Result.wpm': { $lt: wpm } }] },
    { $set: { level30Result: { wpm, accuracy, passedAt, attemptId } } }
  );
}

module.exports = {
  PROGRESS_COURSES,
  MAX_HISTORY,
  sanitizeProgress,
  mergeProgress,
  mergeRecords,
  toClient,
  getProgress,
  saveProgress,
  recordLevel30Pass
};

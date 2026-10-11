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
 * Course v2 (react-frontend/src/course/README.md) adds, beside those:
 *  - tracks[english | hindi-remington | hindi-inscript] = { completedLevels,
 *    stars, best, keyStats }: union of levels, best stars and best speed and
 *    accuracy per level, and per key the side with more hits;
 *  - practiceDays (union, newest 400), practiceMsByDay (larger value per day,
 *    newest 120 days, at most 6 h a day);
 *  - dailyGoalMinutes and targetExam: the side changed last (settingsAt) wins.
 * The legacy completedLevels is the English track: the two always mirror each
 * other. Hindi tracks have no server-scored final and no certificate;
 * finishing every level of one is simply recorded.
 *
 * level30Result (the result the certificate prints) is set only from a
 * server-scored Level 30 pass (utils/courseLevelAttempts.js), never from an
 * upload.
 */
const CourseProgress = require('../models/CourseProgress');

const PROGRESS_COURSES = { 'complete-typing-course': { levels: 30 } };
const MAX_HISTORY = 50;
const MAX_WPM = 250;

// Course v2 bounds (react-frontend/src/course/README.md, progressStore.ts, streak.ts).
const TRACK_LEVELS = Object.freeze({ english: 30, 'hindi-remington': 20, 'hindi-inscript': 16 });
const TRACKS = Object.keys(TRACK_LEVELS);
const MAX_KEY_STATS = 80;
const MAX_KEY_MS = 2000; // keyStats.ts MAX_KEY_MS: per-key time is capped at 2 s
const MAX_KEY_HITS = 10000000;
const MAX_PRACTICE_DAYS = 400;
const MAX_PRACTICE_MS_DAYS = 120;
const MAX_DAY_MS = 6 * 60 * 60 * 1000;
const DAILY_GOAL_OPTIONS = Object.freeze([10, 15, 20, 30]);
const MAX_TARGET_EXAM = 40;
const NAMED_KEY_IDS = new Set(['space', 'enter', 'tab', 'backspace', 'shift']);
const DAY_MS = 24 * 60 * 60 * 1000;

const fail = (status, message) => ({ status, body: { success: false, message } });

const clamp = (value, min, max, fallback = min) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

const isPlainObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const plainObject = (v) => {
  if (v instanceof Map) return Object.fromEntries(v);
  return isPlainObject(v) ? v : {};
};

const emptyProgress = () => ({
  completedLevels: [],
  currentLevel: 1,
  currentWPM: 0,
  bestAccuracy: 0,
  totalPracticeTime: 0,
  dailyStreak: 0,
  level30Result: null,
  history: {},
  tracks: {},
  practiceDays: [],
  practiceMsByDay: {},
  dailyGoalMinutes: null,
  targetExam: null,
  settingsAt: 0
});

const emptyTrack = () => ({ completedLevels: [], stars: {}, best: {}, keyStats: {} });

/** Integer level ids 1..levels, unique and sorted. */
const levelList = (list, levels) => [...new Set((Array.isArray(list) ? list.slice(0, 500) : [])
  .map((n) => Number(n))
  .filter((n) => Number.isInteger(n) && n >= 1 && n <= levels))].sort((x, y) => x - y);

const levelKey = (key, levels) => {
  const n = Number(key);
  return Number.isInteger(n) && n >= 1 && n <= levels && String(n) === String(key).trim() ? String(n) : null;
};

/** A key id as fingers.ts makes them: one printable US character, or a named key. */
const validKeyId = (id) => typeof id === 'string' && (/^[\x21-\x7e]$/.test(id) || NAMED_KEY_IDS.has(id));

function sanitizeKeyStat(stat) {
  if (!isPlainObject(stat)) return null;
  const hits = Math.round(clamp(stat.hits !== undefined ? stat.hits : stat.h, 0, MAX_KEY_HITS));
  if (!hits) return null;
  const errors = Math.round(clamp(stat.errors !== undefined ? stat.errors : stat.e, 0, hits));
  const totalMs = Math.round(clamp(stat.totalMs !== undefined ? stat.totalMs : stat.ms, 0, hits * MAX_KEY_MS));
  return { hits, errors, totalMs };
}

/** The MAX_KEY_STATS keys with the most hits. */
const boundKeyStats = (stats) => {
  const entries = Object.entries(stats);
  if (entries.length <= MAX_KEY_STATS) return stats;
  return Object.fromEntries(entries.sort((a, b) => b[1].hits - a[1].hits).slice(0, MAX_KEY_STATS));
};

/** Key stats from the browser's object form { key: { hits, errors, totalMs } } or the stored [{ k, h, e, ms }]. */
function sanitizeKeyStats(input) {
  const out = {};
  const rows = Array.isArray(input)
    ? input.slice(0, 500).map((r) => [r && r.k, r])
    : Object.entries(plainObject(input)).slice(0, 500);
  for (const [id, raw] of rows) {
    if (!validKeyId(id) || Object.prototype.hasOwnProperty.call(out, id)) continue;
    const stat = sanitizeKeyStat(raw);
    if (stat) out[id] = stat;
  }
  return boundKeyStats(out);
}

function sanitizeTrack(input, levels) {
  const src = plainObject(input);
  const track = emptyTrack();
  track.completedLevels = levelList(src.completedLevels, levels);
  for (const [key, value] of Object.entries(plainObject(src.stars)).slice(0, 200)) {
    const id = levelKey(key, levels);
    const stars = Math.round(clamp(value, 0, 3));
    if (id && stars > 0) track.stars[id] = stars;
  }
  for (const [key, value] of Object.entries(plainObject(src.best)).slice(0, 200)) {
    const id = levelKey(key, levels);
    if (!id || !isPlainObject(value)) continue;
    const wpm = Math.round(clamp(value.wpm, 0, MAX_WPM));
    const acc = Math.round(clamp(value.acc, 0, 100));
    if (wpm || acc) track.best[id] = { wpm, acc };
  }
  track.keyStats = sanitizeKeyStats(src.keyStats);
  return track;
}

const trackHasData = (t) => Boolean(t) && (t.completedLevels.length > 0 || Object.keys(t.stars).length > 0
  || Object.keys(t.best).length > 0 || Object.keys(t.keyStats).length > 0);

function sanitizeTracks(input) {
  const src = plainObject(input);
  const tracks = {};
  for (const name of TRACKS) {
    if (!Object.prototype.hasOwnProperty.call(src, name)) continue;
    const track = sanitizeTrack(src[name], TRACK_LEVELS[name]);
    if (trackHasData(track)) tracks[name] = track;
  }
  return tracks;
}

const pad2 = (n) => String(n).padStart(2, '0');
const utcDayKey = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
};

/** A real calendar day 'YYYY-MM-DD' from 2020 to (about) tomorrow anywhere on earth. */
function validDay(key, now) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return false;
  return y >= 2020 && key <= utcDayKey(now + DAY_MS);
}

/** Union of practice days, sorted, newest MAX_PRACTICE_DAYS (streak.ts mergePracticeDays). */
const mergePracticeDays = (a = [], b = []) => [...new Set([...a, ...b])].sort().slice(-MAX_PRACTICE_DAYS);

function sanitizePracticeDays(list, now) {
  const days = Array.isArray(list) ? list.slice(-2000).filter((k) => validDay(k, now)) : [];
  return mergePracticeDays(days, []);
}

const keepNewestDays = (byDay) => {
  const keys = Object.keys(byDay).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_PRACTICE_MS_DAYS))) delete byDay[k];
  return byDay;
};

function sanitizePracticeMs(input, now) {
  const out = {};
  for (const [day, value] of Object.entries(plainObject(input)).slice(-2000)) {
    if (!validDay(day, now)) continue;
    const ms = Math.round(clamp(value, 0, MAX_DAY_MS));
    if (ms > 0) out[day] = ms;
  }
  return keepNewestDays(out);
}

/** Larger value per day (streak.ts mergePracticeMs), newest MAX_PRACTICE_MS_DAYS days. */
function mergePracticeMs(a = {}, b = {}) {
  const out = { ...a };
  for (const [day, ms] of Object.entries(b)) out[day] = Math.max(out[day] || 0, ms || 0);
  return keepNewestDays(out);
}

const sanitizeDailyGoal = (value) => {
  const n = Number(value);
  return DAILY_GOAL_OPTIONS.includes(n) ? n : null;
};

/** An exam slug ('ssc-chsl'): lowercase letters, digits and single dashes, at most 40 characters. */
const sanitizeTargetExam = (value) => {
  if (typeof value !== 'string') return null;
  const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, MAX_TARGET_EXAM).replace(/-+$/g, '');
  return slug || null;
};

/** Per key, the side that has seen the key more often. */
function mergeKeyStats(a = {}, b = {}) {
  const out = { ...a };
  for (const [id, stat] of Object.entries(b)) {
    if (!out[id] || stat.hits > out[id].hits) out[id] = stat;
  }
  return boundKeyStats(out);
}

function mergeTrack(a = emptyTrack(), b = emptyTrack()) {
  const stars = { ...a.stars };
  for (const [id, n] of Object.entries(b.stars)) stars[id] = Math.max(stars[id] || 0, n);
  const best = { ...a.best };
  for (const [id, row] of Object.entries(b.best)) {
    const cur = best[id] || { wpm: 0, acc: 0 };
    best[id] = { wpm: Math.max(cur.wpm, row.wpm), acc: Math.max(cur.acc, row.acc) };
  }
  return {
    completedLevels: [...new Set([...a.completedLevels, ...b.completedLevels])].sort((x, y) => x - y),
    stars,
    best,
    keyStats: mergeKeyStats(a.keyStats, b.keyStats)
  };
}

function mergeTracks(a = {}, b = {}) {
  const out = {};
  for (const name of TRACKS) {
    if (a[name] || b[name]) out[name] = mergeTrack(a[name] || emptyTrack(), b[name] || emptyTrack());
  }
  return out;
}

/** The legacy completedLevels and tracks.english hold the same levels. */
function mirrorEnglish(progress) {
  const english = progress.tracks.english || emptyTrack();
  const levels = [...new Set([...(progress.completedLevels || []), ...english.completedLevels])].sort((x, y) => x - y);
  progress.completedLevels = levels;
  progress.tracks = { ...progress.tracks, english: { ...english, completedLevels: levels } };
  return progress;
}

/** dailyGoalMinutes and targetExam from the side changed last; the other side fills a gap. */
function mergeSettings(stored, incoming) {
  const newer = (incoming.settingsAt || 0) > (stored.settingsAt || 0) ? incoming : stored;
  const older = newer === incoming ? stored : incoming;
  const pick = (field) => (newer[field] !== null && newer[field] !== undefined ? newer[field] : (older[field] ?? null));
  return {
    dailyGoalMinutes: pick('dailyGoalMinutes'),
    targetExam: pick('targetExam'),
    settingsAt: Math.max(stored.settingsAt || 0, incoming.settingsAt || 0)
  };
}

/** The v2 fields of any source (an upload or a stored row), bounded. */
function sanitizeV2(src, now) {
  return {
    tracks: sanitizeTracks(src.tracks),
    practiceDays: sanitizePracticeDays(src.practiceDays, now),
    practiceMsByDay: sanitizePracticeMs(src.practiceMsByDay, now),
    dailyGoalMinutes: sanitizeDailyGoal(src.dailyGoalMinutes),
    targetExam: sanitizeTargetExam(src.targetExam),
    settingsAt: Math.floor(clamp(src.settingsAt, 0, now + DAY_MS, 0))
  };
}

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
  progress.completedLevels = levelList(src.completedLevels, levels);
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
  Object.assign(progress, sanitizeV2(src, now));
  return mirrorEnglish(progress);
}

/** Pure: stored progress merged with an upload. Never loses a completed level. */
function mergeProgress(stored, incoming, { now = Date.now() } = {}) {
  const a = { ...emptyProgress(), ...(stored || {}) };
  const b = { ...emptyProgress(), ...(incoming || {}) };
  const history = { ...(a.history || {}) };
  for (const [level, rows] of Object.entries(b.history || {})) {
    history[level] = mergeRecords(history[level], rows);
  }
  // Both sides are re-checked: a stored row may predate these bounds.
  const av = sanitizeV2(a, now);
  const bv = sanitizeV2(b, now);
  return mirrorEnglish({
    completedLevels: [...new Set([...(a.completedLevels || []), ...(b.completedLevels || [])])].sort((x, y) => x - y),
    currentLevel: Math.max(a.currentLevel || 1, b.currentLevel || 1),
    currentWPM: Math.max(a.currentWPM || 0, b.currentWPM || 0),
    bestAccuracy: Math.max(a.bestAccuracy || 0, b.bestAccuracy || 0),
    totalPracticeTime: Math.max(a.totalPracticeTime || 0, b.totalPracticeTime || 0),
    dailyStreak: Math.max(a.dailyStreak || 0, b.dailyStreak || 0),
    // Only the server's own record; an upload never carries one.
    level30Result: a.level30Result || null,
    history,
    tracks: mergeTracks(av.tracks, bv.tracks),
    practiceDays: mergePracticeDays(av.practiceDays, bv.practiceDays),
    practiceMsByDay: mergePracticeMs(av.practiceMsByDay, bv.practiceMsByDay),
    ...mergeSettings(av, bv)
  });
}

/** Tracks as stored: keyStats as [{ k, h, e, ms }] (key ids like "." are not safe field names). */
function storedTracks(tracks) {
  const out = {};
  for (const [name, t] of Object.entries(tracks || {})) {
    out[name] = {
      completedLevels: t.completedLevels,
      stars: t.stars,
      best: t.best,
      keyStats: Object.entries(t.keyStats).map(([k, s]) => ({ k, h: s.hits, e: s.errors, ms: s.totalMs }))
    };
  }
  return out;
}

const plainHistory = (history) => {
  if (!history) return {};
  if (history instanceof Map) return Object.fromEntries(history);
  return { ...history };
};

/** The shape the browser stores, from a stored document (or nothing). */
function toClient(doc, { levels = 30, now = Date.now() } = {}) {
  const p = { ...emptyProgress(), ...(doc || {}) };
  const v2 = sanitizeV2(p, now);
  const completedLevels = [...new Set([
    ...(p.completedLevels || []),
    ...(v2.tracks.english ? v2.tracks.english.completedLevels : [])
  ])].sort((x, y) => x - y);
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
  const tracks = { ...v2.tracks, english: { ...(v2.tracks.english || emptyTrack()), completedLevels } };
  return {
    completedLevels,
    currentLevel: p.currentLevel || 1,
    overallProgress: Math.round((completedLevels.length / levels) * 1000) / 10,
    totalPracticeTime: p.totalPracticeTime || 0,
    currentWPM: p.currentWPM || 0,
    bestAccuracy: p.bestAccuracy || 0,
    dailyStreak: p.dailyStreak || 0,
    level30Result: level30,
    history,
    tracks,
    practiceDays: v2.practiceDays,
    practiceMsByDay: v2.practiceMsByDay,
    dailyGoalMinutes: v2.dailyGoalMinutes,
    targetExam: v2.targetExam,
    settingsAt: v2.settingsAt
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
    const merged = mergeProgress(stored ? { ...stored, history: plainHistory(stored.history) } : null, incoming, { now });
    // Levels and best results are merged by the database itself, so two
    // tabs saving at once cannot undo each other's completed levels. The v2
    // fields are set from the merge; a lost race is repaired by the browser's
    // next upload, which still holds its own copy.
    const update = {
      $addToSet: { completedLevels: { $each: merged.completedLevels } },
      $max: {
        currentLevel: merged.currentLevel,
        currentWPM: merged.currentWPM,
        bestAccuracy: merged.bestAccuracy,
        totalPracticeTime: merged.totalPracticeTime,
        dailyStreak: merged.dailyStreak
      },
      $set: {
        history: merged.history,
        tracks: storedTracks(merged.tracks),
        practiceDays: merged.practiceDays,
        practiceMsByDay: merged.practiceMsByDay,
        dailyGoalMinutes: merged.dailyGoalMinutes,
        targetExam: merged.targetExam,
        settingsAt: merged.settingsAt
      }
    };
    try {
      const saved = await CourseProgress.findOneAndUpdate(filter, update, { upsert: true, new: true, setDefaultsOnInsert: true }).lean();
      return { status: 200, body: { success: true, progress: toClient(saved, { ...course, now }) } };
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
  TRACK_LEVELS,
  TRACKS,
  MAX_KEY_STATS,
  MAX_PRACTICE_DAYS,
  MAX_PRACTICE_MS_DAYS,
  MAX_DAY_MS,
  DAILY_GOAL_OPTIONS,
  sanitizeProgress,
  mergeProgress,
  mergeRecords,
  mergeKeyStats,
  sanitizeTargetExam,
  storedTracks,
  toClient,
  getProgress,
  saveProgress,
  recordLevel30Pass
};

/**
 * Keeps the Complete Typing Course progress in localStorage and, for a
 * signed-in learner, on the server too.
 *
 * localStorage stays the working copy (completeTypingCourseProgress and
 * level_practice_history_complete_course_N), so the course works signed out
 * exactly as before. When signed in, syncCourseProgress uploads that copy; the
 * server merges it with what it holds (union of completed levels, best
 * results, attempt histories by timestamp) and returns the result, which is
 * folded back into localStorage. Call it on load and after each completion.
 *
 * Course v2 fields (src/course/progressStore.ts) travel in the same object:
 * tracks (per track: completedLevels, stars, best, keyStats), practiceDays,
 * practiceMsByDay, dailyGoalMinutes, targetExam and settingsAt. Folding the
 * server copy in uses the server's rules (backend/utils/courseProgress.js):
 * union of levels and days, best stars and best speed/accuracy per level,
 * the larger practice time per day, per key the side with more hits, and the
 * side whose settings changed last. When the fold-in changes anything, the
 * PROGRESS_CHANGED_EVENT ('th-course-progress') is dispatched.
 */
import { API_CONFIG } from '../config/api';
import { getAccessToken } from './authToken';
import { readJSON, readJSONArray, writeJSON } from './safeStorage';
import type { Level30Result } from '../typing/courseCompletion';
import type { CourseTrack, KeyStat, KeyStats } from '../course/types';
import { mergePracticeDays, mergePracticeMs } from '../course/streak';

export const COMPLETE_COURSE_ID = 'complete-typing-course';
export const COURSE_PROGRESS_KEY = 'completeTypingCourseProgress';
const COURSE_LEVELS = 30;
export const levelHistoryKey = (level: number) => `level_practice_history_complete_course_${level}`;

/** Levels per track (backend/utils/courseProgress.js TRACK_LEVELS). */
export const TRACK_LEVEL_COUNTS: Record<CourseTrack, number> = { english: 30, 'hindi-remington': 20, 'hindi-inscript': 16 };
/** Same value as progressStore's PROGRESS_CHANGED_EVENT (that module imports this one). */
const PROGRESS_EVENT = 'th-course-progress';

interface AttemptRecord {
  timestamp: number;
  [field: string]: unknown;
}

interface Level30Stored {
  wpm: number;
  accuracy: number;
  passedAt?: number | null;
  verified?: boolean;
  [field: string]: unknown;
}

export interface CourseProgressData {
  completedLevels: number[];
  currentLevel: number;
  overallProgress: number;
  totalPracticeTime: number;
  currentWPM: number;
  bestAccuracy: number;
  dailyStreak: number;
  level30Result?: Level30Stored | null;
  [field: string]: unknown;
}

const num = (value: unknown): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

/** The stored progress, or a fresh one; never throws. */
export function readCourseProgress(): CourseProgressData {
  const stored = readJSON<Partial<CourseProgressData> | null>(COURSE_PROGRESS_KEY, null);
  const progress: CourseProgressData = {
    completedLevels: [],
    currentLevel: 1,
    overallProgress: 0,
    totalPracticeTime: 0,
    currentWPM: 0,
    bestAccuracy: 0,
    dailyStreak: 0,
    ...(stored && typeof stored === 'object' ? stored : {}),
  } as CourseProgressData;
  if (!Array.isArray(progress.completedLevels)) progress.completedLevels = [];
  return progress;
}

function readHistories(): Record<string, AttemptRecord[]> {
  const history: Record<string, AttemptRecord[]> = {};
  for (let level = 1; level <= COURSE_LEVELS; level += 1) {
    const rows = readJSONArray<AttemptRecord>(levelHistoryKey(level));
    if (rows.length) history[String(level)] = rows;
  }
  return history;
}

const betterLevel30 = (a?: Level30Stored | null, b?: Level30Stored | null): Level30Stored | null => {
  if (!a || !Number.isFinite(Number(a.wpm))) return b || null;
  if (!b || !Number.isFinite(Number(b.wpm))) return a;
  if (num(b.wpm) > num(a.wpm)) return b;
  // Same speed: prefer the server-verified record.
  if (num(b.wpm) === num(a.wpm) && b.verified && !a.verified) return b;
  return a;
};

// ── Course v2 merge (same rules as the server) ─────────────────────────

interface TrackCopy {
  completedLevels: number[];
  stars: Record<string, number>;
  best: Record<string, { wpm: number; acc: number }>;
  keyStats: KeyStats;
}

const isObject = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);

const levelUnion = (levels: number, ...lists: unknown[]): number[] =>
  Array.from(new Set(lists.flatMap((l) => (Array.isArray(l) ? l.map(Number) : []))))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= levels)
    .sort((x, y) => x - y);

const asStat = (v: unknown): KeyStat | null => {
  if (!isObject(v)) return null;
  const hits = num(v.hits);
  return hits > 0 ? { hits, errors: num(v.errors), totalMs: num(v.totalMs) } : null;
};

/** Per key, the side that has seen the key more often (ties keep `a`). */
export function mergeKeyStatsByHits(a: unknown, b: unknown): KeyStats {
  const out: KeyStats = {};
  for (const side of [a, b]) {
    if (!isObject(side)) continue;
    for (const [id, raw] of Object.entries(side)) {
      const stat = asStat(raw);
      if (stat && (!Object.prototype.hasOwnProperty.call(out, id) || stat.hits > out[id].hits)) out[id] = stat;
    }
  }
  return out;
}

function mergeTrackCopies(a: unknown, b: unknown, levels: number): TrackCopy {
  const x = isObject(a) ? a : {};
  const y = isObject(b) ? b : {};
  const stars: Record<string, number> = {};
  const best: Record<string, { wpm: number; acc: number }> = {};
  for (const side of [x.stars, y.stars]) {
    if (!isObject(side)) continue;
    for (const [id, n] of Object.entries(side)) stars[id] = Math.max(stars[id] || 0, Math.min(3, num(n)));
  }
  for (const side of [x.best, y.best]) {
    if (!isObject(side)) continue;
    for (const [id, row] of Object.entries(side)) {
      if (!isObject(row)) continue;
      const cur = best[id] || { wpm: 0, acc: 0 };
      best[id] = { wpm: Math.max(cur.wpm, num(row.wpm)), acc: Math.max(cur.acc, num(row.acc)) };
    }
  }
  return {
    completedLevels: levelUnion(levels, x.completedLevels, y.completedLevels),
    stars,
    best,
    keyStats: mergeKeyStatsByHits(x.keyStats, y.keyStats),
  };
}

const dayList = (v: unknown): string[] => (Array.isArray(v) ? v.filter((d): d is string => typeof d === 'string') : []);
const msMap = (v: unknown): Record<string, number> => {
  const out: Record<string, number> = {};
  if (isObject(v)) for (const [k, ms] of Object.entries(v)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) out[k] = num(ms);
  return out;
};

/**
 * Pure: the local copy with the server's copy folded in (legacy fields and
 * the v2 fields). The legacy completedLevels and tracks.english end up equal.
 */
export function mergeProgressCopies(local: CourseProgressData, server: Partial<CourseProgressData>): CourseProgressData {
  const completed = levelUnion(
    COURSE_LEVELS,
    local.completedLevels,
    server.completedLevels,
    isObject(local.tracks) && isObject(local.tracks.english) ? local.tracks.english.completedLevels : [],
    isObject(server.tracks) && isObject(server.tracks.english) ? server.tracks.english.completedLevels : []
  );
  const merged: CourseProgressData = {
    ...local,
    completedLevels: completed,
    currentLevel: Math.max(num(local.currentLevel) || 1, num(server.currentLevel) || 1),
    currentWPM: Math.max(num(local.currentWPM), num(server.currentWPM)),
    bestAccuracy: Math.max(num(local.bestAccuracy), num(server.bestAccuracy)),
    totalPracticeTime: Math.max(num(local.totalPracticeTime), num(server.totalPracticeTime)),
    dailyStreak: Math.max(num(local.dailyStreak), num(server.dailyStreak)),
  };
  merged.overallProgress = Math.max(num(local.overallProgress), (completed.length / COURSE_LEVELS) * 100);
  const level30 = betterLevel30(local.level30Result, server.level30Result);
  if (level30) merged.level30Result = level30;

  // v2: tracks.
  const localTracks = isObject(local.tracks) ? local.tracks : {};
  const serverTracks = isObject(server.tracks) ? server.tracks : {};
  const tracks: Partial<Record<CourseTrack, TrackCopy>> = {};
  for (const [track, levels] of Object.entries(TRACK_LEVEL_COUNTS) as Array<[CourseTrack, number]>) {
    if (track !== 'english' && !localTracks[track] && !serverTracks[track]) continue;
    tracks[track] = mergeTrackCopies(localTracks[track], serverTracks[track], levels);
  }
  if (tracks.english) tracks.english.completedLevels = completed;
  if (Object.keys(localTracks).length || Object.keys(serverTracks).length) merged.tracks = tracks;

  // v2: practice days and time.
  const days = mergePracticeDays(dayList(local.practiceDays), dayList(server.practiceDays));
  if (days.length || Array.isArray(local.practiceDays)) merged.practiceDays = days;
  const ms = mergePracticeMs(msMap(local.practiceMsByDay), msMap(server.practiceMsByDay));
  if (Object.keys(ms).length || isObject(local.practiceMsByDay)) merged.practiceMsByDay = ms;

  // v2: daily goal and target exam from the side changed last.
  const localAt = num(local.settingsAt);
  const serverAt = num(server.settingsAt);
  const [newer, older] = serverAt > localAt ? [server, local] : [local, server];
  const goal = (v: unknown) => ([10, 15, 20, 30].includes(Number(v)) ? Number(v) : null);
  const exam = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null);
  const dailyGoal = goal(newer.dailyGoalMinutes) ?? goal(older.dailyGoalMinutes);
  if (dailyGoal !== null) merged.dailyGoalMinutes = dailyGoal;
  const targetExam = exam(newer.targetExam) ?? exam(older.targetExam);
  if (targetExam !== null) merged.targetExam = targetExam;
  if (localAt || serverAt) merged.settingsAt = Math.max(localAt, serverAt);
  return merged;
}

/** Folds the server's merged progress into localStorage. True when it changed anything. */
function foldIntoLocal(server: Partial<CourseProgressData> & { history?: Record<string, AttemptRecord[]> }): boolean {
  let changed = false;
  // Read again: a level may have been completed while the request was out.
  const local = readCourseProgress();
  const merged = mergeProgressCopies(local, server);
  if (JSON.stringify(merged) !== JSON.stringify(local)) {
    writeJSON(COURSE_PROGRESS_KEY, merged);
    changed = true;
  }

  for (const [key, rows] of Object.entries(server.history || {})) {
    const level = Number(key);
    if (!Number.isInteger(level) || level < 1 || level > COURSE_LEVELS || !Array.isArray(rows)) continue;
    const localRows = readJSONArray<AttemptRecord>(levelHistoryKey(level));
    const seen = new Set(localRows.map((r) => r && r.timestamp));
    const missing = rows.filter((r) => r && Number.isFinite(Number(r.timestamp)) && !seen.has(r.timestamp));
    if (missing.length) {
      writeJSON(levelHistoryKey(level), [...localRows, ...missing].sort((x, y) => num(x.timestamp) - num(y.timestamp)));
      changed = true;
    }
  }
  if (changed) {
    try {
      window.dispatchEvent(new CustomEvent(PROGRESS_EVENT));
    } catch {
      /* no window */
    }
  }
  return changed;
}

/** True when the local copy holds anything worth uploading (legacy or v2). */
function hasLocalProgress(progress: CourseProgressData, history: Record<string, AttemptRecord[]>): boolean {
  if (progress.completedLevels.length > 0 || Object.keys(history).length > 0) return true;
  if (num(progress.settingsAt) > 0 || (Array.isArray(progress.practiceDays) && progress.practiceDays.length > 0)) return true;
  const tracks = isObject(progress.tracks) ? progress.tracks : {};
  return Object.values(tracks).some((t) => isObject(t) && (
    (Array.isArray(t.completedLevels) && t.completedLevels.length > 0)
    || (isObject(t.stars) && Object.keys(t.stars).length > 0)
    || (isObject(t.keyStats) && Object.keys(t.keyStats).length > 0)
  ));
}

async function runSync(token: string): Promise<boolean> {
  const progress = readCourseProgress();
  const history = readHistories();
  const url = `${API_CONFIG.BASE_URL}/courses/progress/${COMPLETE_COURSE_ID}`;
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  // Nothing local to add: only read, so a visit does not create a server row.
  const hasLocal = hasLocalProgress(progress, history);
  const response = hasLocal
    ? await fetch(url, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress: { ...progress, history } }),
    })
    : await fetch(url, { headers });
  if (!response.ok) return false;
  const data = await response.json();
  if (!data || !data.success || !data.progress) return false;
  return foldIntoLocal(data.progress);
}

let inflight: Promise<boolean> | null = null;
let again = false;

/**
 * Merges local and server progress. Resolves true when localStorage changed
 * (re-read it then), false when signed out, offline or nothing changed.
 * Never rejects.
 */
export function syncCourseProgress(): Promise<boolean> {
  const token = getAccessToken();
  if (!token) return Promise.resolve(false);
  if (inflight) {
    // A completion while a sync is out is sent by a second round.
    again = true;
    return inflight;
  }
  inflight = runSync(token)
    .catch(() => false)
    .finally(() => {
      inflight = null;
      if (again) {
        again = false;
        void syncCourseProgress();
      }
    });
  return inflight;
}

/** Starts a server-timed Level 30 attempt; resolves its id, or null when offline or signed out. */
export async function startLevel30Attempt(): Promise<string | null> {
  const token = getAccessToken();
  if (!token) return null;
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}/courses/${COMPLETE_COURSE_ID}/level-30/attempts`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: '{}',
    });
    const data = await response.json().catch(() => null);
    return response.ok && data && typeof data.attemptId === 'string' ? data.attemptId : null;
  } catch {
    return null;
  }
}

/**
 * Sends the typed text of a Level 30 attempt; the server scores it and, on a
 * pass, records the result the course certificate prints. Resolves the
 * server's verdict, or null when it could not be reached.
 */
export async function finishLevel30Attempt(
  attemptId: string,
  results: { typedText?: unknown; timeTaken?: unknown; backspaces?: unknown }
): Promise<Level30Result | null> {
  const token = getAccessToken();
  if (!token) return null;
  try {
    const response = await fetch(
      `${API_CONFIG.BASE_URL}/courses/${COMPLETE_COURSE_ID}/level-30/attempts/${encodeURIComponent(attemptId)}/finish`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          typedText: typeof results.typedText === 'string' ? results.typedText : '',
          timeTaken: num(results.timeTaken),
          backspaces: num(results.backspaces),
        }),
      }
    );
    const data = await response.json().catch(() => null);
    if (!response.ok || !data || !data.success) return null;
    return {
      wpm: num(data.wpm),
      accuracy: num(data.accuracy),
      passed: data.passed === true,
      tooShort: data.tooShort === true,
      minSeconds: num(data.minSeconds),
    };
  } catch {
    return null;
  }
}

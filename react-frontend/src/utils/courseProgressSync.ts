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
 */
import { API_CONFIG } from '../config/api';
import { getAccessToken } from './authToken';
import { readJSON, readJSONArray, writeJSON } from './safeStorage';
import type { Level30Result } from '../typing/courseCompletion';

export const COMPLETE_COURSE_ID = 'complete-typing-course';
export const COURSE_PROGRESS_KEY = 'completeTypingCourseProgress';
const COURSE_LEVELS = 30;
export const levelHistoryKey = (level: number) => `level_practice_history_complete_course_${level}`;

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

/** Folds the server's merged progress into localStorage. True when it changed anything. */
function foldIntoLocal(server: Partial<CourseProgressData> & { history?: Record<string, AttemptRecord[]> }): boolean {
  let changed = false;
  // Read again: a level may have been completed while the request was out.
  const local = readCourseProgress();
  const completed = Array.from(new Set([
    ...local.completedLevels.map(Number),
    ...(Array.isArray(server.completedLevels) ? server.completedLevels.map(Number) : []),
  ]))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= COURSE_LEVELS)
    .sort((x, y) => x - y);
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
  return changed;
}

async function runSync(token: string): Promise<boolean> {
  const progress = readCourseProgress();
  const history = readHistories();
  const url = `${API_CONFIG.BASE_URL}/courses/progress/${COMPLETE_COURSE_ID}`;
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  // Nothing local to add: only read, so a visit does not create a server row.
  const hasLocal = progress.completedLevels.length > 0 || Object.keys(history).length > 0;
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

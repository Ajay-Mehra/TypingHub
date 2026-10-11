/**
 * Local course progress v2, stored inside the existing
 * `completeTypingCourseProgress` localStorage object (utils/courseProgressSync.ts
 * owns that key and the server sync). v2 adds, beside the legacy fields:
 *
 *   tracks: { [track]: { completedLevels, stars, best, keyStats } }
 *   practiceDays: ['YYYY-MM-DD', ...]      days with any practice
 *   practiceMsByDay: { 'YYYY-MM-DD': ms }  active typing time per day
 *   dailyGoalMinutes: 10 | 15 | 20 | 30
 *   targetExam?: string                    exam chosen for the exam-skills unit
 *
 * English keeps using the legacy `completedLevels` (URLs, unlocks and the
 * certificate depend on it); tracks.english mirrors it for stars/keyStats.
 */
import { COURSE_PROGRESS_KEY, readCourseProgress, CourseProgressData } from '../utils/courseProgressSync';
import type { CourseTrack, KeyStats, LevelResult } from './types';
import { mergeKeyStats } from './keyStats';
import { bestStars } from './stars';
import { addPracticeMs, dayKey, mergePracticeDays } from './streak';

export interface TrackProgress {
  completedLevels: number[];
  /** Best stars per level id ("1".."30"). */
  stars: Record<string, number>;
  /** Best net WPM and first-try accuracy per level id. */
  best: Record<string, { wpm: number; acc: number }>;
  keyStats: KeyStats;
}

export interface CourseProgressV2 extends CourseProgressData {
  tracks: Partial<Record<CourseTrack, TrackProgress>>;
  practiceDays: string[];
  practiceMsByDay: Record<string, number>;
  dailyGoalMinutes: number;
  targetExam?: string;
  /** When dailyGoalMinutes/targetExam were last changed (epoch ms); the newer side wins a sync. */
  settingsAt?: number;
}

export const DAILY_GOAL_OPTIONS = [10, 15, 20, 30];
export const PROGRESS_CHANGED_EVENT = 'th-course-progress';

const emptyTrack = (): TrackProgress => ({ completedLevels: [], stars: {}, best: {}, keyStats: {} });

/** The stored progress with v2 fields filled in; never throws. */
export function readProgressV2(): CourseProgressV2 {
  const base = readCourseProgress() as CourseProgressV2;
  const tracks = (base.tracks && typeof base.tracks === 'object' ? base.tracks : {}) as CourseProgressV2['tracks'];
  const english = { ...emptyTrack(), ...(tracks.english || {}) };
  english.completedLevels = Array.from(new Set([...(english.completedLevels || []), ...(base.completedLevels || [])])).sort((a, b) => a - b);
  return {
    ...base,
    tracks: { ...tracks, english },
    practiceDays: Array.isArray(base.practiceDays) ? base.practiceDays : [],
    practiceMsByDay: base.practiceMsByDay && typeof base.practiceMsByDay === 'object' ? base.practiceMsByDay : {},
    dailyGoalMinutes: DAILY_GOAL_OPTIONS.includes(Number(base.dailyGoalMinutes)) ? Number(base.dailyGoalMinutes) : 15,
  };
}

export function trackProgress(p: CourseProgressV2, track: CourseTrack): TrackProgress {
  return { ...emptyTrack(), ...(p.tracks[track] || {}) };
}

function write(p: CourseProgressV2) {
  try {
    localStorage.setItem(COURSE_PROGRESS_KEY, JSON.stringify(p));
  } catch {
    /* storage full or blocked: progress stays in memory for this page */
  }
  try {
    window.dispatchEvent(new CustomEvent(PROGRESS_CHANGED_EVENT));
  } catch {
    /* no window (tests) */
  }
}

/**
 * Records a finished level attempt: practice time and day, key stats, best
 * stars/speed, and completion when it passed. English completions also go to
 * the legacy `completedLevels`. Returns the new progress. The caller then
 * runs syncCourseProgress() so a signed-in learner's server copy follows.
 */
export function recordLevelResult(result: LevelResult): CourseProgressV2 {
  const p = readProgressV2();
  const t = trackProgress(p, result.track);
  const id = String(result.levelId);
  t.keyStats = mergeKeyStats(t.keyStats, result.keyStats || {});
  t.stars = { ...t.stars, [id]: bestStars(t.stars[id], result.stars) };
  const prev = t.best[id];
  t.best = {
    ...t.best,
    [id]: { wpm: Math.max(prev?.wpm || 0, Math.round(result.netWpm)), acc: Math.max(prev?.acc || 0, Math.round(result.firstTryAccuracy)) },
  };
  if (result.passed && !t.completedLevels.includes(result.levelId)) {
    t.completedLevels = [...t.completedLevels, result.levelId].sort((a, b) => a - b);
  }
  const today = dayKey(result.at || Date.now());
  const next: CourseProgressV2 = {
    ...p,
    tracks: { ...p.tracks, [result.track]: t },
    practiceDays: mergePracticeDays(p.practiceDays, [today]),
    practiceMsByDay: addPracticeMs(p.practiceMsByDay, result.durationMs, today),
  };
  next.totalPracticeTime = Math.round(Object.values(next.practiceMsByDay).reduce((s, v) => s + v, 0) / 1000);
  if (result.track === 'english') {
    next.completedLevels = t.completedLevels;
    next.currentWPM = Math.max(Number(next.currentWPM) || 0, Math.round(result.netWpm));
    next.bestAccuracy = Math.max(Number(next.bestAccuracy) || 0, Math.round(result.firstTryAccuracy));
    const firstOpen = Array.from({ length: 30 }, (_, i) => i + 1).find((n) => !t.completedLevels.includes(n)) || 30;
    next.currentLevel = firstOpen;
  }
  write(next);
  return next;
}

/** Practice outside a level (weak-key drills): time and key stats only. */
export function recordPractice(track: CourseTrack, keyStats: KeyStats, durationMs: number, at = Date.now()): CourseProgressV2 {
  const p = readProgressV2();
  const t = trackProgress(p, track);
  t.keyStats = mergeKeyStats(t.keyStats, keyStats);
  const today = dayKey(at);
  const next: CourseProgressV2 = {
    ...p,
    tracks: { ...p.tracks, [track]: t },
    practiceDays: mergePracticeDays(p.practiceDays, [today]),
    practiceMsByDay: addPracticeMs(p.practiceMsByDay, durationMs, today),
  };
  next.totalPracticeTime = Math.round(Object.values(next.practiceMsByDay).reduce((s, v) => s + v, 0) / 1000);
  write(next);
  return next;
}

export function setDailyGoal(minutes: number): CourseProgressV2 {
  const p = readProgressV2();
  const next = { ...p, dailyGoalMinutes: DAILY_GOAL_OPTIONS.includes(minutes) ? minutes : 15, settingsAt: Date.now() };
  write(next);
  return next;
}

export function setTargetExam(exam: string): CourseProgressV2 {
  const p = readProgressV2();
  const next = { ...p, targetExam: String(exam).slice(0, 40), settingsAt: Date.now() };
  write(next);
  return next;
}

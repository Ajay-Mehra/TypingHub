/**
 * Daily practice: the days a learner practised, the current streak and the
 * minutes practised today. Days are local calendar dates 'YYYY-MM-DD' (India
 * time for nearly every learner). One missed day in any 7 days does not break a
 * streak ("rest day"), so the streak rewards habit without punishing rest.
 */
export const MAX_PRACTICE_DAYS = 400;

export const dayKey = (d: Date | number = Date.now()): string => {
  const date = typeof d === 'number' ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const dayIndex = (key: string): number => {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, (m || 1) - 1, d || 1) / 86400000);
};

/** Union of practice days, sorted, newest MAX_PRACTICE_DAYS kept. */
export function mergePracticeDays(a: string[] = [], b: string[] = []): string[] {
  const valid = (k: string) => /^\d{4}-\d{2}-\d{2}$/.test(k);
  return Array.from(new Set([...a, ...b].filter(valid))).sort().slice(-MAX_PRACTICE_DAYS);
}

/**
 * Current streak in days, counting back from today (or yesterday, if today has
 * no practice yet). Within the streak, at most one missing day per 7 is
 * forgiven.
 */
export function currentStreak(days: string[], today: string = dayKey()): number {
  const set = new Set(days.map(dayIndex));
  let idx = dayIndex(today);
  if (!set.has(idx)) idx -= 1;
  if (!set.has(idx)) return 0;
  let streak = 0;
  let restUsedAt = -Infinity;
  for (;;) {
    if (set.has(idx)) {
      streak += 1;
      idx -= 1;
      continue;
    }
    // One gap allowed per 7 days of streak, and only if the day before it was practised.
    if (streak - restUsedAt >= 7 && set.has(idx - 1)) {
      restUsedAt = streak;
      idx -= 1;
      continue;
    }
    break;
  }
  return streak;
}

/** Minutes practised on `today` from per-day milliseconds. */
export const minutesOn = (msByDay: Record<string, number> | undefined, today: string = dayKey()): number =>
  Math.floor(((msByDay || {})[today] || 0) / 60000);

/** Adds active typing time to a day (bounded: 6 h per day). */
export function addPracticeMs(msByDay: Record<string, number> | undefined, ms: number, today: string = dayKey()) {
  const out = { ...(msByDay || {}) };
  out[today] = Math.min(6 * 3600000, (out[today] || 0) + Math.max(0, Math.round(ms)));
  // Keep the last 120 days.
  const keys = Object.keys(out).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 120))) delete out[k];
  return out;
}

/** Merge two per-day maps: the larger value per day wins (both devices saw part of the truth). */
export function mergePracticeMs(a: Record<string, number> = {}, b: Record<string, number> = {}) {
  const out: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] || 0, v || 0);
  const keys = Object.keys(out).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 120))) delete out[k];
  return out;
}

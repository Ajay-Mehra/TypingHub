/**
 * Per-key statistics: collecting them from one attempt, folding them into the
 * learner's running totals, and picking the weakest keys (keybr / typing.com
 * "problem keys" style). Pure functions; the course stores the totals per track
 * in its progress (see ../utils/courseProgressSync.ts).
 */
import type { KeyStat, KeyStats } from './types';

/** A key needs at least this many samples before it can be called weak. */
export const MIN_SAMPLES = 12;
/** Pauses longer than this are reading or thinking, not key reach. */
export const MAX_KEY_MS = 2000;
/**
 * Running totals decay so recent practice counts more: before adding an
 * attempt, old totals are scaled down once they pass this many hits.
 */
export const DECAY_AFTER_HITS = 200;

const emptyStat = (): KeyStat => ({ hits: 0, errors: 0, totalMs: 0 });

/**
 * Builds stats for one attempt from its first keystrokes: for each expected
 * character, whether the first key pressed for it was right and how long it
 * took after the previous keystroke. `keyIdOf` maps the expected character to a
 * key id (fingers.ts keyIdForChar for English; the US key of the expected
 * stroke for Hindi).
 */
export function collectKeyStats(
  strokes: Array<{ expected: string; correct: boolean; ms: number }>,
  keyIdOf: (expected: string) => string | null
): KeyStats {
  const out: KeyStats = {};
  for (const s of strokes) {
    const id = keyIdOf(s.expected);
    if (!id) continue;
    const stat = out[id] || (out[id] = emptyStat());
    stat.hits += 1;
    if (!s.correct) stat.errors += 1;
    stat.totalMs += Math.max(0, Math.min(MAX_KEY_MS, s.ms || 0));
  }
  return out;
}

/** Adds an attempt to running totals; keys with many samples are scaled down first. */
export function mergeKeyStats(total: KeyStats | undefined, attempt: KeyStats): KeyStats {
  const out: KeyStats = {};
  for (const [id, stat] of Object.entries(total || {})) out[id] = { ...stat };
  for (const [id, add] of Object.entries(attempt)) {
    const cur = out[id] || emptyStat();
    const scale = cur.hits > DECAY_AFTER_HITS ? DECAY_AFTER_HITS / cur.hits : 1;
    out[id] = {
      hits: Math.round(cur.hits * scale) + add.hits,
      errors: Math.round(cur.errors * scale) + add.errors,
      totalMs: Math.round(cur.totalMs * scale) + add.totalMs,
    };
  }
  return out;
}

export const errorRate = (s: KeyStat) => (s.hits ? s.errors / s.hits : 0);
export const meanMs = (s: KeyStat) => (s.hits ? s.totalMs / s.hits : 0);

/**
 * A 0–1 weakness score: errors weigh most, slowness relative to the learner's
 * own median key time adds the rest. `minSamples` can be lowered to score a
 * single short attempt (result cards); running totals keep the default.
 */
export function weaknessScores(stats: KeyStats, minSamples: number = MIN_SAMPLES): Record<string, number> {
  const sampled = Object.entries(stats).filter(([, s]) => s.hits >= minSamples);
  if (!sampled.length) return {};
  const times = sampled.map(([, s]) => meanMs(s)).sort((a, b) => a - b);
  const median = times[Math.floor(times.length / 2)] || 1;
  const out: Record<string, number> = {};
  for (const [id, s] of sampled) {
    const slow = Math.max(0, Math.min(1, (meanMs(s) / median - 1) / 1.5));
    const err = Math.min(1, errorRate(s) * 5); // 20% wrong = fully weak on errors
    out[id] = Math.round((0.7 * err + 0.3 * slow) * 1000) / 1000;
  }
  return out;
}

/**
 * The n weakest keys among `allowed` (all keys when omitted), weakest first.
 * Keys scoring below 0.15 (about 4% missed, or clearly slower than the
 * learner's usual key) are fine and are not returned.
 */
export function weakestKeys(stats: KeyStats, n = 5, allowed?: Iterable<string>): string[] {
  const allow = allowed ? new Set(allowed) : null;
  return Object.entries(weaknessScores(stats))
    .filter(([id, score]) => score >= 0.15 && (!allow || allow.has(id)) && id !== 'space')
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([id]) => id);
}

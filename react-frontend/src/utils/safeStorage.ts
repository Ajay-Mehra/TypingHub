/**
 * Fault-tolerant localStorage helpers.
 *
 * `JSON.parse(localStorage.getItem(k))` throws on corrupt data, and when that
 * call sits inside a component body or a mount effect the exception propagates
 * during render — blanking the whole page. localStorage is also unavailable
 * entirely in some privacy modes, where even *reading* it throws.
 *
 * These helpers never throw: a bad value is discarded and the fallback is
 * returned, so one corrupt key cannot break a page.
 */

/** Reads and parses a JSON value, returning `fallback` if anything goes wrong. */
export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === '') return fallback;
    const parsed = JSON.parse(raw);
    return (parsed === null || parsed === undefined) ? fallback : (parsed as T);
  } catch {
    // Corrupt or inaccessible — drop it so the next write starts clean.
    try { window.localStorage.removeItem(key); } catch { /* storage unavailable */ }
    return fallback;
  }
}

/** Same as readJSON, but guarantees an array result. */
export function readJSONArray<T>(key: string, fallback: T[] = []): T[] {
  const value = readJSON<unknown>(key, fallback);
  return Array.isArray(value) ? (value as T[]) : fallback;
}

/** Writes a JSON value, swallowing quota and privacy-mode errors. */
export function writeJSON(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Removes a key, swallowing any storage error. */
export function removeKey(key: string): void {
  try { window.localStorage.removeItem(key); } catch { /* storage unavailable */ }
}

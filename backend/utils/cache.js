/**
 * Small in-process cache.
 *
 * Bounded on purpose: several call sites build cache keys out of request query
 * parameters (e.g. `courses:coupons:active:${courseId}`). With an unbounded Map
 * and expiry only checked on read, a caller sending endless distinct values
 * could grow this map until the process ran out of memory, and nothing ever
 * reclaimed entries that were never read again.
 *
 * Note this is per-process state. It is correct today because PM2 runs a single
 * fork-mode instance; switching to cluster mode would give each worker its own
 * copy and make invalidation unreliable. Move to Redis before scaling out.
 */

const DEFAULT_MAX_ENTRIES = Number(process.env.CACHE_MAX_ENTRIES || 1000);
const SWEEP_INTERVAL_MS = 5 * 60 * 1000;

class MemoryCache {
  constructor(maxEntries = DEFAULT_MAX_ENTRIES) {
    this.cache = new Map();
    this.maxEntries = Math.max(1, maxEntries);

    // Periodically drop expired entries so keys that are written once and never
    // read again cannot accumulate forever. unref'd so it never holds the event
    // loop open during shutdown or tests.
    this.sweepTimer = setInterval(() => this.sweep(), SWEEP_INTERVAL_MS);
    if (typeof this.sweepTimer.unref === 'function') this.sweepTimer.unref();
  }

  set(key, value, ttlSeconds = 300) {
    const cacheKey = String(key);
    const expiresAt = Date.now() + ttlSeconds * 1000;

    // Re-inserting moves the key to the end of the Map's iteration order, which
    // is what makes the eviction below approximate least-recently-written.
    this.cache.delete(cacheKey);
    this.cache.set(cacheKey, { value, expiresAt });

    if (this.cache.size > this.maxEntries) {
      this.sweep();
      while (this.cache.size > this.maxEntries) {
        const oldestKey = this.cache.keys().next().value;
        if (oldestKey === undefined) break;
        this.cache.delete(oldestKey);
      }
    }
  }

  get(key) {
    const cacheKey = String(key);
    const item = this.cache.get(cacheKey);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.cache.delete(cacheKey);
      return null;
    }
    return item.value;
  }

  del(key) {
    this.cache.delete(String(key));
  }

  clear() {
    this.cache.clear();
  }

  /** Removes every expired entry. */
  sweep() {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiresAt) this.cache.delete(key);
    }
  }

  invalidatePattern(pattern) {
    const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  getKeys() {
    this.sweep();
    return Array.from(this.cache.keys());
  }

  get size() {
    return this.cache.size;
  }
}

module.exports = new MemoryCache();
module.exports.MemoryCache = MemoryCache;

interface CacheEntry {
  data: any;
  timestamp: number;
}

class QueryCache {
  private cache = new Map<string, CacheEntry>();

  get(key: string, staleTime: number = 120000): any | null { // default 2 minutes staleTime
    const entry = this.cache.get(key);
    if (!entry) return null;
    const isStale = Date.now() - entry.timestamp > staleTime;
    if (isStale) {
      return null;
    }
    return entry.data;
  }

  set(key: string, data: any, cacheTime: number = 600000): void { // default 10 minutes cacheTime
    this.cache.set(key, { data, timestamp: Date.now() });
    
    // Evict after cacheTime
    setTimeout(() => {
      const entry = this.cache.get(key);
      if (entry && (Date.now() - entry.timestamp >= cacheTime)) {
        this.cache.delete(key);
      }
    }, cacheTime);
  }

  invalidate(key: string): void {
    this.cache.delete(key);
  }

  invalidatePattern(pattern: RegExp | string): void {
    const regex = typeof pattern === 'string' ? new RegExp(pattern) : pattern;
    Array.from(this.cache.keys()).forEach((key) => {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    });
  }

  clear(): void {
    this.cache.clear();
  }
}

export const queryCache = new QueryCache();

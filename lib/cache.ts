// Simple in-memory cache for dashboard data
// This will be reset when the serverless function restarts, which is acceptable
// for a nightly refresh pattern

interface CacheEntry<T> {
  data: T;
  timestamp: Date;
}

class DashboardCache {
  private cache: Map<string, CacheEntry<any>>;
  private ttl: number; // Time to live in milliseconds

  constructor(ttlSeconds: number = 86400) { // Default 24 hours
    this.cache = new Map();
    this.ttl = ttlSeconds * 1000;
  }

  set<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: new Date(),
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    // Check if cache is still valid
    const age = Date.now() - entry.timestamp.getTime();
    if (age > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    const age = Date.now() - entry.timestamp.getTime();
    if (age > this.ttl) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }

  getTimestamp(key: string): Date | null {
    const entry = this.cache.get(key);
    return entry ? entry.timestamp : null;
  }

  clear(): void {
    this.cache.clear();
  }

  delete(key: string): void {
    this.cache.delete(key);
  }
}

// Export singleton instance
export const dashboardCache = new DashboardCache(
  parseInt(process.env.CACHE_TTL_SECONDS || '86400')
);

// Cache keys
export const CACHE_KEYS = {
  SALES_CANCELS: 'sales-cancels',
  CANCEL_REASONS: 'cancel-reasons',
  CANCEL_ATTRIBUTION: 'cancel-attribution',
  EMPLOYEES: 'employees',
} as const;

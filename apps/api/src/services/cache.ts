import { cacheGet, cacheSet, cacheDel, cacheDelPrefix } from '../db/redis';

const DEFAULT_TTL = 300; // 5 minutes

/**
 * Typed cache wrapper over cache store (Memory + Redis). JSON-serializes values transparently.
 * All operations are non-fatal — cache failure must never crash a request.
 */
export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const val = await cacheGet(key);
    return val ? (JSON.parse(val) as T) : null;
  } catch {
    return null;
  }
}

export async function setCache(
  key: string,
  value: unknown,
  ttl = DEFAULT_TTL,
): Promise<void> {
  try {
    await cacheSet(key, JSON.stringify(value), ttl);
  } catch {
    // cache failure is non-fatal
  }
}

export async function bustCache(...keys: string[]): Promise<void> {
  try {
    await cacheDel(...keys);
  } catch {
    // non-fatal
  }
}

/**
 * Deletes every key matching a prefix.
 */
export async function bustCachePrefix(prefix: string): Promise<void> {
  try {
    await cacheDelPrefix(prefix);
  } catch {
    // non-fatal
  }
}


/** Canonical cache keys — single source of truth for all TTL/prefix logic. */
export const CacheKeys = {
  dashboard:       (sid: string) => `dashboard:${sid}`,
  studentContext:  (sid: string) => `ctx:v4:${sid}`,
  recommendations: (sid: string) => `recs:v1:${sid}`,
  quizHistory:     (sid: string) => `quiz:history:${sid}`,
  subjects:        ()            => `subjects:all`,
  userProfile:     (sid: string) => `user:profile:${sid}`,
  /** Versioned recommendation page key (includes pagination params). */
  recsPage:        (sid: string, page: number, limit: number, cursor?: string) =>
    `recs:v1:${sid}:${page}:${limit}:${cursor ?? ''}`,
} as const;

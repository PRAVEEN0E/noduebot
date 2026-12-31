import Redis from 'ioredis';

// High-speed in-memory store fallback when local Redis is absent or offline
interface MemoryCacheItem {
  value: string;
  expiresAt: number;
}
const memoryStore = new Map<string, MemoryCacheItem>();
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 1,
  lazyConnect: true,
  enableOfflineQueue: false,
  retryStrategy: (times) => (times > 2 ? null : 1000),
});

let isRedisConnected = false;

redis.on('ready', () => {
  isRedisConnected = true;
});
redis.on('close', () => { isRedisConnected = false; });

export async function connectRedis(): Promise<void> {
  if (redis.status === 'wait') await redis.connect();
}

// Reset tokens must never be replayed from a stale memory replica.
export async function storeResetToken(key: string, value: string, ttl: number): Promise<void> {
  await connectRedis();
  await redis.set(key, value, 'EX', ttl);
}

export async function consumeResetToken(key: string): Promise<string | null> {
  await connectRedis();
  return redis.getdel(key);
}

redis.on('error', (err) => {
  isRedisConnected = false;
  // Non-fatal warning suppressed after startup to prevent log spam
});

export async function cacheGet(key: string): Promise<string | null> {
  if (isRedisConnected) {
    try {
      return await redis.get(key);
    } catch {
      // Fall through to in-memory store
    }
  }
  const item = memoryStore.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    memoryStore.delete(key);
    return null;
  }
  return item.value;
}

export async function cacheSet(key: string, value: string, ttlSeconds: number): Promise<void> {
  // Always update memory store for sub-millisecond local reads
  memoryStore.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });

  if (isRedisConnected) {
    try {
      await redis.set(key, value, 'EX', ttlSeconds);
    } catch {
      // Non-fatal
    }
  }
}

export async function cacheDel(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  for (const k of keys) {
    memoryStore.delete(k);
  }
  if (isRedisConnected) {
    try {
      await redis.del(...keys);
    } catch {
      // Non-fatal
    }
  }
}

export async function cacheDelPrefix(prefix: string): Promise<void> {
  for (const k of memoryStore.keys()) {
    if (k.startsWith(prefix)) {
      memoryStore.delete(k);
    }
  }
  if (isRedisConnected) {
    try {
      let cursor = '0';
      do {
        const [next, keys] = await redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
        if (keys.length > 0) await redis.del(...keys);
        cursor = next;
      } while (cursor !== '0');
    } catch {
      // Non-fatal
    }
  }
}

export async function rateLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
  if (isRedisConnected) {
    try {
      const fullKey = `rl:${key}`;
      const count = Number(await redis.eval("local n = redis.call('INCR', KEYS[1]); if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]); end; return n", 1, fullKey, windowSeconds));
      return count <= maxRequests;
    } catch {
      if (process.env.NODE_ENV === 'production') return false;
      // Fall through to in-memory rate limiting
    }
  }

  if (process.env.NODE_ENV === 'production') return false;

  const now = Date.now();
  const entry = rateLimitStore.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= maxRequests;
}


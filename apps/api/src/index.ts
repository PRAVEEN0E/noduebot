import dns from 'node:dns';
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch {
  // Ignore fallback failure
}

import { buildApp } from './app';
import { connectNodueNest, noDueNestDb, warmupNodueNest } from './db/noduenest';
import { connectNoDueBot, noDueBotDb, warmupNoDueBot } from './db/noduebot';
import { redis, connectRedis } from './db/redis';

const start = async () => {
  try {
    const app = await buildApp();
    try { await connectRedis(); } catch (err) {
      if (process.env.NODE_ENV === 'production') throw err;
      app.log.warn('Redis unavailable; ordinary caches are process-local. Password reset requires Redis.');
    }

    // Connect to both databases (bounded retry — Neon pooler cold-starts
    // are transient and must not take the whole process down).
    await connectNodueNest();
    await connectNoDueBot();

    // Warm up connection pools — turns first-query cold-start into startup cost.
    await Promise.all([warmupNodueNest(), warmupNoDueBot()]);

    redis.on('connect', () => {
      app.log.info('Connected to Redis');
    });

    // Keep-alive: prevents idle Neon pooler cold-start drops (Neon free tier auto-suspends after 5 min).
    const keepAlive = setInterval(async () => {
      try {
        await Promise.all([
          noDueNestDb.$queryRaw`SELECT 1`,
          noDueBotDb.$queryRaw`SELECT 1`,
        ]);
      } catch { /* non-fatal; next tick retries */ }
    }, 120_000);
    keepAlive.unref?.();

    const port = parseInt(process.env.PORT || '3001', 10);
    await app.listen({ port, host: '0.0.0.0' });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  }
};

start();

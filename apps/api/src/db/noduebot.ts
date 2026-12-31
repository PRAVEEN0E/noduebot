import { PrismaClient } from '../generated/noduebot';
import { withRetry } from './withRetry';

const globalForPrisma = globalThis as unknown as { noDueBotDb?: PrismaClient };

export const noDueBotDb =
  globalForPrisma.noDueBotDb ??
  new PrismaClient({
    datasources: {
      db: { url: process.env.NODUEBOT_DATABASE_URL },
    },
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.noDueBotDb = noDueBotDb;
}

/**
 * Bounded-retry connect (Neon pooler cold-starts are transient).
 * Throws after the retry budget is spent so startup fails loudly.
 */
export async function connectNoDueBot(): Promise<void> {
  await withRetry(
    () => noDueBotDb.$connect(),
    { attempts: 5, baseDelayMs: 500, maxDelayMs: 5000 },
  );
  console.log('[DB] NoDueBot AI DB connected (retry-protected)');
}

export async function warmupNoDueBot(): Promise<void> {
  try {
    await noDueBotDb.$queryRaw`SELECT 1`;
    console.log('[DB] NoDueBot connection warmed up');
  } catch (e) {
    console.warn('[DB] NoDueBot warmup failed (non-fatal):', (e as Error).message);
  }
}

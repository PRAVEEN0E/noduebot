import { PrismaClient } from '../generated/noduenest';
import { withRetry } from './withRetry';

// Global singleton — prevents connection exhaustion during hot-reload.
// Each PrismaClient holds a connection pool; creating new instances on
// every import would leak connections and cause Neon cold-start spikes.
const globalForPrisma = globalThis as unknown as { noDueNestDb?: PrismaClient };

export const noDueNestDb =
  globalForPrisma.noDueNestDb ??
  new PrismaClient({
    datasources: {
      db: { url: process.env.NODUENEST_DATABASE_URL },
    },
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.noDueNestDb = noDueNestDb;
}

/**
 * Bounded-retry connect (Neon pooler cold-starts are transient).
 * Throws after the retry budget is spent so startup fails loudly
 * instead of hanging in a half-connected state.
 */
export async function connectNodueNest(): Promise<void> {
  await withRetry(
    () => noDueNestDb.$connect(),
    { attempts: 5, baseDelayMs: 500, maxDelayMs: 5000 },
  );
  console.log('[DB] NoDueNest Student DB connected (retry-protected)');
}

/** Warm up the connection pool — turns the first-query cold-start into a
 *  startup cost instead of a per-request latency hit. */
export async function warmupNodueNest(): Promise<void> {
  try {
    await noDueNestDb.$queryRaw`SELECT 1`;
    console.log('[DB] NoDueNest connection warmed up');
  } catch (e) {
    console.warn('[DB] NoDueNest warmup failed (non-fatal):', (e as Error).message);
  }
}

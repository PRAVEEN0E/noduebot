/**
 * Bounded retry with exponential backoff for transient failures
 * (e.g. Neon serverless pooler cold-starts). Never retries forever;
 * permanent failures surface as-is after the attempt budget is spent.
 */
const TRANSIENT_PATTERN = /(P1001|P1008|P1017|P2024|P2018|ECONNRESET|ETIMEDOUT|EPIPE|pooler|socket closed|connection.*terminat|connection.*reset|502)/i;

export function isTransientError(err: unknown): boolean {
  return TRANSIENT_PATTERN.test((err as Error)?.message ?? '');
}

export interface RetryOptions {
  attempts?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  { attempts = 4, baseDelayMs = 250, maxDelayMs = 4000 }: RetryOptions = {},
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt >= attempts || !isTransientError(err)) throw err;
      const delay = Math.min(baseDelayMs * 2 ** (attempt - 1), maxDelayMs);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastErr;
}

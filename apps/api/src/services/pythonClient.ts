import axios from 'axios';
import { createHash } from 'crypto';
import { cacheGet, cacheSet } from '../db/redis';

const AI_SERVICE_URL = process.env.PYTHON_AI_URL || 'http://localhost:8000';

// Sprint 7 (Task 3B): cache the /predict result keyed by the normalized
// query so repeated/rephrased questions skip the Python round-trip.
const INTENT_CACHE_TTL_SECONDS = 300;

export interface PredictResponse {
  intent: string;
  confidence: number;
  secondary_intents: string[];
  embeddings: number[];
}

function intentCacheKey(query: string): string {
  const normalized = query.trim().toLowerCase();
  return `intent:${createHash('md5').update(normalized).digest('hex')}`;
}

export async function callPythonPredict(query: string, _studentContext: Record<string, any>): Promise<PredictResponse> {
  const key = intentCacheKey(query);

  const cached = await cacheGet(key);
  if (cached) {
    return JSON.parse(cached) as PredictResponse;
  }

  const response = await axios.post<PredictResponse>(
    `${AI_SERVICE_URL}/predict`,
    { query, student_context: _studentContext },
    { timeout: 90000 }
  );
  await cacheSet(key, JSON.stringify(response.data), INTENT_CACHE_TTL_SECONDS);
  return response.data;
}

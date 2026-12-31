import { describe, it, expect, beforeAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { getApp, needsCreds, authedHeaders, parseSse } from './helpers';

// AI-dependent suite: opt in explicitly (requires the AI service on :8000).
const needsAi = describe.skipIf(process.env.AI_TEST !== '1');

needsAi('recommendation pipeline', () => {
  let app: FastifyInstance;
  let headers: Record<string, string>;

  beforeAll(async () => {
    app = getApp();
    headers = await authedHeaders(app);
  });

  it('POST /api/recommend handles a STUDY_PLAN query end-to-end', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/recommend',
      payload: { query: 'Create a study plan for my weak subjects' },
      headers,
    });
    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.intent).toBe('STUDY_PLAN');
    expect(data.action).toBeTruthy();
    expect(Array.isArray(data.agents)).toBe(true);
    expect(Array.isArray(data.evidence)).toBe(true);
  });

  it('POST /api/recommend handles an ATTENDANCE query', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/recommend',
      payload: { query: 'How is my attendance doing?' },
      headers,
    });
    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.action).toBeTruthy();
  });

  it('recommendations persist to history after a recommendation', async () => {
    const before = await app.inject({ method: 'GET', url: '/api/recommendations?page=1&limit=100', headers });
    const beforeCount = JSON.parse(before.body).items.length;

    const rec = await app.inject({
      method: 'POST',
      url: '/api/recommend',
      payload: { query: 'Suggest resources for Data Structures' },
      headers,
    });
    expect(rec.statusCode).toBe(200);

    const after = await app.inject({ method: 'GET', url: '/api/recommendations?page=1&limit=100', headers });
    const afterCount = JSON.parse(after.body).items.length;
    expect(afterCount).toBeGreaterThanOrEqual(beforeCount + 1);
  });

  it('POST /api/recommend/stream emits intent -> agent -> recommendation', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/recommend/stream',
      payload: { query: 'Plan my week for the upcoming exams' },
      headers,
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/event-stream/);
    const events = parseSse(res.body);
    const types = events.map((e) => e.event);
    expect(types).toContain('intent');
    expect(types).toContain('agent');
    expect(types).toContain('recommendation');
  });

  it('rejects an empty query with 400', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/recommend',
      payload: { query: '   ' },
      headers,
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects unknown body fields with 400', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/recommend',
      payload: { query: 'How is my attendance?', studentId: 'spoof' },
      headers,
    });
    expect(res.statusCode).toBe(400);
  });
});

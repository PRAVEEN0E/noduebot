import { describe, it, expect, beforeAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { getApp, needsCreds, authedHeaders } from './helpers';

needsCreds('security', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = getApp();
  });

  it('unauthenticated requests are rejected with 401 and requestId', async () => {
    for (const url of ['/api/dashboard', '/api/subjects', '/api/subjects/anything', '/api/recommendations']) {
      const res = await app.inject({ method: 'GET', url });
      expect(res.statusCode).toBe(401);
      expect(JSON.parse(res.body).requestId).toBeTruthy();
    }
    const rec = await app.inject({ method: 'POST', url: '/api/recommend', payload: { query: 'x' } });
    expect(rec.statusCode).toBe(401);
  });

  it('a spoofed studentId in the query is rejected outright', async () => {
    const headers = await authedHeaders(app);
    const me = await app.inject({ method: 'GET', url: '/api/auth/me', headers });
    const myId = JSON.parse(me.body).id;
    const otherId = myId === '9d4abde6-6577-4a13-97cb-55eb373f6f89'
      ? 'a5ce31e1-f9f9-4c2c-98f3-835fbb100fca'
      : '9d4abde6-6577-4a13-97cb-55eb373f6f89';
    const res = await app.inject({
      method: 'GET',
      url: `/api/recommendations?studentId=${otherId}&page=1&limit=100`,
      headers,
    });
    // Unknown query fields are rejected by validation (400) — the
    // identity can never be influenced from the request.
    expect(res.statusCode).toBe(400);
  });

  it('rejects malformed subject ids gracefully', async () => {
    const headers = await authedHeaders(app);
    const res = await app.inject({
      method: 'GET',
      url: '/api/subjects/%00',
      headers,
    });
    expect([400, 401, 404]).toContain(res.statusCode);
  });

  it('sets security headers on responses', async () => {
    const res = await app.inject({ method: 'GET', url: '/health' });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['referrer-policy']).toBeTruthy();
    expect(res.headers['content-security-policy']).toBeTruthy();
    expect(res.headers['x-frame-options']).toBeTruthy();
    expect(res.headers['x-request-id']).toBeTruthy();
  });
});

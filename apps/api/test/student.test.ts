import { describe, it, expect, beforeAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { getApp, needsCreds, authedHeaders } from './helpers';

needsCreds('student data', () => {
  let app: FastifyInstance;
  let headers: Record<string, string>;
  let studentId: string;

  beforeAll(async () => {
    app = getApp();
    headers = await authedHeaders(app);
    const me = await app.inject({ method: 'GET', url: '/api/auth/me', headers });
    studentId = JSON.parse(me.body).id;
  });

  it('dashboard returns real subjects scoped to the JWT identity', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/dashboard', headers });
    expect(res.statusCode).toBe(200);
    const dash = JSON.parse(res.body);
    expect(dash.student.id).toBe(studentId);
    expect(Array.isArray(dash.subjects)).toBe(true);
    expect(dash.subjects.length).toBeGreaterThan(0);
    expect(dash.riskLevel).toMatch(/^(LOW|MEDIUM|HIGH)$/);
  });

  it('a studentId query parameter cannot override the JWT identity', async () => {
    const res = await app.inject({
      method: 'GET',
      url: `/api/dashboard?studentId=${studentId === '9d4abde6-6577-4a13-97cb-55eb373f6f89' ? 'a5ce31e1-f9f9-4c2c-98f3-835fbb100fca' : '9d4abde6-6577-4a13-97cb-55eb373f6f89'}`,
      headers,
    });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body).student.id).toBe(studentId);
  });

  it('subjects list returns the full mapped subject set (StudentSubject source)', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/subjects', headers });
    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.student.id).toBe(studentId);
    expect(data.subjects.length).toBeGreaterThan(0);
    for (const s of data.subjects) {
      expect(s.subjectId).toBeTruthy();
      expect(s.code).toBeTruthy();
      expect(s.name).toBeTruthy();
      expect(typeof s.dataAvailability).toBe('object');
    }
  });

  it('subject detail returns real evaluation data or explicit nulls', async () => {
    const list = await app.inject({ method: 'GET', url: '/api/subjects', headers });
    const first = JSON.parse(list.body).subjects[0];
    const res = await app.inject({ method: 'GET', url: `/api/subjects/${first.subjectId}`, headers });
    expect(res.statusCode).toBe(200);
    const detail = JSON.parse(res.body);
    expect(detail.subject.id).toBe(first.subjectId);
    if (detail.marks === null) {
      expect(detail.attendance).toBeNull();
      expect(detail.riskLevel).toBeNull();
    } else {
      expect(detail.marks).toHaveProperty('internalMarksTotal');
    }
  });

  it('history is scoped to the student and paginates', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/recommendations?page=1&limit=5',
      headers,
    });
    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(Array.isArray(data.items)).toBe(true);
    expect(data.page).toBe(1);
    expect(data.limit).toBe(5);
    expect(typeof data.hasMore).toBe('boolean');
    for (const item of data.items) {
      expect(item.studentId).toBe(studentId);
    }
  });

  it('invalid pagination parameters are rejected with 400', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/recommendations?limit=0',
      headers,
    });
    expect(res.statusCode).toBe(400);
    const res2 = await app.inject({
      method: 'GET',
      url: '/api/recommendations?limit=99999',
      headers,
    });
    expect(res2.statusCode).toBe(400);
  });
});

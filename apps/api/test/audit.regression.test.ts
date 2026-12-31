import { beforeAll, beforeEach, afterAll, describe, expect, it, vi } from 'vitest';
import { createHash } from 'crypto';

const mocks = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
  test: { findUnique: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), updateMany: vi.fn(), create: vi.fn() },
  question: { update: vi.fn() },
  logs: { findMany: vi.fn(), create: vi.fn() },
  subject: { findFirst: vi.fn() }, mapping: { findUnique: vi.fn() },
  getCache: vi.fn(), setCache: vi.fn(), post: vi.fn(), consume: vi.fn(), store: vi.fn(),
}));
vi.mock('../src/db/noduenest', () => ({ noDueNestDb: { user: mocks.user, subject: mocks.subject, studentSubject: mocks.mapping } }));
vi.mock('../src/db/noduebot', () => ({ noDueBotDb: {
  mockTest: mocks.test, mockQuestion: mocks.question, recommendationLog: mocks.logs,
  $transaction: (fn: any) => fn({ mockTest: mocks.test, mockQuestion: mocks.question }),
} }));
vi.mock('../src/services/cache', () => ({
  getCache: mocks.getCache, setCache: mocks.setCache, bustCache: vi.fn(), bustCachePrefix: vi.fn(),
  CacheKeys: { userProfile: (id: string) => `user:${id}`, quizHistory: (id: string) => `quiz:${id}`, dashboard: (id: string) => `dashboard:${id}`, recsPage: (...parts: unknown[]) => parts.join(':') },
}));
vi.mock('../src/db/redis', () => ({ redis: { del: vi.fn(), ping: vi.fn() }, rateLimit: vi.fn().mockResolvedValue(true), storeResetToken: mocks.store, consumeResetToken: mocks.consume }));
vi.mock('axios', () => ({ default: { post: mocks.post } }));

import { buildApp } from '../src/app';
import { toStudentContext } from '../src/routes/recommend';
import { score } from '../src/services/confidenceScorer';
import { runPlanningAgent } from '../src/agents/planningAgent';

let app: Awaited<ReturnType<typeof buildApp>>;
let headers: { authorization: string };
const user = { id: 'student-a', role: 'STUDENT', disabled: false, deletedAt: null, passwordHash: 'test-hash', email: 'student@example.invalid' };
const quiz = () => ({ id: 'quiz-1', studentId: user.id, submittedAt: null, createdAt: new Date(), totalQ: 1, questions: [{ id: 'q1', questionText: 'Question', options: ['a','b','c','d'], correctAnswer: 2, explanation: 'secret', topic: 'SQL', difficulty: 'EASY' }] });
beforeAll(async () => {
  process.env.LOG_LEVEL = 'silent';
  app = await buildApp();
  await app.ready();
  headers = { authorization: `Bearer ${app.jwt.sign({ studentId: user.id, credentialVersion: createHash('sha256').update(user.passwordHash).digest('hex') })}` };
});
afterAll(async () => { await app.close(); });
beforeEach(() => {
  vi.resetAllMocks();
  mocks.user.findUnique.mockResolvedValue(user);
  mocks.getCache.mockResolvedValue(null);
  mocks.test.findUnique.mockResolvedValue(quiz());
  mocks.test.updateMany.mockResolvedValue({ count: 1 });
  mocks.logs.findMany.mockResolvedValue([]);
  delete process.env.EMAIL_DELIVERY_URL;
  delete process.env.EMAIL_DELIVERY_TOKEN;
  delete process.env.PUBLIC_WEB_URL;
});

describe('audit security and workflow regressions', () => {
  it('requires a private production signing secret', async () => {
    const previous = process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';
    delete process.env.JWT_SECRET;
    try { await expect(buildApp()).rejects.toThrow('JWT_SECRET'); }
    finally {
      process.env.NODE_ENV = 'test';
      if (previous === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = previous;
    }
  });
  it('retains the allowed 127.0.0.1 CORS origin for streaming responses', async () => {
    const response = await app.inject({ method: 'POST', url: '/api/recommend/stream', headers: { ...headers, origin: 'http://127.0.0.1:5173' }, payload: { query: 'study plan' } });
    expect(response.headers['access-control-allow-origin']).toBe('http://127.0.0.1:5173');
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });
  it('fails closed when account validation is unavailable', async () => {
    mocks.user.findUnique.mockRejectedValue(new Error('offline'));
    expect((await app.inject({ url: '/api/auth/me', headers })).statusCode).toBe(503);
  });
  it('rejects disabled accounts immediately', async () => {
    mocks.user.findUnique.mockResolvedValue({ ...user, disabled: true });
    expect((await app.inject({ url: '/api/auth/me', headers })).statusCode).toBe(403);
  });
  it('invalidates sessions after a password change', async () => {
    mocks.user.findUnique.mockResolvedValue({ ...user, passwordHash: 'changed' });
    expect((await app.inject({ url: '/api/auth/me', headers })).statusCode).toBe(401);
  });
  it('hides the answer key until submission', async () => {
    const response = await app.inject({ url: '/api/quiz/quiz-1', headers });
    expect(response.statusCode).toBe(409);
    expect(response.body).not.toContain('correctAnswer');
  });
  it('rejects another student’s quiz', async () => {
    mocks.test.findUnique.mockResolvedValue({ ...quiz(), studentId: 'other' });
    expect((await app.inject({ url: '/api/quiz/quiz-1', headers })).statusCode).toBe(403);
  });
  it('rejects resubmission before changing any answers', async () => {
    mocks.test.findUnique.mockResolvedValue({ ...quiz(), submittedAt: new Date() });
    const response = await app.inject({ method: 'POST', url: '/api/quiz/submit', headers, payload: { mockTestId: 'quiz-1', answers: [] } });
    expect(response.statusCode).toBe(409);
    expect(mocks.question.update).not.toHaveBeenCalled();
  });
  it('losing a concurrent finalization claim does not modify answers', async () => {
    mocks.test.updateMany.mockResolvedValue({ count: 0 });
    const response = await app.inject({ method: 'POST', url: '/api/quiz/submit', headers, payload: { mockTestId: 'quiz-1', answers: [{ questionId: 'q1', answer: 2 }] } });
    expect(response.statusCode).toBe(409);
    expect(mocks.question.update).not.toHaveBeenCalled();
  });
  it('grades only after acquiring the conditional submission claim', async () => {
    const response = await app.inject({ method: 'POST', url: '/api/quiz/submit', headers, payload: { mockTestId: 'quiz-1', answers: [{ questionId: 'q1', answer: 2 }] } });
    expect(response.statusCode).toBe(200);
    expect(response.json().score).toBe(1);
    expect(mocks.test.updateMany.mock.calls[0][0].where.submittedAt).toBeNull();
    expect(mocks.question.update).toHaveBeenCalledOnce();
  });
  it('rejects duplicate question IDs', async () => {
    const response = await app.inject({ method: 'POST', url: '/api/quiz/submit', headers, payload: { mockTestId: 'quiz-1', answers: [{ questionId: 'q1', answer: 2 }, { questionId: 'q1', answer: 1 }] } });
    expect(response.statusCode).toBe(400);
  });
  it('keeps filtered history caches separate and excludes incomplete tests', async () => {
    mocks.test.findMany.mockResolvedValue([]);
    await app.inject({ url: `/api/quiz/history/${user.id}?subjectCode=A`, headers });
    await app.inject({ url: `/api/quiz/history/${user.id}?subjectCode=B`, headers });
    expect(mocks.getCache.mock.calls[0][0]).not.toBe(mocks.getCache.mock.calls[1][0]);
    expect(mocks.test.findMany.mock.calls[0][0].where.submittedAt).toEqual({ not: null });
  });
  it('forwards the chosen quiz size and difficulty', async () => {
    mocks.subject.findFirst.mockResolvedValue({ id: 'subject', name: 'Database', syllabusText: 'SQL' });
    mocks.mapping.findUnique.mockResolvedValue({});
    mocks.post.mockResolvedValue({ data: { questions: [] } });
    await app.inject({ method: 'POST', url: '/api/quiz/generate', headers, payload: { subjectCode: 'DB', count: 5, difficulty: 'hard' } });
    expect(mocks.post.mock.calls[0][1]).toMatchObject({ num_questions: 5, difficulty_mix: { EASY: 0, MEDIUM: 2, HARD: 3 } });
    expect(mocks.test.create).not.toHaveBeenCalled();
  });
  it('returns an honest unavailable response when recovery is unconfigured', async () => {
    const response = await app.inject({ method: 'POST', url: '/api/auth/reset-request', payload: { identifier: 'student' } });
    expect(response.statusCode).toBe(503);
  });
  it('delivers the reset token only to the configured mail adapter', async () => {
    process.env.EMAIL_DELIVERY_URL = 'https://mail.example.invalid/send';
    process.env.EMAIL_DELIVERY_TOKEN = 'test-delivery';
    process.env.PUBLIC_WEB_URL = 'https://app.example.invalid';
    mocks.user.findFirst.mockResolvedValue(user);
    mocks.post.mockResolvedValue({ status: 202 });
    const response = await app.inject({ method: 'POST', url: '/api/auth/reset-request', payload: { identifier: 'student' } });
    expect(response.statusCode).toBe(200);
    const text = mocks.post.mock.calls[0][1].text;
    const token = text.match(/token=([a-f0-9]+)/)[1];
    expect(response.body).not.toContain(token);
    expect(mocks.store.mock.calls[0][0]).toBe(`pwreset:${createHash('sha256').update(token).digest('hex')}`);
  });
  it('consumes reset tokens once before changing a password', async () => {
    mocks.consume.mockResolvedValueOnce(user.id).mockResolvedValueOnce(null);
    const request = { method: 'POST' as const, url: '/api/auth/reset', payload: { token: 'a'.repeat(64), newPassword: 'new-password' } };
    expect((await app.inject(request)).statusCode).toBe(200);
    expect((await app.inject(request)).statusCode).toBe(400);
    expect(mocks.user.update).toHaveBeenCalledOnce();
  });
  it('rejects invalid history cursors before querying history', async () => {
    expect((await app.inject({ url: '/api/recommendations?cursor=bad', headers })).statusCode).toBe(400);
    expect(mocks.logs.findMany).not.toHaveBeenCalled();
  });
  it('uses timestamp plus ID to avoid dropping equal-timestamp history', async () => {
    const cursor = Buffer.from(JSON.stringify({ at: '2026-01-01T00:00:00.000Z', id: 'last' })).toString('base64url');
    await app.inject({ url: `/api/recommendations?cursor=${cursor}`, headers });
    expect(mocks.logs.findMany.mock.calls[0][0].where.OR[1].id).toEqual({ lt: 'last' });
  });
  it('does not fabricate a document answer when the AI service fails', async () => {
    mocks.post.mockRejectedValue(new Error('offline'));
    const response = await app.inject({ method: 'POST', url: '/api/rag/query', headers, payload: { documentText: 'SQL content', query: 'Explain SQL' } });
    expect(response.statusCode).toBe(503);
    expect(response.json()).not.toHaveProperty('answer');
  });
});

describe('academic correctness regressions', () => {
  const academic: any = { student: { department: 'CS' }, subjects: [], attendance: [], assignments: [], marks: [
    { subject: 'Math', mark: 90, maxMark: 100, assessmentType: 'INTERNAL' },
    { subject: 'Math', mark: 45, maxMark: 50, assessmentType: 'CAT2' },
  ] };
  it('preserves the internal total instead of overwriting it with CAT marks', () => {
    expect(toStudentContext(academic, 'a').internalMarks.Math).toBe(90);
  });
  it('normalizes CAT-only marks to percentages', () => {
    expect(toStudentContext({ ...academic, marks: academic.marks.slice(1) }, 'a').internalMarks.Math).toBe(90);
  });
  it('assigns no confidence to empty output', () => {
    expect(score({ recommendations: [], conflicts: [], metadata: {} }, toStudentContext(academic, 'a'), ['GENERAL_QUERY'])).toBe(0);
  });
  it('keeps every task total within a one-hour daily budget', async () => {
    const context = toStudentContext({ ...academic, subjects: [{ name: 'Math', code: 'M', marks: { internalTotal: 90, cat1: 45, cat2: 45, attendancePercent: 90 }, dataAvailability: { marks: true, attendance: true }, assignmentStatus: 'SUBMITTED' }] }, 'a');
    const result = await runPlanningAgent({ ...context, query: '1 hour per day' });
    for (const day of result.metadata.studyPlan.days) {
      const total = day.tasks.reduce((sum: number, task: string) => sum + Number(task.match(/— (\d+) min$/)?.[1]), 0);
      expect(total).toBe(day.duration_minutes);
      expect(total).toBeLessThanOrEqual(60);
    }
  });
});

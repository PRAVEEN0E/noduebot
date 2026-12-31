import { describe, it, expect, beforeAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { getApp, needsCreds, authedHeaders, login, cookieHeader } from './helpers';

// Two-real-student personalization suite. Requires the AI service on :8000
// and two test students with different academic data:
//   TEST_STUDENT_IDENTIFIER / TEST_STUDENT_PASSWORD
//   TEST_STUDENT_B_IDENTIFIER / TEST_STUDENT_B_PASSWORD
const needsAi = describe.skipIf(process.env.AI_TEST !== '1');

const STUDENT_B_IDENTIFIER = process.env.TEST_STUDENT_B_IDENTIFIER;
const STUDENT_B_PASSWORD = process.env.TEST_STUDENT_B_PASSWORD;
const hasTwoStudents = !!STUDENT_B_IDENTIFIER && !!STUDENT_B_PASSWORD;

needsAi('adaptive study plan — two real students', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = getApp();
  });

  const planFor = async (headers: Record<string, string>) => {
    const res = await app.inject({
      method: 'POST',
      url: '/api/recommend',
      payload: { query: 'Give me a 7-day study plan' },
      headers,
    });
    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data.intent).toBe('STUDY_PLAN');
    expect(data.studyPlan).toBeTruthy();
    return data.studyPlan;
  };

  it('produces a fully populated adaptive plan for the primary student', async () => {
    const headers = await authedHeaders(app);
    const plan = await planFor(headers);
    expect(plan.duration_days).toBe(7);
    expect(plan.days.length).toBeGreaterThanOrEqual(7);
    expect(plan.priorities.length).toBeGreaterThan(0);
    expect(plan.studentProfile.signalsUsed.length).toBeGreaterThan(0);
    expect(plan.confidence.value).toBeGreaterThan(0);
    expect(plan.confidence.value).toBeLessThanOrEqual(1);
    // every priority carries per-signal evidence, an allocation and a level
    for (const p of plan.priorities) {
      expect(p.priorityScore).toBeGreaterThan(0);
      expect(p.allocatedMinutesPerDay).toBeGreaterThan(0);
      expect(p.evidence.length).toBeGreaterThan(0);
      expect(['HIGH', 'MEDIUM', 'LOW']).toContain(p.priorityLevel);
    }
    // daily tasks never exceed the stated/assumed daily time
    const dailyMinutes = plan.daily_hours * 60;
    for (const day of plan.days) {
      expect(day.duration_minutes).toBeLessThanOrEqual(dailyMinutes);
      expect(day.tasks.length).toBeGreaterThan(0);
      expect(day.expectedOutcome).toBeTruthy();
    }
  });

  it.skipIf(!hasTwoStudents)('produces a DIFFERENT plan for a second real student on the same query', async () => {
    const headersA = await authedHeaders(app);
    const resB = await login(app, STUDENT_B_IDENTIFIER!, STUDENT_B_PASSWORD!);
    if (resB.statusCode !== 200) console.log('B login body:', resB.body.slice(0, 300));
    expect(resB.statusCode).toBe(200);
    const headersB = { cookie: cookieHeader(resB) };

    const planA = await planFor(headersA);
    const planB = await planFor(headersB);

    // different student contexts must yield different priorities/allocations
    const sigA = planA.priorities.map((p: any) => `${p.code}:${p.priorityScore}`).join('|');
    const sigB = planB.priorities.map((p: any) => `${p.code}:${p.priorityScore}`).join('|');
    expect(sigA).not.toBe(sigB);

    const allocA = planA.priorities.map((p: any) => `${p.code}:${p.allocatedMinutesPerDay}`).join('|');
    const allocB = planB.priorities.map((p: any) => `${p.code}:${p.allocatedMinutesPerDay}`).join('|');
    expect(allocA).not.toBe(allocB);

    expect(JSON.stringify(planA.days)).not.toBe(JSON.stringify(planB.days));
  });
});
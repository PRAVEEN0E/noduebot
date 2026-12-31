import { describe, it, expect, beforeAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { AUTH_COOKIE_NAME } from '../src/constants';

// Test fixtures come from the environment — never from committed code.
// Run with:
//   $env:TEST_STUDENT_IDENTIFIER="arjun.mehta@college.edu"
//   $env:TEST_STUDENT_PASSWORD="Arjun@2026"
const IDENTIFIER = process.env.TEST_STUDENT_IDENTIFIER;
const PASSWORD = process.env.TEST_STUDENT_PASSWORD;

export const needsCreds = describe.skipIf(!IDENTIFIER || !PASSWORD);

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp();
  await app.ready();
});

export function getApp(): FastifyInstance {
  return app;
}

export function creds(): { identifier: string; password: string } {
  return { identifier: IDENTIFIER!, password: PASSWORD! };
}

export async function login(
  app: FastifyInstance,
  identifier = IDENTIFIER,
  password = PASSWORD,
) {
  const res = await app.inject({
    method: 'POST',
    url: '/api/auth/login',
    payload: { identifier, password },
  });
  return res;
}

export function setCookieRaw(res: { headers: Record<string, any> }): string {
  const header = res.headers['set-cookie'];
  if (Array.isArray(header)) return header[0];
  return String(header ?? '');
}

export function cookieHeader(res: { headers: Record<string, any> }): string {
  const raw = setCookieRaw(res);
  const value = raw.split(';')[0];
  if (!value.startsWith(`${AUTH_COOKIE_NAME}=`)) {
    throw new Error('Login response did not set the session cookie');
  }
  return value;
}

export async function authedHeaders(app: FastifyInstance): Promise<Record<string, string>> {
  const res = await login(app);
  if (res.statusCode !== 200) throw new Error(`Test login failed: ${res.statusCode} ${res.body}`);
  return { cookie: cookieHeader(res) };
}

export function parseSse(body: string): { event: string; data: string }[] {
  const events: { event: string; data: string }[] = [];
  let current: { event: string; data: string } | null = null;
  for (const line of body.split('\n')) {
    if (line.startsWith('event:')) {
      current = { event: line.slice(6).trim(), data: '' };
    } else if (line.startsWith('data:') && current) {
      current.data += line.slice(5).trim();
    } else if (line.trim() === '' && current) {
      events.push(current);
      current = null;
    }
  }
  return events;
}

export async function aiIsUp(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch('http://localhost:8000/health', { signal: controller.signal });
    clearTimeout(timer);
    return res.ok;
  } catch {
    return false;
  }
}

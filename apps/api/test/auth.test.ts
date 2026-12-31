import { describe, it, expect, beforeAll } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/app';
import { AUTH_COOKIE_NAME } from '../src/constants';
import { needsCreds, creds, login, cookieHeader, setCookieRaw, authedHeaders, getApp } from './helpers';

needsCreds('auth', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = getApp();
  });

  it('login succeeds with an email identifier', async () => {
    const res = await login(app);
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.token).toBeUndefined(); // JWT is cookie-only now
    expect(body.student.id).toBeTruthy();
    expect(body.student.registerNumber).toBeTruthy();
    const cookie = cookieHeader(res);
    expect(cookie).toMatch(/^edufusion_token=/);
    // httpOnly + sameSite + path attributes must be present
    const raw = setCookieRaw(res);
    expect(raw).toMatch(/HttpOnly/i);
    expect(raw).toMatch(/SameSite=lax/i);
    expect(raw).toMatch(/Max-Age=86400/i);
  });

  it('login succeeds with a register-number identifier', async () => {
    const first = await login(app);
    const reg = JSON.parse(first.body).student.registerNumber as string;
    expect(reg).toBeTruthy();
    const res = await login(app, reg);
    expect(res.statusCode).toBe(200);
  });

  it('rejects an invalid password without revealing account details', async () => {
    const res = await login(app, creds().identifier, 'definitely-wrong-password');
    expect(res.statusCode).toBe(401);
    expect(JSON.parse(res.body).error).toBe('Invalid credentials');
  });

  it('rejects an unknown account with the same safe message', async () => {
    const res = await login(app, 'no.such.student@nowhere.invalid', 'whatever');
    expect(res.statusCode).toBe(401);
    expect(JSON.parse(res.body).error).toBe('Invalid credentials');
  });

  it('rejects malformed login bodies with 400', async () => {
    const noPassword = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { identifier: creds().identifier },
    });
    expect(noPassword.statusCode).toBe(400);

    const noId = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { password: 'x' },
    });
    expect(noId.statusCode).toBe(400);

    const extraProps = await app.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: { identifier: creds().identifier, password: 'x', studentId: 'spoof' },
    });
    expect(extraProps.statusCode).toBe(400);
  });

  it('GET /api/auth/me returns the authenticated profile via cookie', async () => {
    const headers = await authedHeaders(app);
    const res = await app.inject({ method: 'GET', url: '/api/auth/me', headers });
    expect(res.statusCode).toBe(200);
    const me = JSON.parse(res.body);
    expect(me.id).toBeTruthy();
    expect(me.passwordHash).toBeUndefined();
  });

  it('GET /api/auth/me without a session is 401', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/auth/me' });
    expect(res.statusCode).toBe(401);
  });

  it('logout clears the session cookie', async () => {
    const headers = await authedHeaders(app);
    const res = await app.inject({ method: 'POST', url: '/api/auth/logout', headers });
    expect(res.statusCode).toBe(200);
    const raw = setCookieRaw(res);
    expect(raw).toMatch(new RegExp(`${AUTH_COOKIE_NAME}=`));
    expect(raw).toMatch(/Max-Age=0/);
    // the cleared cookie must no longer authenticate
    const cleared = { cookie: raw.split(';')[0] };
    const me = await app.inject({ method: 'GET', url: '/api/auth/me', headers: cleared });
    expect(me.statusCode).toBe(401);
  });

  it('password reset request is safe and uninformative', async () => {
    const known = await app.inject({
      method: 'POST',
      url: '/api/auth/reset-request',
      payload: { identifier: creds().identifier },
    });
    expect(known.statusCode).toBe(200);
    expect(JSON.parse(known.body).message).toMatch(/If that account exists/);

    const unknown = await app.inject({
      method: 'POST',
      url: '/api/auth/reset-request',
      payload: { identifier: 'ghost@nowhere.invalid' },
    });
    expect(unknown.statusCode).toBe(200);
    expect(unknown.body).toBe(known.body); // identical response
  });
});

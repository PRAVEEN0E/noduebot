import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { noDueNestDb } from '../db/noduenest';
import { redis, storeResetToken, consumeResetToken } from '../db/redis';
import axios from 'axios';
import { rateLimit } from '../db/redis';
import { authenticateStudent } from '../middleware/auth';
import { AUTH_COOKIE_NAME, JWT_EXPIRES_SECONDS } from '../constants';
import { getCache, setCache, bustCache, CacheKeys } from '../services/cache';

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MINUTES = 15;
const LOGIN_IP_LIMIT = 10; // per minute per IP (Redis)
const LOGIN_IP_WINDOW_SECONDS = 60;
const RESET_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes, one-time use
const RESET_REQUEST_LIMIT = 5; // per hour per IP
const RESET_REQUEST_WINDOW_SECONDS = 3600;

function normalizeIdentifier(identifier: string): { email?: string; registerNumber?: string } {
  const trimmed = identifier.trim();
  if (!trimmed) return {};
  // An identifier containing '@' is an email (case-insensitive); otherwise a register number.
  if (trimmed.includes('@')) {
    return { email: trimmed.toLowerCase() };
  }
  return { registerNumber: trimmed };
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function setAuthCookie(reply: FastifyReply, token: string): void {
  reply.setCookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE !== 'false' && process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: JWT_EXPIRES_SECONDS,
  });
}

function clearAuthCookie(reply: FastifyReply): void {
  reply.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
}

const loginBodySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    identifier: { type: 'string', minLength: 1, maxLength: 200 },
    email: { type: 'string', minLength: 1, maxLength: 200 },
    registerNumber: { type: 'string', minLength: 1, maxLength: 200 },
    password: { type: 'string', minLength: 1, maxLength: 200 },
  },
  oneOf: [
    { required: ['identifier'] },
    { required: ['email'] },
    { required: ['registerNumber'] },
  ],
};

const resetRequestBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['identifier'],
  properties: {
    identifier: { type: 'string', minLength: 1, maxLength: 200 },
  },
};

const resetBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['token', 'newPassword'],
  properties: {
    token: { type: 'string', minLength: 32, maxLength: 200 },
    newPassword: { type: 'string', minLength: 8, maxLength: 200 },
  },
};

/**
 * Student authentication routes.
 * SOURCE: NoDueNest Student DB (DB-1) — User model (source of truth).
 * DB-2 / NoDueBot is NEVER used for authentication.
 *
 * Session: the JWT is delivered ONLY as an httpOnly cookie (not exposed
 * to JavaScript). The Authorization header remains accepted so non-browser
 * clients and the test suite can authenticate explicitly.
 */
export default async function authRoutes(fastify: FastifyInstance) {
  fastify.log.info('AUTH DATABASE: noduenest (DB-1)');
  fastify.log.info('AUTH MODEL: User');
  fastify.log.info('AUTH LOOKUP: email / registerNumber');

  /**
   * POST /api/auth/login
   * Authenticate student by registerNumber OR email + password.
   * Sets an httpOnly cookie; IP rate-limited via Redis (account lockout
   * for 5 failed attempts / 15 minutes is preserved below).
   */
  fastify.post('/api/auth/login', {
    schema: { body: loginBodySchema },
  }, async (
    req: FastifyRequest<{ Body: { identifier?: string; email?: string; registerNumber?: string; password?: string } }>,
    reply: FastifyReply,
  ) => {
    if (process.env.NODE_ENV !== 'test') {
      const allowed = await rateLimit(`login:ip:${req.ip}`, LOGIN_IP_LIMIT, LOGIN_IP_WINDOW_SECONDS);
      if (!allowed) {
        return reply.code(429).send({ error: 'Too many login attempts. Please try again later.', requestId: req.id });
      }
    }

    const { identifier, email, registerNumber, password } = req.body ?? {};

    const normalized = identifier ? normalizeIdentifier(identifier)
      : email ? { email: email.trim().toLowerCase() }
      : registerNumber ? { registerNumber: registerNumber.trim() }
      : {};

    if (!normalized.email && !normalized.registerNumber) {
      return reply.code(400).send({ error: 'email or registerNumber is required', requestId: req.id });
    }
    if (!password) {
      return reply.code(400).send({ error: 'password is required', requestId: req.id });
    }

    // DB-1: Look up by email OR registerNumber (with case-insensitive registerNumber fallback)
    const student = await noDueNestDb.user.findFirst({
      where: {
        OR: [
          normalized.email ? { email: normalized.email } : undefined,
          normalized.registerNumber ? { registerNumber: normalized.registerNumber } : undefined,
          normalized.registerNumber ? { registerNumber: { equals: normalized.registerNumber, mode: 'insensitive' } } : undefined,
        ].filter(Boolean) as any,
      },
      select: {
        id: true,
        name: true,
        email: true,
        registerNumber: true,
        department: true,
        passwordHash: true,
        role: true,
        disabled: true,
        deletedAt: true,
        failedLoginCount: true,
        lockedUntil: true,
        collegeId: true,
      },
    });

    // Safe error: never reveal whether an account exists.
    if (!student) {
      return reply.code(401).send({ error: 'Invalid credentials', requestId: req.id });
    }

    // Disabled account check
    if (student.disabled || student.deletedAt) {
      return reply.code(403).send({ error: 'Account disabled', requestId: req.id });
    }

    // Lockout check
    if (student.lockedUntil && student.lockedUntil > new Date()) {
      const mins = Math.ceil((student.lockedUntil.getTime() - Date.now()) / 60000);
      return reply.code(403).send({ error: `Account locked. Try again in ${mins} minute(s).`, requestId: req.id });
    }

    // Only students may log in to the student app
    if (student.role !== 'STUDENT') {
      return reply.code(403).send({ error: 'Not a student account', requestId: req.id });
    }

    // Verify password against the bcrypt hash stored in DB-1.
    // Never overwrite, never compare plaintext, no fallback accounts.
    const valid = student.passwordHash
      ? await bcrypt.compare(password, student.passwordHash)
      : false;
    if (!valid) {
      const failedCount = (student.failedLoginCount ?? 0) + 1;
      const lockUntil = failedCount >= MAX_FAILED_LOGINS ? new Date(Date.now() + LOCKOUT_MINUTES * 60000) : null;
      await noDueNestDb.user.update({
        where: { id: student.id },
        data: { failedLoginCount: failedCount, lockedUntil: lockUntil },
      });
      return reply.code(401).send({ error: 'Invalid credentials', requestId: req.id });
    }

    // Success: reset failure state, record login
    await noDueNestDb.user.update({
      where: { id: student.id },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
    });

    // Issue JWT — identity comes exclusively from the DB-1 user record.
    const token = fastify.jwt.sign({
      userId: student.id,
      studentId: student.id,
      email: student.email,
      name: student.name,
      role: student.role,
      registerNumber: student.registerNumber,
      collegeId: student.collegeId,
      credentialVersion: sha256(student.passwordHash || ''),
    }, { expiresIn: JWT_EXPIRES_SECONDS });

    setAuthCookie(reply, token);

    const studentProfile = {
      id: student.id,
      name: student.name,
      email: student.email,
      registerNumber: student.registerNumber,
      department: student.department,
      role: student.role,
      collegeId: student.collegeId,
    };

    // Pre-warm cache for instant subsequent requests
    await setCache(CacheKeys.userProfile(student.id), studentProfile, 600);

    return {
      student: studentProfile,
    };
  });

  /**
   * GET /api/auth/me
   * Return authenticated student profile from DB-1 (cookie or Bearer token).
   * Cached in Redis for 10 minutes to eliminate transatlantic DB round-trip on every page load.
   */
  fastify.get('/api/auth/me', {
    preHandler: [authenticateStudent],
  }, async (req: FastifyRequest, reply: FastifyReply) => {
    if (!req.student) {
      return reply.code(401).send({ error: 'Not authenticated', requestId: req.id });
    }

    const cached = await getCache<any>(CacheKeys.userProfile(req.student.studentId));
    if (cached) {
      reply.header('X-Cache', 'HIT');
      return cached;
    }

    const student = await noDueNestDb.user.findUnique({
      where: { id: req.student.studentId },
      select: { id: true, name: true, email: true, registerNumber: true, department: true, role: true, collegeId: true },
    });

    if (!student) {
      return reply.code(404).send({ error: 'Student not found', requestId: req.id });
    }

    await setCache(CacheKeys.userProfile(student.id), student, 600);
    reply.header('X-Cache', 'MISS');
    return student;
  });

  /**
   * POST /api/auth/logout
   * Clears the httpOnly session cookie and busts cached user profile.
   */
  fastify.post('/api/auth/logout', async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      const cookieToken = req.cookies?.[AUTH_COOKIE_NAME];
      if (cookieToken) {
        const decoded = fastify.jwt.decode<{ studentId?: string }>(cookieToken);
        if (decoded?.studentId) {
          await bustCache(CacheKeys.userProfile(decoded.studentId), `auth:status:${decoded.studentId}`);
        }
      }
    } catch {
      // non-fatal
    }
    clearAuthCookie(reply);
    return { ok: true };
  });

  /**
   * POST /api/auth/reset-request
   * Requests a password reset. Always returns the same safe message —
   * account existence is never revealed. Tokens live in Redis (15 min,
   * one-time use) and are rate-limited per IP.
   *
   * Delivery uses the configured authenticated email adapter. Recovery
   * is unavailable without it; raw reset tokens are never logged.
   */
  fastify.post('/api/auth/reset-request', {
    schema: { body: resetRequestBodySchema },
  }, async (req: FastifyRequest<{ Body: { identifier: string } }>, reply: FastifyReply) => {
    const deliveryUrl = process.env.EMAIL_DELIVERY_URL;
    const publicOrigin = process.env.PUBLIC_WEB_URL;
    if (!deliveryUrl || !publicOrigin || !process.env.EMAIL_DELIVERY_TOKEN) {
      return reply.code(503).send({ error: 'Password recovery is not configured. Contact your administrator.' });
    }
    if (process.env.NODE_ENV !== 'test') {
      const allowed = await rateLimit(`reset-request:ip:${req.ip}`, RESET_REQUEST_LIMIT, RESET_REQUEST_WINDOW_SECONDS);
      if (!allowed) {
        return reply.code(429).send({ error: 'Too many reset requests. Please try again later.', requestId: req.id });
      }
    }

    const { identifier } = req.body;
    const normalized = normalizeIdentifier(identifier);

    const student = normalized.email || normalized.registerNumber
      ? await noDueNestDb.user.findFirst({
          where: {
            OR: [
              normalized.email ? { email: normalized.email } : undefined,
              normalized.registerNumber ? { registerNumber: { equals: normalized.registerNumber, mode: 'insensitive' } } : undefined,
            ].filter(Boolean) as any,
          },
          select: { id: true, email: true, disabled: true, deletedAt: true },
        })
      : null;

    if (student && !student.disabled && !student.deletedAt) {
      const token = randomBytes(32).toString('hex');
      const key = `pwreset:${sha256(token)}`;
      try {
        await storeResetToken(key, student.id, RESET_TOKEN_TTL_SECONDS);
        const resetUrl = new URL('/reset-password', publicOrigin);
        resetUrl.hash = new URLSearchParams({ token }).toString();
        await axios.post(deliveryUrl, {
          to: student.email, subject: 'Reset your password',
          text: `Reset your password within 15 minutes: ${resetUrl.toString()}`,
        }, { headers: { Authorization: `Bearer ${process.env.EMAIL_DELIVERY_TOKEN}` }, timeout: 10000 });
      } catch {
        await redis.del(key).catch(() => undefined);
        // Keep the public response independent of account existence.
        req.log.error('Password reset delivery failed');
      }
    }

    // Identical response whether or not the account exists.
    return {
      message: 'If the account is eligible, you will receive a reset link. If it does not arrive, contact your administrator.',
    };
  });

  /**
   * POST /api/auth/reset
   * Consumes a one-time reset token and sets a new bcrypt-hashed password.
   */
  fastify.post('/api/auth/reset', {
    schema: { body: resetBodySchema },
  }, async (req: FastifyRequest<{ Body: { token: string; newPassword: string } }>, reply: FastifyReply) => {
    const { token, newPassword } = req.body;
    const key = `pwreset:${sha256(token)}`;

    const studentId = await consumeResetToken(key);
    if (!studentId) {
      return reply.code(400).send({ error: 'Invalid or expired reset token', requestId: req.id });
    }

    const student = await noDueNestDb.user.findUnique({
      where: { id: studentId },
      select: { id: true, disabled: true, deletedAt: true },
    });
    if (!student || student.disabled || student.deletedAt) {
      return reply.code(400).send({ error: 'Invalid or expired reset token', requestId: req.id });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await noDueNestDb.user.update({
      where: { id: student.id },
      data: { passwordHash, failedLoginCount: 0, lockedUntil: null },
    });
    // One-time use: invalidate immediately.
    await redis.del(key);

    return { message: 'Password updated. You can now log in.' };
  });
}

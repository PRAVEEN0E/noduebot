import { FastifyRequest, FastifyReply } from 'fastify';
import { noDueNestDb } from '../db/noduenest';
import { AUTH_COOKIE_NAME } from '../constants';
import { createHash } from 'crypto';

export interface StudentJWTPayload {
  userId: string;
  studentId: string;
  email: string;
  name: string;
  role: string;
  registerNumber?: string | null;
  collegeId?: string | null;
  credentialVersion?: string;
}

declare module 'fastify' {
  interface FastifyRequest {
    student?: StudentJWTPayload;
  }
}

/**
 * Authentication middleware — extracts student identity from the JWT.
 * Preferred source: the httpOnly session cookie set at login. Fallback:
 * the Authorization Bearer header (non-browser clients / tests).
 * The studentId is NEVER taken from body/query/params; it comes
 * exclusively from the token. SOURCE: JWT issued against DB-1 (NoDueNest).
 */
export async function authenticateStudent(request: FastifyRequest, reply: FastifyReply) {
  try {
    const cookieToken = request.cookies?.[AUTH_COOKIE_NAME];
    const headerToken = request.headers.authorization?.replace('Bearer ', '');
    const token = cookieToken || headerToken;
    if (!token) {
      return reply.code(401).send({ error: 'Authentication required', requestId: request.id });
    }

    const decoded = request.server.jwt.verify<StudentJWTPayload>(token);
    if (!decoded?.studentId) {
      return reply.code(401).send({ error: 'Invalid token', requestId: request.id });
    }

    // Account revocation and password changes take effect on the next request.
    let user;
    try {
      user = await noDueNestDb.user.findUnique({
        where: { id: decoded.studentId },
        select: { id: true, disabled: true, deletedAt: true, role: true, passwordHash: true },
      });
    } catch {
      request.log.warn('Account validation unavailable');
      return reply.code(503).send({ error: 'Account validation temporarily unavailable', requestId: request.id });
    }

    if (!user || user.deletedAt) {
      return reply.code(401).send({ error: 'Account no longer exists', requestId: request.id });
    }
    if (user.disabled || user.role !== 'STUDENT') {
      return reply.code(403).send({ error: 'Account disabled', requestId: request.id });
    }
    const version = createHash('sha256').update(user.passwordHash || '').digest('hex');
    if (decoded.credentialVersion !== version) {
      return reply.code(401).send({ error: 'Session expired. Please log in again.', requestId: request.id });
    }

    request.student = decoded;
  } catch (err) {
    return reply.code(401).send({ error: 'Invalid or expired token', requestId: request.id });
  }
}

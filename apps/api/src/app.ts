import 'dotenv/config';
import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import { randomUUID, randomBytes } from 'crypto';
import { noDueNestDb } from './db/noduenest';
import { noDueBotDb } from './db/noduebot';
import { redis } from './db/redis';
import authRoutes from './routes/auth';
import recommendRoute from './routes/recommend';
import dashboardRoute from './routes/dashboard';
import recommendationsRoute from './routes/recommendations';
import subjectsRoute from './routes/subjects';
import studentContextRoute from './routes/studentContext';
import quizRoute from './routes/quiz';
import ragRoutes from './routes/rag';
import { JWT_EXPIRES_SECONDS } from './constants';

const isProduction = process.env.NODE_ENV === 'production';
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
const apiOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

const LOG_REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.body.password',
  'req.body.newPassword',
  'req.body.token',
];

function isTransientDbError(err: unknown): boolean {
  const msg = (err as Error).message ?? '';
  return /(P1001|P1008|P1017|P2024|P2018|ECONNRESET|ETIMEDOUT|EPIPE|pooler|socket closed|connection.*terminat|connection.*reset|502)/i.test(msg);
}

export async function buildApp(): Promise<FastifyInstance> {
  const configuredSecret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' && (!configuredSecret || configuredSecret.length < 32)) {
    throw new Error('JWT_SECRET must contain at least 32 characters in production');
  }
  const fastify = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      redact: { paths: LOG_REDACT_PATHS, censor: '[REDACTED]' },
    },
    genReqId: (req) => (req.headers['x-request-id'] as string) || randomUUID(),
    // additionalProperties: false must REJECT unknown fields, not strip
    // them silently (Fastify's default ajv config removes extra properties).
    ajv: {
      customOptions: {
        coerceTypes: true,
        useDefaults: true,
        removeAdditional: false,
        allErrors: true,
      },
    },
  });

  // Request ID plumbing + structured request logging
  fastify.addHook('onRequest', async (req, reply) => {
    reply.header('x-request-id', req.id);
  });

  // Fastify v5's built-in urlencoded parser throws on empty bodies
  // (e.g. `Content-Type: application/x-www-form-urlencoded` with no
  // body, which some clients send on body-less POSTs), causing a 500.
  // Parse form bodies safely instead.
  fastify.addContentTypeParser('application/x-www-form-urlencoded', { parseAs: 'string' }, (_req, body, done) => {
    try {
      const text = typeof body === 'string' ? body : body.toString('utf8');
      done(null, text ? Object.fromEntries(new URLSearchParams(text)) : {});
    } catch (err) {
      done(err as Error, undefined);
    }
  });
  fastify.addHook('onResponse', async (req, reply) => {
    req.log.info({
      requestId: req.id,
      method: req.method,
      url: req.url,
      route: req.routeOptions?.url ?? null,
      statusCode: reply.statusCode,
      durationMs: reply.elapsedTime,
    });
  });

  // Consistent error structure: { error, message, requestId }
  fastify.setErrorHandler((err, req, reply) => {
    const validationCode = (err as any).code;
    const isValidation = validationCode === 'FST_ERR_VALIDATION' || validationCode?.startsWith?.('FST_ERR_VALIDATION');
    if (isValidation) {
      return reply.code(400).send({
        error: 'Validation failed',
        message: (err as Error).message,
        requestId: req.id,
      });
    }
    const statusCode = (err as { statusCode?: number }).statusCode;
    if (statusCode && statusCode >= 400 && statusCode < 500) {
      return reply.code(statusCode).send({ error: 'Invalid request', message: (err as Error).message, requestId: req.id });
    }
    if (isTransientDbError(err)) {
      req.log.error({ requestId: req.id, err }, 'Transient database error');
      return reply.code(503).send({
        error: 'Service temporarily unavailable',
        message: 'The database is temporarily unavailable. Please retry.',
        requestId: req.id,
      });
    }
    req.log.error({ requestId: req.id, err }, 'Unhandled error');
    return reply.code(500).send({
      error: 'Internal server error',
      message: 'An unexpected error occurred.',
      requestId: req.id,
    });
  });

  // CORS — explicit origin + credentials (cookies require this; never wildcard)
  await fastify.register(cors, {
    origin: (origin, cb) => {
      // Allow requests with no origin (mobile apps, curl, etc.)
      if (!origin) return cb(null, true);
      const allowed = [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        corsOrigin,
      ];
      if (allowed.includes(origin)) {
        cb(null, true);
      } else {
        cb(new Error('Not allowed by CORS'), false);
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
  });

  // Security headers (CSP kept permissive enough for the React SPA + SSE)
  await fastify.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'", apiOrigin, 'ws:', 'wss:'],
      },
    },
    hsts: isProduction ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'no-referrer' },
    frameguard: { action: 'deny' },
  });

  await fastify.register(cookie);

  await fastify.register(jwt, {
    secret: configuredSecret || randomBytes(48).toString('hex'),
    sign: { expiresIn: JWT_EXPIRES_SECONDS },
  });

  // Basic health check
  fastify.get('/health', async () => {
    return { status: 'ok', service: 'api', version: '3.0.0' };
  });

  // DB-1 health check (NoDueNest Student DB)
  fastify.get('/health/db/noduenest', async () => {
    try {
      await noDueNestDb.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'noduenest', type: 'student' };
    } catch (err) {
      return { status: 'error', database: 'noduenest', error: (err as Error).message };
    }
  });

  // DB-2 health check (NoDueBot AI DB)
  fastify.get('/health/db/noduebot', async () => {
    try {
      await noDueBotDb.$queryRaw`SELECT 1`;
      return { status: 'ok', database: 'noduebot', type: 'ai' };
    } catch (err) {
      return { status: 'error', database: 'noduebot', error: (err as Error).message };
    }
  });

  // Redis health check
  fastify.get('/health/redis', async () => {
    try {
      await redis.ping();
      return { status: 'ok', service: 'redis' };
    } catch (err) {
      return { status: 'error', service: 'redis', error: (err as Error).message };
    }
  });

  await fastify.register(authRoutes);
  await fastify.register(recommendRoute);
  await fastify.register(dashboardRoute);
  await fastify.register(recommendationsRoute);
  await fastify.register(subjectsRoute);
  await fastify.register(studentContextRoute);
  await fastify.register(quizRoute);
  await fastify.register(ragRoutes);

  return fastify;
}

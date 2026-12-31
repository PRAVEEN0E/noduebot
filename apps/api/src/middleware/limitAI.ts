import { FastifyReply, FastifyRequest } from 'fastify';
import { rateLimit } from '../db/redis';

export async function limitAI(req: FastifyRequest, reply: FastifyReply) {
  if (process.env.NODE_ENV === 'test') return;
  if (!await rateLimit(`ai:${req.student!.studentId}`, 12, 60)) {
    return reply.code(429).send({ error: 'Too many AI requests. Please wait a minute.' });
  }
}

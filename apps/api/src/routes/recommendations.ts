import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { noDueNestDb } from '../db/noduenest';
import { noDueBotDb } from '../db/noduebot';
import { getCache, setCache, CacheKeys } from '../services/cache';
import { authenticateStudent } from '../middleware/auth';
import type { HistoryPageResponse } from '../../../../packages/shared/src';

const querystringSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    page: { type: 'integer', minimum: 1, maximum: 100000, default: 1 },
    limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
    cursor: { type: 'string', minLength: 1, maxLength: 500 },
  },
};

export default async function recommendationsRoute(fastify: FastifyInstance) {
  /**
   * GET /api/recommendations?page=&limit=&cursor=
   * Paginated AI recommendation history scoped to the authenticated
   * student (JWT). A studentId in the query string is ignored.
   * Cursor encodes createdAt and id, preserving timestamp ties.
   */
  fastify.get(
    '/api/recommendations',
    {
      preHandler: [authenticateStudent],
      schema: { querystring: querystringSchema },
    },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const start = Date.now();
      const { page = 1, limit = 10, cursor } = req.query as { page?: number; limit?: number; cursor?: string };
      const studentId = req.student!.studentId;
      const skip = (page - 1) * limit;
      let after: { at: string; id: string } | undefined;
      if (cursor) {
        try {
          after = JSON.parse(Buffer.from(cursor, 'base64url').toString());
          if (!after || typeof after.at !== 'string' || !Number.isFinite(Date.parse(after.at)) || typeof after.id !== 'string' || !after.id) throw new Error();
        } catch { return reply.code(400).send({ error: 'Invalid history cursor' }); }
      }

      const cacheKey = CacheKeys.recsPage(studentId, page, limit, cursor);
      const cached = await getCache<HistoryPageResponse>(cacheKey);
      if (cached) {
        reply.header('X-Cache', 'HIT');
        reply.header('X-Response-Time', `${Date.now() - start}ms`);
        return cached;
      }

      const student = await noDueNestDb.user.findUnique({ where: { id: studentId } });
      if (!student) return reply.code(404).send({ error: 'Student not found', requestId: req.id });

      const where = after
        ? { studentId: student.id, OR: [{ createdAt: { lt: new Date(after.at) } }, { createdAt: new Date(after.at), id: { lt: after.id } }] }
        : { studentId: student.id };

      const logs = await noDueBotDb.recommendationLog.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: limit + 1,
        skip: cursor ? undefined : skip,
      });

      const items = logs.slice(0, limit);
      const last = items[items.length - 1];
      const result: HistoryPageResponse = {
        items: items as unknown as HistoryPageResponse['items'],
        page,
        limit,
        hasMore: logs.length > limit,
        nextCursor: logs.length > limit ? Buffer.from(JSON.stringify({ at: last.createdAt.toISOString(), id: last.id })).toString('base64url') : null,
      };

      await setCache(cacheKey, result, 30);
      reply.header('X-Cache', 'MISS');
      reply.header('X-Response-Time', `${Date.now() - start}ms`);
      return result;
    },
  );
}

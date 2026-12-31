import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { noDueNestDb } from '../db/noduenest';
import { getStudentContext } from '../services/contextService';
import { authenticateStudent } from '../middleware/auth';

/**
 * GET /api/student/context
 * Development-safe diagnostic: full academic context for the authenticated
 * student (JWT identity only — no studentId accepted from the request).
 * Compares DB-1 counts against context counts for data-completeness checks.
 * Never exposes passwords/hashes/credentials or unnecessary PII.
 */
export default async function studentContextRoute(fastify: FastifyInstance) {
  fastify.get('/api/student/context', {
    preHandler: [authenticateStudent],
  }, async (req: FastifyRequest, reply: FastifyReply) => {
    const start = Date.now();
    const studentId = req.student!.studentId;

    const [dbSubjectCount, dbAssignmentCount, context] = await Promise.all([
      noDueNestDb.studentSubject.count({ where: { studentId } }),
      noDueNestDb.assignment.count({ where: { studentId } }),
      getStudentContext(studentId),
    ]);

    reply.header('X-Cache', 'HIT');
    reply.header('X-Response-Time', `${Date.now() - start}ms`);

    return {
      studentId,
      subjectCount: context.subjects.length,
      dbSubjectCount,
      subjectCountMatches: context.subjects.length === dbSubjectCount,
      subjects: context.subjects,
      assignmentCount: context.assignments.length,
      dbAssignmentCount,
      assignmentCountMatches: context.assignments.length === dbAssignmentCount,
      assignments: context.assignments,
    };
  });
}
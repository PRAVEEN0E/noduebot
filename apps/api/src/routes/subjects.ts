import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { noDueNestDb } from '../db/noduenest';
import { getStudentContext } from '../services/contextService';
import { getCache, setCache } from '../services/cache';
import { authenticateStudent } from '../middleware/auth';

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

const subjectParamsSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['subjectId'],
  properties: {
    // Reject control characters — Postgres cannot encode \x00 in text
    // (would surface as a 500 instead of a clean 400).
    subjectId: { type: 'string', minLength: 1, maxLength: 200, pattern: '^[^\\x00-\\x1F]{1,200}$' },
  },
};

export default async function subjectsRoute(fastify: FastifyInstance) {
  /**
   * GET /api/subjects
   * All subjects mapped to the authenticated student (StudentSubject is the
   * source of truth — subjects persist even without an Evaluation record).
   * Marks/attendance attach where available; assignment status per subject.
   */
  fastify.get(
    '/api/subjects',
    { preHandler: [authenticateStudent] },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const studentId = req.student!.studentId;

      const student = await noDueNestDb.user.findUnique({ where: { id: studentId } });
      if (!student) return reply.code(404).send({ error: 'Student not found' });

      const context = await getStudentContext(studentId);

      const assignmentCountBySubject: Record<string, number> = {};
      const latestFeedbackBySubject: Record<string, string | null> = {};
      for (const a of context.assignments) {
        assignmentCountBySubject[a.subjectId] = (assignmentCountBySubject[a.subjectId] ?? 0) + 1;
        if (a.aiFeedback && !(a.subjectId in latestFeedbackBySubject)) latestFeedbackBySubject[a.subjectId] = a.aiFeedback;
      }

      const subjects = context.subjects.map((s) => ({
        subjectId: s.subjectId,
        code: s.code,
        name: s.name,
        syllabusText: s.syllabusText,
        marks: s.marks,
        dataAvailability: s.dataAvailability,
        assignments: {
          submitted: assignmentCountBySubject[s.subjectId] ?? 0,
          status: assignmentCountBySubject[s.subjectId] ? 'SUBMITTED' : 'PENDING',
          latestFeedback: latestFeedbackBySubject[s.subjectId] ?? null,
        },
      }));

      return {
        student: {
          id: student.id,
          name: student.name,
          registerNumber: student.registerNumber,
          department: student.department,
          role: student.role,
        },
        subjects,
      };
    },
  );

  /**
   * GET /api/subjects/:subjectId
   * Subject detail for the authenticated student (JWT identity).
   * Missing evaluation data is null — never zero-filled.
   */
  fastify.get(
    '/api/subjects/:subjectId',
    { preHandler: [authenticateStudent], schema: { params: subjectParamsSchema } },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const { subjectId } = req.params as { subjectId: string };
      const studentId = req.student!.studentId;
      const start = Date.now();

      // Detail includes marks and feedback, so keep the cache short-lived.
      const cacheKey = `subject:${studentId}:${subjectId}`;
      const cached = await getCache<any>(cacheKey);
      if (cached) {
        reply.header('X-Cache', 'HIT');
        reply.header('X-Response-Time', `${Date.now() - start}ms`);
        return cached;
      }

      const student = await noDueNestDb.user.findUnique({ where: { id: studentId } });
      if (!student) return reply.code(404).send({ error: 'Student not found' });

      const subject =
        (await noDueNestDb.subject.findUnique({ where: { id: subjectId } })) ??
        (await noDueNestDb.subject.findFirst({ where: { code: subjectId, StudentSubject: { some: { studentId } } } })) ??
        (await noDueNestDb.subject.findFirst({ where: { name: subjectId, StudentSubject: { some: { studentId } } } }));
      if (!subject) return reply.code(404).send({ error: 'Subject not found' });

      const isMapped = await noDueNestDb.studentSubject.findUnique({
        where: { studentId_subjectId: { studentId: student.id, subjectId: subject.id } },
      });
      if (!isMapped) return reply.code(403).send({ error: 'Subject not mapped to this student' });

      const evaluation = await noDueNestDb.evaluation.findUnique({
        where: { studentId_subjectId: { studentId: student.id, subjectId: subject.id } },
      });

      const assignment = await noDueNestDb.assignment.findMany({
        where: { studentId: student.id, subjectId: subject.id },
        select: { id: true, originalName: true, submittedAt: true, aiFeedback: true, fileSize: true, mimeType: true },
        orderBy: { submittedAt: 'desc' },
        take: 10,
      });

      const att = evaluation ? evaluation.attendancePercent : null;
      const mark = evaluation ? evaluation.internalMarksTotal : null;
      const riskLevel: RiskLevel | null = evaluation
        ? (att! < 65 || (mark ?? 0) < 50 ? 'HIGH' : att! < 75 || (mark ?? 0) < 60 ? 'MEDIUM' : 'LOW')
        : null;

      const result = {
        subject: { id: subject.id, code: subject.code, name: subject.name, syllabusText: subject.syllabusText },
        student: { id: student.id, name: student.name, registerNumber: student.registerNumber, department: student.department, role: student.role },
        attendance: att,
        marks: evaluation
          ? { cat1: evaluation.cat1, cat2: evaluation.cat2, cat3: evaluation.cat3, internalMarksTotal: evaluation.internalMarksTotal }
          : null,
        riskLevel,
        assignments: assignment.map((a) => ({
          id: a.id,
          originalName: a.originalName,
          submittedAt: a.submittedAt,
          aiFeedback: a.aiFeedback,
        })),
      };

      await setCache(cacheKey, result, 60);
      reply.header('X-Cache', 'MISS');
      reply.header('X-Response-Time', `${Date.now() - start}ms`);
      return result;
    },
  );
}

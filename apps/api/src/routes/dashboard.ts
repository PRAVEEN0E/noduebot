import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { noDueNestDb } from '../db/noduenest';
import { noDueBotDb } from '../db/noduebot';
import { getCache, setCache, CacheKeys } from '../services/cache';
import { authenticateStudent } from '../middleware/auth';

type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

function computeRiskLevel(attendance: Record<string, number>, marks: Record<string, number>): RiskLevel {
  let risk: RiskLevel = 'LOW';
  for (const v of Object.values(attendance)) { if (v < 65) { risk = 'HIGH'; break; } }
  if (risk === 'LOW') { for (const v of Object.values(marks)) { if (v < 50) { risk = 'HIGH'; break; } } }
  if (risk === 'LOW') { for (const v of Object.values(attendance)) { if (v < 75) { risk = 'MEDIUM'; break; } } }
  if (risk === 'LOW') { for (const v of Object.values(marks)) { if (v < 60) { risk = 'MEDIUM'; break; } } }
  return risk;
}

interface RiskEvidenceItem {
  code: string;
  name: string;
  attendancePercent: number | null;
  internalMarksTotal: number | null;
  assignmentStatus: 'SUBMITTED' | 'PENDING' | 'NONE';
  contributedToRisk: boolean;
}

function contributedToRisk(att: number | null, mark: number | null): boolean {
  if (att != null && att < 65) return true;
  if (att != null && att < 75) return true;
  if (mark != null && mark < 50) return true;
  if (mark != null && mark < 60) return true;
  return false;
}

export default async function dashboardRoute(fastify: FastifyInstance) {
  fastify.get(
    '/api/dashboard',
    { preHandler: [authenticateStudent] },
    async (req: FastifyRequest, reply: FastifyReply) => {
      const start = Date.now();
      const studentId = req.student!.studentId;
      const cacheKey = CacheKeys.dashboard(studentId);

      // 1. Try cache first
      const cached = await getCache<any>(cacheKey);
      if (cached) {
        reply.header('X-Cache', 'HIT');
        reply.header('X-Response-Time', `${Date.now() - start}ms`);
        return cached;
      }

      // 2. Run ALL DB queries in parallel (biggest win over sequential awaits)
      const [student, studentSubjects, recent] = await Promise.all([
        noDueNestDb.user.findUnique({ where: { id: studentId } }),
        noDueNestDb.studentSubject.findMany({
          where: { studentId },
          include: { Subject: true },
        }),
        noDueBotDb.recommendationLog.findMany({
          where: { studentId },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
      ]);

      if (!student) return reply.code(404).send({ error: 'Student not found' });

      const subjectIds = studentSubjects.map((ss) => ss.subjectId);

      // Second parallel batch — depends on subjectIds from first batch
      const [evaluations, assignments] = await Promise.all([
        noDueNestDb.evaluation.findMany({
          where: { studentId: student.id, subjectId: { in: subjectIds } },
          include: { Subject: { select: { name: true, code: true } } },
        }),
        noDueNestDb.assignment.findMany({
          where: { studentId: student.id },
          select: { id: true, originalName: true, subjectId: true, submittedAt: true, fileSize: true, mimeType: true },
          orderBy: { submittedAt: 'desc' },
        }),
      ]);

      const attendanceMap: Record<string, number> = {};
      const marksMap: Record<string, number> = {};
      const subjectList: { code: string; name: string }[] = [];
      const evaluationBySubjectId = new Map(evaluations.map((ev) => [ev.subjectId, ev]));
      const assignmentCountBySubjectId: Record<string, number> = {};
      for (const a of assignments) {
        assignmentCountBySubjectId[a.subjectId] = (assignmentCountBySubjectId[a.subjectId] ?? 0) + 1;
      }

      const riskEvidence: RiskEvidenceItem[] = studentSubjects.map((ss) => {
        const ev = evaluationBySubjectId.get(ss.subjectId);
        const attendancePercent = ev ? ev.attendancePercent : null;
        const internalMarksTotal = ev ? ev.internalMarksTotal : null;
        const count = assignmentCountBySubjectId[ss.subjectId] ?? 0;
        return {
          code: ss.Subject.code,
          name: ss.Subject.name,
          attendancePercent,
          internalMarksTotal,
          assignmentStatus: count > 0 ? 'SUBMITTED' : 'NONE',
          contributedToRisk: contributedToRisk(attendancePercent, internalMarksTotal),
        };
      });

      for (const ss of studentSubjects) subjectList.push({ code: ss.Subject.code, name: ss.Subject.name });
      for (const ev of evaluations) {
        attendanceMap[ev.Subject.code] = ev.attendancePercent;
        marksMap[ev.Subject.code] = ev.internalMarksTotal;
      }

      const result = {
        student: {
          id: student.id,
          name: student.name,
          email: student.email,
          registerNumber: student.registerNumber,
          department: student.department,
          role: student.role,
        },
        riskLevel: computeRiskLevel(attendanceMap, marksMap),
        attendance: attendanceMap,
        marks: marksMap,
        subjects: subjectList,
        assignments: assignments.map((a) => ({
          id: a.id,
          originalName: a.originalName,
          subjectId: a.subjectId,
          submittedAt: a.submittedAt,
        })),
        riskEvidence,
        recentRecommendations: recent,
      };

      // 3. Cache for 5 minutes
      await setCache(cacheKey, result, 300);

      reply.header('X-Cache', 'MISS');
      reply.header('X-Response-Time', `${Date.now() - start}ms`);
      return result;
    },
  );
}

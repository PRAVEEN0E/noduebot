import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { noDueBotDb } from '../db/noduebot';
import { bustCachePrefix, CacheKeys } from '../services/cache';
import { callPythonPredict, PredictResponse } from '../services/pythonClient';
import { selectAgents } from '../services/agentRouter';
import { runOrchestrator } from '../services/orchestrator';
import { fuse } from '../services/fusionEngine';
import { score } from '../services/confidenceScorer';
import { explain } from '../services/explainability';
import { getStudentContext, StudentAcademicContext } from '../services/contextService';
import { resolveStudent } from '../services/resolveStudent';
import { StudentContext } from '../types/student';
import { authenticateStudent } from '../middleware/auth';
import { limitAI } from '../middleware/limitAI';

interface RecommendBody {
  query: string;
}

const recommendBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['query'],
  properties: {
    query: { type: 'string', minLength: 1, maxLength: 2000, pattern: '\\S' },
  },
};

export function toStudentContext(academic: StudentAcademicContext, studentId: string): StudentContext {
  const attendance: Record<string, number> = {};
  for (const a of academic.attendance) attendance[a.subject] = a.percentage;

  const internalMarks: Record<string, any> = {};
  const subjects: Record<string, any> = {};
  for (const m of academic.marks) {
    // Prefer the internal total; otherwise average normalized assessments.
    const rows = academic.marks.filter(row => row.subject === m.subject && row.maxMark > 0);
    const internal = rows.find(row => row.assessmentType === 'INTERNAL');
    internalMarks[m.subject] = internal ? internal.mark / internal.maxMark * 100
      : rows.reduce((sum, row) => sum + row.mark / row.maxMark * 100, 0) / rows.length;
    subjects[m.subject] = { mark: m.mark, maxMark: m.maxMark, assessmentType: m.assessmentType };
  }

  // Enriched per-subject profile for the adaptive planning agent:
  // marks, attendance, CAT trend, subject type, real syllabus text and
  // assignment status — every signal comes from DB-1, nothing invented.
  for (const s of academic.subjects) {
    subjects[s.name] = {
      code: s.code,
      name: s.name,
      subjectType: s.subjectType,
      syllabusText: s.syllabusText,
      marks: {
        internalTotal: s.marks.internalTotal,
        cat1: s.marks.cat1,
        cat2: s.marks.cat2,
      },
      attendancePercent: s.marks.attendancePercent,
      marksAvailable: s.dataAvailability.marks,
      attendanceAvailable: s.dataAvailability.attendance,
      assignmentStatus: s.assignmentStatus,
      dataAvailability: s.dataAvailability,
    };
  }

  return {
    studentId,
    department: academic.student?.department ?? 'CS',
    semester: Math.max(0, ...academic.subjects.map(s => s.semester ?? 0)),
    attendance,
    internalMarks,
    subjects,
    examSchedule: Object.fromEntries(academic.subjects.filter(s => s.examDate).map(s => [s.name, s.examDate])),
    recommendationHistory: [],
    assignments: academic.assignments,
    riskScore: academic.riskScore,
  };
}

/**
 * Serializes the enriched academic context for the Python /predict call.
 * All fields are JSON-safe; assignments are metadata only (no blobs).
 */
function academicContextPayload(academic: StudentAcademicContext): Record<string, any> {
  return {
    subjects: academic.subjects.map((s) => ({
      subjectId: s.subjectId,
      code: s.code,
      name: s.name,
      marks: s.marks,
      dataAvailability: s.dataAvailability,
    })),
    marks: academic.marks,
    attendance: academic.attendance,
    assignments: academic.assignments,
  };
}

export default async function recommendRoute(fastify: FastifyInstance) {
  /**
   * POST /api/recommend
   * AI recommendation for the authenticated student (JWT identity).
   * No studentId is accepted from the request body.
   */
  fastify.post('/api/recommend', {
    preHandler: [authenticateStudent, limitAI],
    schema: { body: recommendBodySchema },
  }, async (req: FastifyRequest, res: FastifyReply) => {
    const body = req.body as RecommendBody;
    const result = await buildRecommendation(req.student!.studentId, body.query);
    return result;
  });

  /**
   * POST /api/recommend/stream
   * SSE variant that streams intent, agents, then the full recommendation.
   */
  fastify.post('/api/recommend/stream', {
    preHandler: [authenticateStudent, limitAI],
    schema: { body: recommendBodySchema },
  }, async (req: FastifyRequest, res: FastifyReply) => {
    const body = req.body as RecommendBody;
    const studentId = req.student!.studentId;
    const { query } = body;
    res.hijack();
    for (const [key, value] of Object.entries(res.getHeaders())) {
      if (value !== undefined) res.raw.setHeader(key, value);
    }
    res.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });

    const send = (event: string, data: unknown) => {
      res.raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      const resolved = await resolveStudent(studentId);
      if (!resolved) {
        send('error', { message: 'Student not found' });
        res.raw.end();
        return;
      }
      const contextStudentId = resolved.id;

      // Parallel fetch: run context retrieval (DB-1) and Python predict simultaneously
      // This saves 200-400ms per recommendation query.
      const [academic, prediction] = await Promise.all([
        getStudentContext(contextStudentId),
        callPythonPredict(query, {}),
      ]);
      const studentContext = toStudentContext(academic, contextStudentId);
      studentContext.query = query;
      const intents = [prediction.intent, ...prediction.secondary_intents];

      send('intent', {
        intent: prediction.intent,
        confidence: prediction.confidence,
        secondary_intents: prediction.secondary_intents,
      });

      const selectedAgents = selectAgents(intents, studentContext);
      send('agent', { agents: selectedAgents });

      const result = await finalizeRecommendation(
        contextStudentId,
        query,
        prediction,
        studentContext,
        intents,
        selectedAgents,
      );
      send('recommendation', result);
    } catch (err) {
      send('error', { message: (err as Error).message });
    } finally {
      res.raw.end();
    }
  });
}

async function buildRecommendation(studentId: string, query: string) {
  const resolved = await resolveStudent(studentId);
  if (!resolved) throw new Error('Student not found');
  const contextStudentId = resolved.id;

  // Parallel fetch: run context retrieval (DB-1) and Python predict simultaneously
  const [academic, prediction] = await Promise.all([
    getStudentContext(contextStudentId),
    callPythonPredict(query, {}),
  ]);
  const studentContext = toStudentContext(academic, contextStudentId);
  studentContext.query = query;
  const intents = [prediction.intent, ...prediction.secondary_intents];

  const selectedAgents = selectAgents(intents, studentContext);
  return finalizeRecommendation(
    contextStudentId,
    query,
    prediction,
    studentContext,
    intents,
    selectedAgents,
  );
}

async function finalizeRecommendation(
  studentId: string,
  query: string,
  prediction: PredictResponse,
  studentContext: StudentContext,
  intents: string[],
  selectedAgents: string[],
) {
  studentContext.recommendationHistory = await noDueBotDb.recommendationLog.findMany({
    where: { studentId }, orderBy: { createdAt: 'desc' }, take: 5,
    select: { query: true, detectedIntent: true, createdAt: true },
  });
  // Parallel orchestrator execution
  const agentOutputs = await runOrchestrator(selectedAgents, studentContext);

  // Fusion
  const fusedResponse = fuse(agentOutputs);

  // Confidence scoring — planning agent's evidence-driven confidence feeds
  // the fused score (no fixed 0.85 for plans).
  if (agentOutputs.length === 0) throw new Error('No recommendation agents completed successfully');
  const meanConfidence = agentOutputs.reduce((sum, output) => sum + output.confidence, 0) / agentOutputs.length;
  const confidenceScore = score(fusedResponse, studentContext, intents, meanConfidence, prediction.confidence);

  // Explainability
  const finalRecommendation = explain(fusedResponse, agentOutputs.map(o => o.evidence), confidenceScore);

  // Save RecommendationLog to DB-2 (NoDueBot AI DB) — AI/application data only.
  // The structured adaptive-plan evidence (subject codes, priority scores,
  // evidence signals, allocated time, confidence, agents) is stored for
  // evaluation/ablation research. No student PII beyond the existing studentId.
  const planningOutput = agentOutputs.find((o) => o.agentId === 'planning');
  const studyPlanEvidence = planningOutput?.metadata?.studyPlan ?? null;
  await noDueBotDb.recommendationLog.create({
    data: {
      studentId,
      query,
      detectedIntent: prediction.intent,
      agentsUsed: selectedAgents,
      fusedResponse: fusedResponse as any,
      confidenceScore,
      studyPlan: studyPlanEvidence ? JSON.parse(JSON.stringify(studyPlanEvidence)) : null,
    }
  });

  // Invalidate cached dashboard / recommendation lists for this student
  await bustCachePrefix(`dashboard:${studentId}`);
  await bustCachePrefix(`recs:v1:${studentId}`);

  return {
    ...finalRecommendation,
    intent: prediction.intent,
    agents: selectedAgents,
    evidence: agentOutputs.flatMap((o) =>
      o.evidence.map((e) => ({ source: e.source, value: e.value, context: e.context })),
    ),
    agentResults: agentOutputs.map((o) => ({
      agentId: o.agentId,
      recommendation: o.recommendation,
      reasoning: o.reasoning,
      confidence: o.confidence,
      evidence: o.evidence.map((e) => ({ source: e.source, value: e.value, context: e.context })),
      metadata: o.metadata || {},
    })),
  };
}

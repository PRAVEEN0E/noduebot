import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import axios from 'axios';
import { noDueNestDb } from '../db/noduenest';
import { noDueBotDb } from '../db/noduebot';
import { getCache, setCache, bustCache, bustCachePrefix, CacheKeys } from '../services/cache';
import { authenticateStudent } from '../middleware/auth';
import { limitAI } from '../middleware/limitAI';

const AI_SERVICE_URL = process.env.PYTHON_AI_URL || 'http://localhost:8000';

const FALLBACK_TOPICS: Record<string, string[]> = {
  '23AMO37': ['Blockchain Architecture', 'Consensus Mechanisms', 'Smart Contracts', 'Cryptographic Hashing', 'Distributed Ledger'],
  CS201: ['Arrays', 'Linked Lists', 'Trees', 'Graphs', 'Sorting Algorithms'],
  CS202: ['Normalization', 'SQL', 'Transactions', 'Indexing', 'ER Model'],
  CS281: ['HTML', 'CSS', 'JavaScript', 'REST', 'React'],
  CN: ['OSI', 'TCP/IP', 'Routing', 'DNS', 'HTTP'],
  SE: ['SDLC', 'Agile', 'Testing', 'Design Patterns', 'UML'],
};

interface GenerateBody {
  subjectCode: string;
  count?: number;
  difficulty?: 'balanced' | 'easy' | 'hard';
}

interface SubmitBody {
  mockTestId: string;
  answers: { questionId: string; answer: number }[];
}

const generateBodySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['subjectCode'],
  properties: {
    subjectCode: { type: 'string', minLength: 1 },
    count: { type: 'integer', enum: [5, 10, 15], default: 10 },
    difficulty: { type: 'string', enum: ['balanced', 'easy', 'hard'], default: 'balanced' },
  },
};

const submitBodySchema = {
  type: 'object',
  required: ['mockTestId', 'answers'],
  properties: {
    mockTestId: { type: 'string', minLength: 1 },
    answers: {
      type: 'array',
      maxItems: 30,
      items: {
        type: 'object',
        required: ['questionId', 'answer'],
        properties: {
          questionId: { type: 'string' },
          answer: { type: 'integer', minimum: 0, maximum: 3 },
        },
      },
    },
  },
};

/**
 * Verify that the subject is enrolled by the student in DB-1.
 * Returns the subject name if enrolled, null otherwise.
 */
async function verifyEnrollment(studentId: string, subjectCode: string): Promise<{ id: string; name: string } | null> {
  const subject = await noDueNestDb.subject.findFirst({
    where: { code: subjectCode, StudentSubject: { some: { studentId } }, deletedAt: null },
  });
  if (!subject) return null;

  const mapping = await noDueNestDb.studentSubject.findUnique({
    where: { studentId_subjectId: { studentId, subjectId: subject.id } },
  });
  if (!mapping) return null;

  return { id: subject.id, name: subject.name };
}

async function getWeakTopics(studentId: string, subjectCode: string, subjectName: string): Promise<string[]> {
  const subject = await noDueNestDb.subject.findFirst({ where: { code: subjectCode, StudentSubject: { some: { studentId } } } });
  const recentLogs = await noDueBotDb.recommendationLog.findMany({
    where: { studentId },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  for (const log of recentLogs) {
    const fused = log.fusedResponse as any;
    const days = fused?.metadata?.studyPlan?.days ?? [];
    const topics = days.filter((day: any) => day.subject === subjectName || day.subject === subjectCode)
      .flatMap((day: any) => day.topics ?? []).filter((topic: unknown): topic is string => typeof topic === 'string' && topic.trim().length > 0);
    if (topics.length) return [...new Set<string>(topics)].slice(0, 10);
  }

  const syllabus = subject?.syllabusText?.split(/\n|\\n|;/).map(s => s.trim()).filter(Boolean);
  return syllabus?.length ? syllabus.slice(0, 10).map(s => s.slice(0, 300)) : FALLBACK_TOPICS[subjectCode] ?? [subjectName];
}

export default async function quizRoute(fastify: FastifyInstance) {
  fastify.get('/api/quiz/active', { preHandler: [authenticateStudent] }, async req => {
    const test = await noDueBotDb.mockTest.findFirst({
      where: { studentId: req.student!.studentId, submittedAt: null },
      orderBy: { createdAt: 'desc' },
      include: { questions: { select: { id: true, questionText: true, options: true, topic: true, difficulty: true } } },
    });
    return test ? { mockTestId: test.id, subjectName: test.subjectName, subjectCode: test.subjectCode, totalQ: test.totalQ, questions: test.questions, createdAt: test.createdAt } : null;
  });
  /**
   * POST /api/quiz/generate
   * Generates a mock test with AI-powered questions targeting weak topics.
   * Validates the subject is enrolled by the authenticated student.
   */
  fastify.post('/api/quiz/generate', {
    preHandler: [authenticateStudent, limitAI],
    schema: { body: generateBodySchema },
    config: { timeout: 180000 },
  }, async (req: FastifyRequest, res: FastifyReply) => {
    const { subjectCode, count = 10, difficulty = 'balanced' } = req.body as GenerateBody;
    const studentId = req.student!.studentId;

    // Validate enrollment — only enrolled subjects can be quizzed
    const subject = await verifyEnrollment(studentId, subjectCode);
    if (!subject) {
      return res.code(400).send({
        error: 'Subject not enrolled',
        message: `You are not enrolled in ${subjectCode}. Only enrolled subjects can be used for mock tests.`,
      });
    }

    const subjectName = subject.name;
    const weakTopics = await getWeakTopics(studentId, subjectCode, subjectName);
    const weights = difficulty === 'easy' ? [0.5, 0.4] : difficulty === 'hard' ? [0.1, 0.4] : [0.3, 0.5];
    const easy = Math.floor(count * weights[0]);
    const medium = Math.floor(count * weights[1]);

    // Call Python service to generate questions
    let quizData: any;
    try {
      const pyResp = await axios.post(`${AI_SERVICE_URL}/quiz/generate`, {
        subject_name: subjectName,
        subject_code: subjectCode,
        weak_topics: weakTopics,
        num_questions: count,
        difficulty_mix: { EASY: easy, MEDIUM: medium, HARD: count - easy - medium },
      }, { timeout: 120000 });
      quizData = pyResp.data;
      if (!Array.isArray(quizData.questions) || quizData.questions.length !== count) throw new Error('Incomplete question generation. Please retry.');
    } catch (err: any) {
      const status = err.response?.status ?? 502;
      const detail = err.response?.data?.detail ?? err.message ?? 'Python service error';
      req.log.error({ err }, 'Quiz generation failed');
      return res.code(status === 502 ? 503 : status).send({
        error: 'Quiz generation failed',
        message: detail,
      });
    }

    // Save MockTest + MockQuestions to DB-2
    const mockTest = await noDueBotDb.mockTest.create({
      data: {
        studentId,
        subjectId: subject.id,
        subjectCode,
        subjectName,
        weakTopics,
        totalQ: quizData.questions.length,
        score: 0,
        maxScore: quizData.questions.length,
        percentage: 0,
        timeTaken: 0,
        questions: {
          create: quizData.questions.map((q: any) => ({
            questionText: q.question,
            options: q.options,
            correctAnswer: q.correct_answer,
            explanation: q.explanation,
            topic: q.topic,
            difficulty: q.difficulty,
          })),
        },
      },
      include: { questions: true },
    });

    // Return questions WITHOUT correct answers
    return {
      mockTestId: mockTest.id,
      subjectCode,
      subjectName,
      totalQ: mockTest.totalQ,
      createdAt: mockTest.createdAt,
      questions: mockTest.questions.map((q) => ({
        id: q.id,
        questionText: q.questionText,
        options: q.options,
        topic: q.topic,
        difficulty: q.difficulty,
      })),
    };
  });

  /**
   * POST /api/quiz/submit
   * Grades the student's answers and returns results.
   */
  fastify.post('/api/quiz/submit', {
    preHandler: [authenticateStudent],
    schema: { body: submitBodySchema },
  }, async (req: FastifyRequest, res: FastifyReply) => {
    const { mockTestId, answers } = req.body as SubmitBody;
    const studentId = req.student!.studentId;

    const mockTest = await noDueBotDb.mockTest.findUnique({
      where: { id: mockTestId },
      include: { questions: true },
    });

    if (!mockTest) {
      return res.code(404).send({ error: 'Mock test not found' });
    }

    if (mockTest.studentId !== studentId) {
      return res.code(403).send({ error: 'Access denied' });
    }

    if (mockTest.submittedAt) return res.code(409).send({ error: 'This test has already been submitted' });
    if (new Set(answers.map(a => a.questionId)).size !== answers.length || answers.some(a => !mockTest.questions.some(q => q.id === a.questionId))) {
      return res.code(400).send({ error: 'Answers contain duplicate or unknown question IDs' });
    }
    // Build answer map
    const answerMap = new Map(answers.map((a) => [a.questionId, a.answer]));

    let score = 0;

    for (const q of mockTest.questions) {
      const studentAnswer = answerMap.get(q.id);
      const isCorrect = studentAnswer !== undefined ? studentAnswer === q.correctAnswer : null;
      if (isCorrect) score++;

    }


    const percentage = mockTest.totalQ > 0 ? (score / mockTest.totalQ) * 100 : 0;
    const timeTaken = Math.floor((Date.now() - mockTest.createdAt.getTime()) / 1000);

    const saved = await noDueBotDb.$transaction(async tx => {
      // Conditional update locks the attempt before changing any question.
      const claimed = await tx.mockTest.updateMany({
        where: { id: mockTestId, studentId, submittedAt: null },
        data: { submittedAt: new Date(), score, percentage, timeTaken },
      });
      if (!claimed.count) return false;
      for (const q of mockTest.questions) {
        const answer = answerMap.get(q.id);
        await tx.mockQuestion.update({ where: { id: q.id }, data: {
          studentAnswer: answer ?? null, isCorrect: answer === undefined ? null : answer === q.correctAnswer,
        } });
      }
      return true;
    });
    if (!saved) return res.code(409).send({ error: 'This test has already been submitted' });

    // Invalidate quiz history cache + dashboard (quiz is student data)
    await bustCachePrefix(CacheKeys.quizHistory(studentId));
    await bustCachePrefix(CacheKeys.dashboard(studentId));

    return {
      mockTestId,
      score,
      maxScore: mockTest.totalQ,
      percentage,
      timeTaken,
      questions: mockTest.questions.map((q) => ({
        id: q.id,
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        studentAnswer: answerMap.get(q.id) ?? null,
        isCorrect: answerMap.get(q.id) !== undefined ? answerMap.get(q.id) === q.correctAnswer : null,
        explanation: q.explanation,
        topic: q.topic,
        difficulty: q.difficulty,
      })),
    };
  });

  /**
   * GET /api/quiz/history/:studentId
   * Returns quiz history sorted by date (newest first).
   */
  fastify.get('/api/quiz/history/:studentId', {
    preHandler: [authenticateStudent],
  }, async (req: FastifyRequest, res: FastifyReply) => {
    const start = Date.now();
    const { studentId } = req.params as { studentId: string };
    const authStudentId = req.student!.studentId;

    if (studentId !== authStudentId) {
      return res.code(403).send({ error: 'Access denied' });
    }

    const query = req.query as { subjectCode?: string };
    const cacheKey = `${CacheKeys.quizHistory(studentId)}:${query.subjectCode ?? ''}`;
    const cached = await getCache<any[]>(cacheKey);
    if (cached) {
      res.header('X-Cache', 'HIT');
      res.header('X-Response-Time', `${Date.now() - start}ms`);
      return cached;
    }

    const where: any = { studentId, submittedAt: { not: null } };
    if (query.subjectCode) {
      where.subjectCode = query.subjectCode;
    }

    const tests = await noDueBotDb.mockTest.findMany({
      where,
      select: {
        id: true,
        subjectCode: true,
        subjectName: true,
        score: true,
        maxScore: true,
        percentage: true,
        timeTaken: true,
        weakTopics: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    await setCache(cacheKey, tests, 60);
    res.header('X-Cache', 'MISS');
    res.header('X-Response-Time', `${Date.now() - start}ms`);
    return tests;
  });

  /**
   * GET /api/quiz/:mockTestId
   * Returns full quiz with all questions including answers and explanations.
   */
  fastify.get('/api/quiz/:mockTestId', {
    preHandler: [authenticateStudent],
  }, async (req: FastifyRequest, res: FastifyReply) => {
    const { mockTestId } = req.params as { mockTestId: string };
    const studentId = req.student!.studentId;

    const mockTest = await noDueBotDb.mockTest.findUnique({
      where: { id: mockTestId },
      include: { questions: true },
    });

    if (!mockTest) {
      return res.code(404).send({ error: 'Mock test not found' });
    }

    if (mockTest.studentId !== studentId) {
      return res.code(403).send({ error: 'Access denied' });
    }

    if (!mockTest.submittedAt) return res.code(409).send({ error: 'Submit this test before viewing its results' });
    return {
      mockTestId: mockTest.id,
      id: mockTest.id,
      subjectCode: mockTest.subjectCode,
      subjectName: mockTest.subjectName,
      score: mockTest.score,
      maxScore: mockTest.maxScore,
      percentage: mockTest.percentage,
      timeTaken: mockTest.timeTaken,
      weakTopics: mockTest.weakTopics,
      createdAt: mockTest.createdAt,
      questions: mockTest.questions.map((q) => ({
        id: q.id,
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        studentAnswer: q.studentAnswer,
        isCorrect: q.isCorrect,
        explanation: q.explanation,
        topic: q.topic,
        difficulty: q.difficulty,
      })),
    };
  });
}

import { noDueNestDb } from '../db/noduenest';
import { cacheGet, cacheSet } from '../db/redis';

const CONTEXT_CACHE_TTL_SECONDS = 300;
// Bump when StudentAcademicContext's shape changes — stale cached
// contexts from an older schema must never be served.
// v3: + subjectType, syllabusText, assignmentStatus, riskScore.
const CONTEXT_CACHE_VERSION = 'v4';

/** Single, centralized cache-key helper for student contexts. */
export function contextCacheKey(studentId: string): string {
  return `ctx:${CONTEXT_CACHE_VERSION}:${studentId}`;
}

export interface SubjectAcademicData {
  subjectId: string;
  code: string;
  name: string;
  subjectType: string | null;
  syllabusText: string | null;
  semester?: number | null;
  examDate?: string | null;
  marks: {
    internalTotal: number | null;
    cat1: number | null;
    cat2: number | null;
    attendancePercent: number | null;
  };
  dataAvailability: {
    marks: boolean;
    attendance: boolean;
  };
  assignmentStatus: 'SUBMITTED' | 'PENDING';
}

export interface StudentAssignment {
  id: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  title: string;
  status: string;
  submittedAt: string | null;
  aiFeedback: string | null;
}

export interface StudentRiskScore {
  score: number | null;
  band: string | null;
  narrative: string | null;
}

export interface StudentAcademicContext {
  student: {
    id: string;
    name: string;
    department: string | null;
    email: string;
  } | null;
  subjects: SubjectAcademicData[];
  marks: {
    subject: string;
    mark: number;
    maxMark: number;
    assessmentType: string;
  }[];
  attendance: {
    subject: string;
    percentage: number;
  }[];
  assignments: StudentAssignment[];
  riskScore: StudentRiskScore | null;
}

/**
 * Builds the academic context for a student from DB-1 (NoDueNest).
 *
 * SOURCE OF SUBJECT LIST: StudentSubject — every mapped subject is kept,
 * even when no Evaluation row exists (dataAvailability flags the gap).
 * Marks/attendance attach via Evaluation where available; nothing is
 * fabricated or zero-filled. Assignments are metadata-only (no blobs).
 */
export async function getStudentContext(studentId: string): Promise<StudentAcademicContext> {
  const cacheKey = contextCacheKey(studentId);
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return JSON.parse(cached) as StudentAcademicContext;
  }

  const student = await noDueNestDb.user.findUnique({
    where: { id: studentId },
    select: { id: true, name: true, department: true, email: true },
  });

  // DB-1: ALL subjects mapped to this student (source of truth for subject list)
  const studentSubjects = await noDueNestDb.studentSubject.findMany({
    where: { studentId },
    include: { Subject: { select: { id: true, name: true, code: true, type: true, syllabusText: true, semester: true, examDate: true } } },
  });
  const subjectIds = studentSubjects.map((ss) => ss.subjectId);

  // DB-1: optional Evaluation data per mapped subject (may be missing)
  const evaluations = await noDueNestDb.evaluation.findMany({
    where: { studentId, subjectId: { in: subjectIds } },
    include: { Subject: { select: { id: true, name: true, code: true } } },
  });
  const evaluationBySubject = new Map(evaluations.map((ev) => [ev.subjectId, ev]));

  // DB-1: assignment metadata only — file contents are never loaded
  const assignments = await noDueNestDb.assignment.findMany({
    where: { studentId },
    select: {
      id: true,
      subjectId: true,
      originalName: true,
      submittedAt: true,
      aiFeedback: true,
      fileSize: true,
      mimeType: true,
      Subject: { select: { code: true, name: true } },
    },
    orderBy: { submittedAt: 'desc' },
  });

  // Per-subject assignment status: a row in Assignment = a real submission.
  // Absence means no submission recorded (PENDING) — never "overdue", no
  // deadlines exist in DB-1.
  const assignmentCountBySubject: Record<string, number> = {};
  for (const a of assignments) {
    assignmentCountBySubject[a.subjectId] = (assignmentCountBySubject[a.subjectId] ?? 0) + 1;
  }

  // DB-1: latest RiskScore row (rule-based risk pipeline output), if any.
  const riskRow = await noDueNestDb.riskScore.findFirst({
    where: { studentId },
    orderBy: { createdAt: 'desc' },
    select: { score: true, band: true, narrative: true },
  });

  const subjects: SubjectAcademicData[] = studentSubjects.map((ss) => {
    const ev = evaluationBySubject.get(ss.subjectId);
    const hasAnyMark = ev != null && (
      ev.internalMarksTotal != null || ev.cat1 != null || ev.cat2 != null
    );
    const hasAttendance = ev != null && ev.attendancePercent != null;
    const syllabus = ss.Subject.syllabusText?.trim();
    return {
      subjectId: ss.subjectId,
      code: ss.Subject.code,
      name: ss.Subject.name,
      subjectType: ss.Subject.type ?? null,
      syllabusText: syllabus && syllabus.length > 0 ? syllabus : null,
      semester: ss.Subject.semester,
      examDate: ss.Subject.examDate,
      marks: {
        internalTotal: ev?.internalMarksTotal ?? null,
        cat1: ev?.cat1 ?? null,
        cat2: ev?.cat2 ?? null,
        attendancePercent: hasAttendance ? ev!.attendancePercent : null,
      },
      dataAvailability: {
        marks: hasAnyMark,
        attendance: hasAttendance,
      },
      assignmentStatus: (assignmentCountBySubject[ss.subjectId] ?? 0) > 0 ? 'SUBMITTED' : 'PENDING',
    };
  });

  const marks: StudentAcademicContext['marks'] = [];
  for (const ev of evaluations) {
    const subjectName = ev.Subject.name;
    if (ev.internalMarksTotal != null) {
      marks.push({ subject: subjectName, mark: ev.internalMarksTotal, maxMark: 100, assessmentType: 'INTERNAL' });
    }
    if (ev.cat1 != null) marks.push({ subject: subjectName, mark: ev.cat1, maxMark: 50, assessmentType: 'CAT1' });
    if (ev.cat2 != null) marks.push({ subject: subjectName, mark: ev.cat2, maxMark: 50, assessmentType: 'CAT2' });
  }

  const attendance: StudentAcademicContext['attendance'] = [];
  for (const ev of evaluations) {
    if (ev.attendancePercent != null) {
      attendance.push({ subject: ev.Subject.name, percentage: ev.attendancePercent });
    }
  }

  const assignmentList: StudentAssignment[] = assignments.map((a) => ({
    id: a.id,
    subjectId: a.subjectId,
    subjectCode: a.Subject.code,
    subjectName: a.Subject.name,
    title: a.originalName ?? 'Assignment',
    status: 'SUBMITTED',
    submittedAt: a.submittedAt.toISOString(),
    aiFeedback: a.aiFeedback ?? null,
  }));

  const context: StudentAcademicContext = {
    student,
    subjects,
    marks,
    attendance,
    assignments: assignmentList,
    riskScore: riskRow
      ? { score: riskRow.score ?? null, band: riskRow.band ?? null, narrative: riskRow.narrative ?? null }
      : null,
  };
  await cacheSet(cacheKey, JSON.stringify(context), CONTEXT_CACHE_TTL_SECONDS);
  return context;
}

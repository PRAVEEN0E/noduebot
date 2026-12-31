import 'dotenv/config';
import { PrismaClient } from '../src/generated/noduenest';
import { getStudentContext } from '../src/services/contextService';

const prisma = new PrismaClient();

/**
 * Data completeness diagnostic (dev-only):
 * Compares DB-1 StudentSubject/Assignment counts against the AI context
 * produced by getStudentContext() for every student account.
 */
async function main() {
  const target = process.argv[2];
  const students = target
    ? await prisma.user.findMany({ where: { id: target }, select: { id: true, name: true, registerNumber: true, role: true } })
    : await prisma.user.findMany({ where: { role: 'STUDENT' }, select: { id: true, name: true, registerNumber: true, role: true } });

  for (const s of students) {
    const [dbSubjectCount, dbAssignmentCount, dbEvalCount] = await Promise.all([
      prisma.studentSubject.count({ where: { studentId: s.id } }),
      prisma.assignment.count({ where: { studentId: s.id } }),
      prisma.evaluation.count({ where: { studentId: s.id } }),
    ]);
    const context = await getStudentContext(s.id);

    const subjectsWithMarks = context.subjects.filter((x) => x.dataAvailability.marks).length;
    const subjectsWithAttendance = context.subjects.filter((x) => x.dataAvailability.attendance).length;
    const subjectsWithoutEvaluation = context.subjects.filter((x) => !x.dataAvailability.marks && !x.dataAvailability.attendance);

    console.log(`\n=== ${s.registerNumber ?? '(no reg no)'} | ${s.name} | role=${s.role} ===`);
    console.log(`StudentSubject (DB-1): ${dbSubjectCount} | Context subjects: ${context.subjects.length} | match: ${dbSubjectCount === context.subjects.length}`);
    console.log(`Assignment (DB-1): ${dbAssignmentCount} | Context assignments: ${context.assignments.length} | match: ${dbAssignmentCount === context.assignments.length}`);
    console.log(`Evaluations (DB-1): ${dbEvalCount}`);
    console.log(`Subjects with marks: ${subjectsWithMarks}/${context.subjects.length}, with attendance: ${subjectsWithAttendance}/${context.subjects.length}`);
    if (subjectsWithoutEvaluation.length) {
      console.log(`Subjects preserved WITHOUT evaluation data: ${subjectsWithoutEvaluation.map((x) => `${x.code} (${x.name})`).join(', ')}`);
    }
    console.log(`Assignments in context: ${context.assignments.map((a) => `${a.subjectCode}:${a.status}`).join(', ') || '(none)'}`);
  }
}

main().finally(() => prisma.$disconnect());
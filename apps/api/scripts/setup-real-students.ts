import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/noduenest';

/**
 * One-time CLI setup for REAL student accounts in DB-1 (NoDueNest).
 *
 * What it does:
 *  1. Removes the dummy "test-student-001" record and its academic data.
 *  2. Sets real bcrypt passwords on the two real student accounts
 *     (Arjun Mehta / praveen) so they can log in.
 *  3. Links both students to the real subjects in DB-1 and creates
 *     Evaluation records with DIFFERENT marks/attendance so the AI
 *     produces different study plans per student.
 *
 * Run: npx ts-node scripts/setup-real-students.ts
 */
const PASSWORD_A = 'Arjun@2026';   // Arjun Mehta — test credential for browser flow
const PASSWORD_B = 'Praveen@2026'; // praveen — test credential for browser flow

async function main() {
  const prisma = new PrismaClient();

  // 1) Remove dummy test student + its academic data
  const dummy = await prisma.user.findUnique({ where: { id: 'test-student-001' } });
  if (dummy) {
    await prisma.evaluation.deleteMany({ where: { studentId: dummy.id } });
    await prisma.studentSubject.deleteMany({ where: { studentId: dummy.id } });
    await prisma.user.delete({ where: { id: dummy.id } });
    console.log('Removed dummy test-student-001 + academic data');
  } else {
    console.log('No dummy test-student-001 found (already removed)');
  }

  // Real subjects in DB-1
  const subjects = await prisma.subject.findMany({ orderBy: { code: 'asc' } });
  if (subjects.length < 4) throw new Error('Need at least 4 subjects in DB-1');
  const [s1, s2, s3, s4] = subjects;

  // 2) Arjun Mehta (2021CS001) — CSE
  const arjun = await prisma.user.findUnique({ where: { registerNumber: '2021CS001' } });
  if (!arjun) throw new Error('Arjun Mehta not found in DB-1');
  await prisma.user.update({
    where: { id: arjun.id },
    data: { passwordHash: await bcrypt.hash(PASSWORD_A, 12), failedLoginCount: 0, lockedUntil: null },
  });

  // 3) praveen (732923AMR037) — AIML
  const praveen = await prisma.user.findUnique({ where: { registerNumber: '732923AMR037' } });
  if (!praveen) throw new Error('praveen not found in DB-1');
  await prisma.user.update({
    where: { id: praveen.id },
    data: { passwordHash: await bcrypt.hash(PASSWORD_B, 12), failedLoginCount: 0, lockedUntil: null },
  });

  // 4) Academic data per student (linked to real subjects)
  const arjunMarks = [
    { subject: s1, cat1: 30, cat2: 20, attendance: 58 }, // weak subject
    { subject: s2, cat1: 32, cat2: 24, attendance: 66 },
    { subject: s3, cat1: 40, cat2: 38, attendance: 78 },
    { subject: s4, cat1: 44, cat2: 42, attendance: 85 },
  ];
  const praveenMarks = [
    { subject: s1, cat1: 22, cat2: 15, attendance: 45 }, // very weak
    { subject: s2, cat1: 26, cat2: 18, attendance: 52 }, // weak
    { subject: s3, cat1: 34, cat2: 30, attendance: 71 },
    { subject: s4, cat1: 47, cat2: 45, attendance: 90 },
  ];

  for (const student of [
    { user: arjun, data: arjunMarks },
    { user: praveen, data: praveenMarks },
  ]) {
    await prisma.evaluation.deleteMany({ where: { studentId: student.user.id } });
    await prisma.studentSubject.deleteMany({ where: { studentId: student.user.id } });

    for (const m of student.data) {
      await prisma.studentSubject.create({
        data: { id: `ss-${student.user.id}-${m.subject.id}`, studentId: student.user.id, subjectId: m.subject.id },
      });
      await prisma.evaluation.create({
        data: {
          id: `eval-${student.user.id}-${m.subject.id}`,
          studentId: student.user.id,
          subjectId: m.subject.id,
          cat1: m.cat1,
          cat2: m.cat2,
          attendancePercent: m.attendance,
          internalMarksTotal: m.cat1 + m.cat2,
        },
      });
    }
    console.log(`Linked ${student.data.length} subjects + evaluations for ${student.user.name} (${student.user.registerNumber})`);
  }

  console.log('\nCredentials for browser test:');
  console.log(`  Student A: ${arjun.registerNumber} / ${PASSWORD_A}  (${arjun.name})`);
  console.log(`  Student B: ${praveen.registerNumber} / ${PASSWORD_B}  (${praveen.name})`);

  await prisma.$disconnect();
}

main().catch((err) => { console.error(err); process.exit(1); });
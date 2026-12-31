import 'dotenv/config';
import { PrismaClient } from '../src/generated/noduenest';

const prisma = new PrismaClient();

async function main() {
  const byRole = await prisma.user.groupBy({ by: ['role'], _count: true });
  console.log('=== USERS BY ROLE (DB-1 ep-bold-wind) ===');
  for (const r of byRole) console.log(`${r.role}: ${r._count}`);

  const students = await prisma.user.findMany({
    where: { role: 'STUDENT', deletedAt: null },
    select: { id: true, name: true, email: true, registerNumber: true, department: true, disabled: true, className: true },
    orderBy: { createdAt: 'asc' },
  });
  console.log(`\n=== STUDENTS (${students.length}) ===`);
  for (const s of students) {
    console.log(`${s.registerNumber ?? '(no-reg)'} | ${s.email} | dept=${s.department ?? '-'} | disabled=${s.disabled} | ${s.name}`);
  }

  const evalCount = await prisma.evaluation.groupBy({ by: ['studentId'], _count: true });
  console.log(`\n=== EVALUATIONS: ${evalCount.length} students have evaluations ===`);

  const ssCount = await prisma.studentSubject.groupBy({ by: ['studentId'], _count: true });
  console.log(`=== STUDENTSUBJECTS: ${ssCount.length} students have subject links ===`);

  const hashInfo = await prisma.user.findMany({
    where: { role: 'STUDENT', deletedAt: null, passwordHash: { not: '' } },
    select: { passwordHash: true },
  });
  const prefixes: Record<string, number> = {};
  for (const h of hashInfo) {
    const p = h.passwordHash.slice(0, 4);
    prefixes[p] = (prefixes[p] ?? 0) + 1;
  }
  console.log(`\n=== PASSWORD HASH PREFIXES (${hashInfo.length} students with non-empty hash) ===`);
  console.log(JSON.stringify(prefixes));
}

main().finally(() => prisma.$disconnect());
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const s = await prisma.student.findUnique({
    where: { rollNumber: 'CSE2021001' },
    include: {
      attendance: { include: { subject: true } },
      internalMarks: { include: { subject: true } },
    },
  });
  if (!s) { console.log('NOT FOUND'); return; }
  console.log(JSON.stringify({
    name: s.name,
    department: s.department,
    semester: s.semester,
    attendance: s.attendance.map((a) => ({ sub: a.subject.name, pct: a.percentage })),
    marks: s.internalMarks.map((m) => ({ sub: m.subject.name, mark: m.mark, max: m.maxMark })),
  }, null, 1));
}

main().finally(() => prisma.$disconnect());
/**
 * context_timing.js — Sprint 5, Task 6 (latency benchmark helper)
 *
 * Measures the context-retrieval latency of the exact Prisma queries used by
 * services/contextService.ts (student + internalMark + attendance lookups)
 * against the live PostgreSQL instance (Neon).
 *
 * Usage: node context_timing.js <studentId> <rounds>
 * Prints one JSON object per line: { "context_ms": <number> }
 */
require('dotenv/config');
const { PrismaClient } = require('@prisma/client');

const studentId = process.argv[2] || 'bench-student-001';
const rounds = parseInt(process.argv[3] || '5', 10);

async function retrieveContext(prisma) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    select: { id: true, name: true, department: true, semester: true },
  });

  const marks = await prisma.internalMark.findMany({
    where: { studentId },
    select: {
      mark: true,
      maxMark: true,
      assessmentType: true,
      subject: { select: { name: true } },
    },
    orderBy: { updatedAt: 'asc' },
  });

  const attendance = await prisma.attendance.findMany({
    where: { studentId },
    select: {
      percentage: true,
      subject: { select: { name: true } },
    },
  });

  return { student, marks, attendance };
}

async function main() {
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    // Warmup round (connection pool + query plan cache)
    await retrieveContext(prisma);

    for (let i = 0; i < rounds; i++) {
      const start = process.hrtime.bigint();
      await retrieveContext(prisma);
      const ms = Number(process.hrtime.bigint() - start) / 1e6;
      console.log(JSON.stringify({ context_ms: Math.round(ms * 100) / 100 }));
    }
  } catch (err) {
    console.error(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
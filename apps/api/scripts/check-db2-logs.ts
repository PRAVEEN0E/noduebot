import 'dotenv/config';
import { PrismaClient } from '../src/generated/noduebot';

const prisma = new PrismaClient();

async function main() {
  const logs = await prisma.recommendationLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { studentId: true, query: true, detectedIntent: true, agentsUsed: true, createdAt: true },
  });
  for (const l of logs) {
    console.log(`DB-2 log | student=${l.studentId.slice(0, 8)} | ${l.query.slice(0, 50)} | intent=${l.detectedIntent} | agents=${l.agentsUsed.join(',')}`);
  }
  const count = await prisma.recommendationLog.count();
  console.log(`DB-2 total RecommendationLog rows: ${count}`);
}

main().finally(() => prisma.$disconnect());
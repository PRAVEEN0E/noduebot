import 'dotenv/config';
import { PrismaClient } from '../src/generated/noduenest';

const prisma = new PrismaClient();

async function main() {
  const target = process.argv[2];
  if (!target) {
    console.log('usage: npx ts-node scripts/unlock-student.ts <registerNumber|email|id>');
    process.exit(1);
  }
  const student = await prisma.user.findFirst({
    where: {
      OR: [
        { registerNumber: target },
        { email: target.toLowerCase() },
        { id: target },
      ],
    },
  });
  if (!student) {
    console.log('Student not found');
    process.exit(1);
  }
  await prisma.user.update({
    where: { id: student.id },
    data: { failedLoginCount: 0, lockedUntil: null },
  });
  console.log(`Unlocked ${student.name} (${student.registerNumber}) — lockout cleared, password unchanged`);
}

main().finally(() => prisma.$disconnect());
import 'dotenv/config';
import { PrismaClient } from '../src/generated/noduenest';

const prisma = new PrismaClient();

async function main() {
  const mode = process.argv[2];
  if (mode === 'disable') {
    await prisma.user.update({ where: { registerNumber: '2021CS001' }, data: { disabled: true } });
    console.log('disabled 2021CS001');
  } else if (mode === 'enable') {
    await prisma.user.update({ where: { registerNumber: '2021CS001' }, data: { disabled: false } });
    console.log('enabled 2021CS001');
  }
}

main().finally(() => prisma.$disconnect());
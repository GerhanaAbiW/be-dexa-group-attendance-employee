import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Employee123!', 12);
  await prisma.employee.upsert({
    where: { email: 'employee@dexagroup.com' },
    update: {},
    create: {
      email: 'employee@dexagroup.com',
      passwordHash,
      name: 'Budi Santoso',
      position: 'Software Engineer',
      phoneNumber: '081234567890',
    },
  });
}

void main().finally(() => prisma.$disconnect());

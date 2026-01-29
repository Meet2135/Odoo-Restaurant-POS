
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error'], // Reduced logging for cleaner terminal
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

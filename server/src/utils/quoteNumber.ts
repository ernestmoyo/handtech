import prisma from '../config/database.js';
import { Prisma } from '@prisma/client';

export async function generateQuoteNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `QTE-${year}-`;

  // Use serializable transaction to prevent race conditions
  return await prisma.$transaction(async (tx) => {
    const lastQuote = await tx.quote.findFirst({
      where: { quoteNumber: { startsWith: prefix } },
      orderBy: { quoteNumber: 'desc' },
    });

    let nextNum = 1;
    if (lastQuote) {
      const lastNum = parseInt(lastQuote.quoteNumber.split('-')[2], 10);
      nextNum = lastNum + 1;
    }

    return `${prefix}${String(nextNum).padStart(5, '0')}`;
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  });
}

export async function generateJobNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `JOB-${year}-`;

  return await prisma.$transaction(async (tx) => {
    const lastJob = await tx.job.findFirst({
      where: { jobNumber: { startsWith: prefix } },
      orderBy: { jobNumber: 'desc' },
    });

    let nextNum = 1;
    if (lastJob) {
      const lastNum = parseInt(lastJob.jobNumber.split('-')[2], 10);
      nextNum = lastNum + 1;
    }

    return `${prefix}${String(nextNum).padStart(5, '0')}`;
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  });
}

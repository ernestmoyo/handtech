import { Prisma, ReminderType } from '@prisma/client';
import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

interface GetAllParams {
  userId: string;
  type?: ReminderType;
  isDismissed?: boolean;
}

export async function getAll({ userId, type, isDismissed }: GetAllParams) {
  const where: Prisma.ReminderWhereInput = { userId };

  if (type) where.type = type;
  if (isDismissed !== undefined) where.isDismissed = isDismissed;

  const reminders = await prisma.reminder.findMany({
    where,
    include: {
      job: { select: { id: true, jobNumber: true, title: true, status: true } },
    },
    orderBy: { dueDate: 'asc' },
  });

  return reminders;
}

export async function create(data: {
  type: ReminderType;
  title: string;
  message?: string;
  dueDate: Date;
  jobId?: string;
  userId: string;
}) {
  if (data.jobId) {
    const job = await prisma.job.findUnique({ where: { id: data.jobId } });
    if (!job) {
      throw new AppError('Job not found', 404, 'NOT_FOUND');
    }
  }

  const reminder = await prisma.reminder.create({
    data: {
      type: data.type,
      title: data.title,
      message: data.message,
      dueDate: data.dueDate,
      jobId: data.jobId,
      userId: data.userId,
    },
    include: {
      job: { select: { id: true, jobNumber: true, title: true } },
    },
  });

  return reminder;
}

export async function dismiss(id: string, userId: string) {
  const reminder = await prisma.reminder.findUnique({ where: { id } });

  if (!reminder) {
    throw new AppError('Reminder not found', 404, 'NOT_FOUND');
  }

  if (reminder.userId !== userId) {
    throw new AppError('Not authorized to dismiss this reminder', 403, 'FORBIDDEN');
  }

  const updated = await prisma.reminder.update({
    where: { id },
    data: { isDismissed: true },
  });

  return updated;
}

export async function remove(id: string, userId: string) {
  const reminder = await prisma.reminder.findUnique({ where: { id } });

  if (!reminder) {
    throw new AppError('Reminder not found', 404, 'NOT_FOUND');
  }

  if (reminder.userId !== userId) {
    throw new AppError('Not authorized to delete this reminder', 403, 'FORBIDDEN');
  }

  await prisma.reminder.delete({ where: { id } });

  return { message: 'Reminder deleted successfully' };
}

export async function getUpcoming(userId: string) {
  const now = new Date();
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

  const reminders = await prisma.reminder.findMany({
    where: {
      userId,
      isDismissed: false,
      dueDate: {
        gte: now,
        lte: sevenDaysFromNow,
      },
    },
    include: {
      job: { select: { id: true, jobNumber: true, title: true, status: true } },
    },
    orderBy: { dueDate: 'asc' },
  });

  return reminders;
}

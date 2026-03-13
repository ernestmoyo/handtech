import { Prisma } from '@prisma/client';
import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

interface GetEntriesParams {
  startDate?: Date;
  endDate?: Date;
  technicianId?: string;
}

export async function getEntries({ startDate, endDate, technicianId }: GetEntriesParams = {}) {
  const where: Prisma.ScheduleEntryWhereInput = {};

  if (technicianId) {
    where.technicianId = technicianId;
  }

  if (startDate || endDate) {
    where.startTime = {};
    if (startDate) where.startTime.gte = startDate;
    if (endDate) where.startTime.lte = endDate;
  }

  const entries = await prisma.scheduleEntry.findMany({
    where,
    include: {
      job: {
        select: {
          id: true,
          jobNumber: true,
          title: true,
          serviceType: true,
          status: true,
          siteAddress: true,
          client: { select: { id: true, firstName: true, lastName: true, phone: true } },
        },
      },
      technician: {
        include: {
          user: { select: { firstName: true, lastName: true } },
        },
      },
    },
    orderBy: { startTime: 'asc' },
  });

  return entries;
}

export async function createEntry(data: {
  jobId: string;
  technicianId: string;
  startTime: Date;
  endTime: Date;
  notes?: string;
}) {
  const job = await prisma.job.findUnique({ where: { id: data.jobId } });
  if (!job) {
    throw new AppError('Job not found', 404, 'NOT_FOUND');
  }

  const technician = await prisma.technician.findUnique({ where: { id: data.technicianId } });
  if (!technician) {
    throw new AppError('Technician not found', 404, 'NOT_FOUND');
  }

  // Check for overlapping entries
  const overlap = await prisma.scheduleEntry.findFirst({
    where: {
      technicianId: data.technicianId,
      OR: [
        {
          startTime: { lte: data.startTime },
          endTime: { gt: data.startTime },
        },
        {
          startTime: { lt: data.endTime },
          endTime: { gte: data.endTime },
        },
        {
          startTime: { gte: data.startTime },
          endTime: { lte: data.endTime },
        },
      ],
    },
  });

  if (overlap) {
    throw new AppError('Schedule entry overlaps with an existing entry', 409, 'SCHEDULE_CONFLICT');
  }

  const entry = await prisma.scheduleEntry.create({
    data: {
      jobId: data.jobId,
      technicianId: data.technicianId,
      startTime: data.startTime,
      endTime: data.endTime,
      notes: data.notes,
    },
    include: {
      job: { select: { id: true, jobNumber: true, title: true } },
      technician: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });

  return entry;
}

export async function updateEntry(
  id: string,
  data: {
    startTime?: Date;
    endTime?: Date;
    notes?: string;
  },
) {
  const existing = await prisma.scheduleEntry.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Schedule entry not found', 404, 'NOT_FOUND');
  }

  const startTime = data.startTime || existing.startTime;
  const endTime = data.endTime || existing.endTime;

  // Check for overlapping entries (excluding this one)
  if (data.startTime || data.endTime) {
    const overlap = await prisma.scheduleEntry.findFirst({
      where: {
        id: { not: id },
        technicianId: existing.technicianId,
        OR: [
          {
            startTime: { lte: startTime },
            endTime: { gt: startTime },
          },
          {
            startTime: { lt: endTime },
            endTime: { gte: endTime },
          },
          {
            startTime: { gte: startTime },
            endTime: { lte: endTime },
          },
        ],
      },
    });

    if (overlap) {
      throw new AppError('Schedule entry overlaps with an existing entry', 409, 'SCHEDULE_CONFLICT');
    }
  }

  const entry = await prisma.scheduleEntry.update({
    where: { id },
    data: {
      startTime: data.startTime,
      endTime: data.endTime,
      notes: data.notes,
    },
    include: {
      job: { select: { id: true, jobNumber: true, title: true } },
      technician: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });

  return entry;
}

export async function deleteEntry(id: string) {
  const existing = await prisma.scheduleEntry.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Schedule entry not found', 404, 'NOT_FOUND');
  }

  await prisma.scheduleEntry.delete({ where: { id } });

  return { message: 'Schedule entry deleted successfully' };
}

export async function getAvailability(technicianId: string, date: Date) {
  const technician = await prisma.technician.findUnique({ where: { id: technicianId } });
  if (!technician) {
    throw new AppError('Technician not found', 404, 'NOT_FOUND');
  }

  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(23, 59, 59, 999);

  const entries = await prisma.scheduleEntry.findMany({
    where: {
      technicianId,
      startTime: { gte: dayStart },
      endTime: { lte: dayEnd },
    },
    orderBy: { startTime: 'asc' },
    select: {
      startTime: true,
      endTime: true,
      job: { select: { id: true, jobNumber: true, title: true } },
    },
  });

  // Working hours: 7:00 AM - 5:00 PM
  const workStart = new Date(date);
  workStart.setHours(7, 0, 0, 0);
  const workEnd = new Date(date);
  workEnd.setHours(17, 0, 0, 0);

  const busySlots = entries.map((e) => ({
    start: e.startTime,
    end: e.endTime,
    job: e.job,
  }));

  const freeSlots: { start: Date; end: Date }[] = [];
  let current = workStart;

  for (const slot of busySlots) {
    if (current < slot.start) {
      freeSlots.push({ start: new Date(current), end: new Date(slot.start) });
    }
    if (slot.end > current) {
      current = new Date(slot.end);
    }
  }

  if (current < workEnd) {
    freeSlots.push({ start: new Date(current), end: new Date(workEnd) });
  }

  return {
    technicianId,
    date,
    isAvailable: technician.isAvailable,
    busySlots,
    freeSlots,
  };
}

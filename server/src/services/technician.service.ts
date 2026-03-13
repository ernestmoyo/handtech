import { Prisma, ServiceType } from '@prisma/client';
import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

interface GetAllParams {
  specialization?: ServiceType;
  isAvailable?: boolean;
}

export async function getAll({ specialization, isAvailable }: GetAllParams = {}) {
  const where: Prisma.TechnicianWhereInput = {};

  if (specialization) {
    where.specializations = { has: specialization };
  }

  if (isAvailable !== undefined) {
    where.isAvailable = isAvailable;
  }

  const technicians = await prisma.technician.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return technicians;
}

export async function getById(id: string) {
  const technician = await prisma.technician.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
        },
      },
    },
  });

  if (!technician) {
    throw new AppError('Technician not found', 404, 'NOT_FOUND');
  }

  return technician;
}

export async function create(data: {
  userId: string;
  employeeCode: string;
  specializations: ServiceType[];
  certifications?: string[];
  hireDate: Date;
  isAvailable?: boolean;
}) {
  const user = await prisma.user.findUnique({ where: { id: data.userId } });
  if (!user) {
    throw new AppError('User not found', 404, 'NOT_FOUND');
  }

  const existingTech = await prisma.technician.findUnique({ where: { userId: data.userId } });
  if (existingTech) {
    throw new AppError('User already has a technician profile', 409, 'ALREADY_EXISTS');
  }

  const existingCode = await prisma.technician.findUnique({ where: { employeeCode: data.employeeCode } });
  if (existingCode) {
    throw new AppError('Employee code already in use', 409, 'CODE_EXISTS');
  }

  const technician = await prisma.technician.create({
    data: {
      userId: data.userId,
      employeeCode: data.employeeCode,
      specializations: data.specializations,
      certifications: data.certifications || [],
      hireDate: data.hireDate,
      isAvailable: data.isAvailable ?? true,
    },
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      },
    },
  });

  return technician;
}

export async function update(
  id: string,
  data: {
    specializations?: ServiceType[];
    certifications?: string[];
    isAvailable?: boolean;
    employeeCode?: string;
  },
) {
  const existing = await prisma.technician.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Technician not found', 404, 'NOT_FOUND');
  }

  if (data.employeeCode && data.employeeCode !== existing.employeeCode) {
    const codeExists = await prisma.technician.findUnique({ where: { employeeCode: data.employeeCode } });
    if (codeExists) {
      throw new AppError('Employee code already in use', 409, 'CODE_EXISTS');
    }
  }

  const technician = await prisma.technician.update({
    where: { id },
    data,
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true, email: true, phone: true },
      },
    },
  });

  return technician;
}

export async function getJobs(technicianId: string, page = 1, limit = 20) {
  const technician = await prisma.technician.findUnique({ where: { id: technicianId } });
  if (!technician) {
    throw new AppError('Technician not found', 404, 'NOT_FOUND');
  }

  const where: Prisma.JobWhereInput = { technicianId };

  const [data, total] = await Promise.all([
    prisma.job.findMany({
      where,
      include: {
        client: { select: { id: true, firstName: true, lastName: true, companyName: true } },
        quote: { select: { id: true, quoteNumber: true } },
      },
      orderBy: { scheduledDate: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.job.count({ where }),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getSchedule(technicianId: string, startDate?: Date, endDate?: Date) {
  const technician = await prisma.technician.findUnique({ where: { id: technicianId } });
  if (!technician) {
    throw new AppError('Technician not found', 404, 'NOT_FOUND');
  }

  const where: Prisma.ScheduleEntryWhereInput = { technicianId };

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
    },
    orderBy: { startTime: 'asc' },
  });

  return entries;
}

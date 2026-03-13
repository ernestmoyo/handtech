import { Prisma, JobStatus, ServiceType } from '@prisma/client';
import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateJobNumber } from '../utils/quoteNumber.js';

interface GetAllParams {
  page?: number;
  limit?: number;
  status?: JobStatus;
  serviceType?: ServiceType;
  technicianId?: string;
}

export async function getAll({ page = 1, limit = 20, status, serviceType, technicianId }: GetAllParams) {
  const where: Prisma.JobWhereInput = {};

  if (status) where.status = status;
  if (serviceType) where.serviceType = serviceType;
  if (technicianId) where.technicianId = technicianId;

  const [data, total] = await Promise.all([
    prisma.job.findMany({
      where,
      include: {
        client: { select: { id: true, firstName: true, lastName: true, companyName: true, phone: true } },
        technician: { include: { user: { select: { firstName: true, lastName: true } } } },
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

export async function getById(id: string) {
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      client: true,
      technician: { include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } } } },
      quote: true,
      scheduleEntries: true,
      reminders: true,
    },
  });

  if (!job) {
    throw new AppError('Job not found', 404, 'NOT_FOUND');
  }

  return job;
}

export async function create(data: {
  clientId: string;
  serviceType: ServiceType;
  title: string;
  description?: string;
  siteAddress: string;
  scheduledDate: Date;
  totalCost: number;
  technicianId?: string;
  quoteId?: string;
  notes?: string;
}) {
  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client) {
    throw new AppError('Client not found', 404, 'NOT_FOUND');
  }

  if (data.technicianId) {
    const technician = await prisma.technician.findUnique({ where: { id: data.technicianId } });
    if (!technician) {
      throw new AppError('Technician not found', 404, 'NOT_FOUND');
    }
  }

  const jobNumber = await generateJobNumber();
  const requiresCOC = data.serviceType === 'ELECTRICAL';

  const job = await prisma.job.create({
    data: {
      jobNumber,
      clientId: data.clientId,
      technicianId: data.technicianId,
      quoteId: data.quoteId,
      serviceType: data.serviceType,
      title: data.title,
      description: data.description,
      siteAddress: data.siteAddress,
      scheduledDate: data.scheduledDate,
      totalCost: data.totalCost,
      requiresCOC,
      notes: data.notes,
    },
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  return job;
}

export async function update(
  id: string,
  data: {
    serviceType?: ServiceType;
    title?: string;
    description?: string;
    siteAddress?: string;
    scheduledDate?: Date;
    totalCost?: number;
    notes?: string;
  },
) {
  const existing = await prisma.job.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Job not found', 404, 'NOT_FOUND');
  }

  const updateData: Prisma.JobUpdateInput = { ...data };

  if (data.serviceType) {
    updateData.requiresCOC = data.serviceType === 'ELECTRICAL';
  }

  const job = await prisma.job.update({
    where: { id },
    data: updateData,
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
      technician: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });

  return job;
}

export async function updateStatus(id: string, status: JobStatus) {
  const existing = await prisma.job.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Job not found', 404, 'NOT_FOUND');
  }

  const updateData: Prisma.JobUpdateInput = { status };

  if (status === 'IN_PROGRESS' && !existing.startedAt) {
    updateData.startedAt = new Date();
  }

  if (status === 'COMPLETED') {
    updateData.completedAt = new Date();
  }

  const job = await prisma.job.update({
    where: { id },
    data: updateData,
  });

  return job;
}

export async function updateCompliance(
  id: string,
  data: { cocIssued?: boolean; sansCompliant?: boolean },
) {
  const existing = await prisma.job.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Job not found', 404, 'NOT_FOUND');
  }

  if (!existing.requiresCOC) {
    throw new AppError('This job does not require compliance documentation', 400, 'COMPLIANCE_NOT_REQUIRED');
  }

  const job = await prisma.job.update({
    where: { id },
    data: {
      cocIssued: data.cocIssued,
      sansCompliant: data.sansCompliant,
    },
  });

  return job;
}

export async function assignTechnician(id: string, technicianId: string) {
  const existing = await prisma.job.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Job not found', 404, 'NOT_FOUND');
  }

  const technician = await prisma.technician.findUnique({ where: { id: technicianId } });
  if (!technician) {
    throw new AppError('Technician not found', 404, 'NOT_FOUND');
  }

  const job = await prisma.job.update({
    where: { id },
    data: { technicianId },
    include: {
      technician: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });

  return job;
}

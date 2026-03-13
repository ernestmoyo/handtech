import { Prisma, LeadStatus, ServiceType } from '@prisma/client';
import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

interface GetAllParams {
  page?: number;
  limit?: number;
  status?: LeadStatus;
  serviceType?: ServiceType;
  technicianId?: string;
}

export async function getAll({ page = 1, limit = 20, status, serviceType, technicianId }: GetAllParams) {
  const where: Prisma.LeadWhereInput = {};

  if (status) where.status = status;
  if (serviceType) where.serviceType = serviceType;
  if (technicianId) where.technicianId = technicianId;

  const [data, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      include: {
        client: { select: { id: true, firstName: true, lastName: true, companyName: true, phone: true, email: true } },
        technician: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.lead.count({ where }),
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
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      client: true,
      technician: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
      quotes: true,
    },
  });

  if (!lead) {
    throw new AppError('Lead not found', 404, 'NOT_FOUND');
  }

  return lead;
}

export async function create(data: {
  clientId: string;
  serviceType: ServiceType;
  title: string;
  description?: string;
  estimatedValue?: number;
  source?: string;
  siteAddress?: string;
  priority?: number;
  followUpDate?: Date;
  technicianId?: string;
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

  const lead = await prisma.lead.create({
    data: {
      clientId: data.clientId,
      serviceType: data.serviceType,
      title: data.title,
      description: data.description,
      estimatedValue: data.estimatedValue,
      source: data.source,
      siteAddress: data.siteAddress,
      priority: data.priority,
      followUpDate: data.followUpDate,
      technicianId: data.technicianId,
    },
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  return lead;
}

export async function update(
  id: string,
  data: {
    serviceType?: ServiceType;
    title?: string;
    description?: string;
    estimatedValue?: number;
    source?: string;
    siteAddress?: string;
    priority?: number;
    followUpDate?: Date;
    lostReason?: string;
  },
) {
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Lead not found', 404, 'NOT_FOUND');
  }

  const lead = await prisma.lead.update({
    where: { id },
    data,
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
      technician: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });

  return lead;
}

export async function updateStatus(id: string, status: LeadStatus, lostReason?: string) {
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Lead not found', 404, 'NOT_FOUND');
  }

  const updateData: Prisma.LeadUpdateInput = { status };

  if (status === 'COMPLETED' || status === 'LOST') {
    updateData.closedAt = new Date();
  }

  if (status === 'LOST' && lostReason) {
    updateData.lostReason = lostReason;
  }

  const lead = await prisma.lead.update({
    where: { id },
    data: updateData,
  });

  return lead;
}

export async function assignTechnician(id: string, technicianId: string) {
  const existing = await prisma.lead.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Lead not found', 404, 'NOT_FOUND');
  }

  const technician = await prisma.technician.findUnique({ where: { id: technicianId } });
  if (!technician) {
    throw new AppError('Technician not found', 404, 'NOT_FOUND');
  }

  const lead = await prisma.lead.update({
    where: { id },
    data: { technicianId },
    include: {
      technician: { include: { user: { select: { firstName: true, lastName: true } } } },
    },
  });

  return lead;
}

export async function getPipeline() {
  const statuses: LeadStatus[] = ['NEW', 'CONTACTED', 'QUOTE_SENT', 'IN_PROGRESS', 'COMPLETED', 'LOST'];

  const pipeline = await Promise.all(
    statuses.map(async (status) => {
      const leads = await prisma.lead.findMany({
        where: { status },
        include: {
          client: { select: { id: true, firstName: true, lastName: true, companyName: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return {
        status,
        count: leads.length,
        leads,
      };
    }),
  );

  return pipeline;
}

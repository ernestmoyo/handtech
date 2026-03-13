import { Prisma, ServiceType, ClientType } from '@prisma/client';
import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

interface GetAllParams {
  page?: number;
  limit?: number;
  search?: string;
  clientType?: ClientType;
  serviceType?: ServiceType;
}

export async function getAll({ page = 1, limit = 20, search, clientType, serviceType }: GetAllParams) {
  const where: Prisma.ClientWhereInput = { isActive: true };

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { companyName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
    ];
  }

  if (clientType) {
    where.clientType = clientType;
  }

  if (serviceType) {
    where.serviceInterests = {
      some: { serviceType },
    };
  }

  const [data, total] = await Promise.all([
    prisma.client.findMany({
      where,
      include: { serviceInterests: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.client.count({ where }),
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
  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      serviceInterests: true,
      communications: { orderBy: { date: 'desc' } },
      leads: { orderBy: { createdAt: 'desc' } },
      quotes: { orderBy: { createdAt: 'desc' } },
      jobs: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!client) {
    throw new AppError('Client not found', 404, 'NOT_FOUND');
  }

  return client;
}

export async function create(data: {
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  altPhone?: string;
  companyName?: string;
  clientType?: ClientType;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  source?: string;
  notes?: string;
  serviceInterests?: ServiceType[];
}) {
  const { serviceInterests, ...clientData } = data;

  const client = await prisma.client.create({
    data: {
      ...clientData,
      serviceInterests: serviceInterests?.length
        ? {
            create: serviceInterests.map((serviceType) => ({ serviceType })),
          }
        : undefined,
    },
    include: { serviceInterests: true },
  });

  return client;
}

export async function update(
  id: string,
  data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    altPhone?: string;
    companyName?: string;
    clientType?: ClientType;
    address?: string;
    city?: string;
    province?: string;
    postalCode?: string;
    source?: string;
    notes?: string;
    serviceInterests?: ServiceType[];
  },
) {
  const existing = await prisma.client.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Client not found', 404, 'NOT_FOUND');
  }

  const { serviceInterests, ...clientData } = data;

  const client = await prisma.client.update({
    where: { id },
    data: {
      ...clientData,
      serviceInterests: serviceInterests
        ? {
            deleteMany: {},
            create: serviceInterests.map((serviceType) => ({ serviceType })),
          }
        : undefined,
    },
    include: { serviceInterests: true },
  });

  return client;
}

export async function remove(id: string) {
  const existing = await prisma.client.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Client not found', 404, 'NOT_FOUND');
  }

  await prisma.client.update({
    where: { id },
    data: { isActive: false },
  });

  return { message: 'Client deleted successfully' };
}

export async function addCommunication(
  clientId: string,
  data: { type: string; subject?: string; content: string; date?: Date },
) {
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) {
    throw new AppError('Client not found', 404, 'NOT_FOUND');
  }

  const communication = await prisma.communication.create({
    data: {
      clientId,
      type: data.type,
      subject: data.subject,
      content: data.content,
      date: data.date || new Date(),
    },
  });

  return communication;
}

export async function getCommunications(clientId: string) {
  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) {
    throw new AppError('Client not found', 404, 'NOT_FOUND');
  }

  const communications = await prisma.communication.findMany({
    where: { clientId },
    orderBy: { date: 'desc' },
  });

  return communications;
}

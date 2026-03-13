import { Prisma, QuoteStatus, ServiceType } from '@prisma/client';
import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateQuoteNumber, generateJobNumber } from '../utils/quoteNumber.js';

const VAT_RATE = 15;

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

interface GetAllParams {
  page?: number;
  limit?: number;
  status?: QuoteStatus;
  serviceType?: ServiceType;
  clientId?: string;
}

export async function getAll({ page = 1, limit = 20, status, serviceType, clientId }: GetAllParams) {
  const where: Prisma.QuoteWhereInput = {};

  if (status) where.status = status;
  if (serviceType) where.serviceType = serviceType;
  if (clientId) where.clientId = clientId;

  const [data, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      include: {
        client: { select: { id: true, firstName: true, lastName: true, companyName: true, email: true } },
        lead: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.quote.count({ where }),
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
  const quote = await prisma.quote.findUnique({
    where: { id },
    include: {
      client: true,
      lead: true,
      job: true,
    },
  });

  if (!quote) {
    throw new AppError('Quote not found', 404, 'NOT_FOUND');
  }

  return quote;
}

function calculateTotals(lineItems: LineItem[]) {
  const subtotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const vatAmount = subtotal * (VAT_RATE / 100);
  const totalAmount = subtotal + vatAmount;

  return {
    subtotal: new Prisma.Decimal(subtotal.toFixed(2)),
    vatAmount: new Prisma.Decimal(vatAmount.toFixed(2)),
    totalAmount: new Prisma.Decimal(totalAmount.toFixed(2)),
  };
}

export async function create(data: {
  clientId: string;
  leadId?: string;
  serviceType: ServiceType;
  description: string;
  lineItems: LineItem[];
  siteAddress: string;
  validUntil: Date;
  notes?: string;
}) {
  const client = await prisma.client.findUnique({ where: { id: data.clientId } });
  if (!client) {
    throw new AppError('Client not found', 404, 'NOT_FOUND');
  }

  if (data.leadId) {
    const lead = await prisma.lead.findUnique({ where: { id: data.leadId } });
    if (!lead) {
      throw new AppError('Lead not found', 404, 'NOT_FOUND');
    }
  }

  const quoteNumber = await generateQuoteNumber();
  const { subtotal, vatAmount, totalAmount } = calculateTotals(data.lineItems);

  const quote = await prisma.quote.create({
    data: {
      quoteNumber,
      clientId: data.clientId,
      leadId: data.leadId,
      serviceType: data.serviceType,
      description: data.description,
      lineItems: data.lineItems as unknown as Prisma.InputJsonValue,
      subtotal,
      vatRate: VAT_RATE,
      vatAmount,
      totalAmount,
      siteAddress: data.siteAddress,
      validUntil: data.validUntil,
      notes: data.notes,
    },
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  return quote;
}

export async function update(
  id: string,
  data: {
    serviceType?: ServiceType;
    description?: string;
    lineItems?: LineItem[];
    siteAddress?: string;
    validUntil?: Date;
    notes?: string;
  },
) {
  const existing = await prisma.quote.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Quote not found', 404, 'NOT_FOUND');
  }

  if (existing.status !== 'DRAFT') {
    throw new AppError('Only draft quotes can be edited', 400, 'INVALID_STATUS');
  }

  const updateData: Prisma.QuoteUpdateInput = {
    serviceType: data.serviceType,
    description: data.description,
    siteAddress: data.siteAddress,
    validUntil: data.validUntil,
    notes: data.notes,
  };

  if (data.lineItems) {
    const { subtotal, vatAmount, totalAmount } = calculateTotals(data.lineItems);
    updateData.lineItems = data.lineItems as unknown as Prisma.InputJsonValue;
    updateData.subtotal = subtotal;
    updateData.vatAmount = vatAmount;
    updateData.totalAmount = totalAmount;
  }

  const quote = await prisma.quote.update({
    where: { id },
    data: updateData,
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  return quote;
}

export async function updateStatus(id: string, status: QuoteStatus) {
  const existing = await prisma.quote.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError('Quote not found', 404, 'NOT_FOUND');
  }

  const updateData: Prisma.QuoteUpdateInput = { status };

  if (status === 'SENT') {
    updateData.sentAt = new Date();
  } else if (status === 'ACCEPTED') {
    updateData.acceptedAt = new Date();
  } else if (status === 'DECLINED') {
    updateData.declinedAt = new Date();
  }

  const quote = await prisma.quote.update({
    where: { id },
    data: updateData,
  });

  return quote;
}

export async function convertToJob(
  id: string,
  data: { scheduledDate: Date; technicianId?: string; title?: string },
) {
  const quote = await prisma.quote.findUnique({
    where: { id },
    include: { client: true },
  });

  if (!quote) {
    throw new AppError('Quote not found', 404, 'NOT_FOUND');
  }

  if (quote.status !== 'ACCEPTED') {
    throw new AppError('Only accepted quotes can be converted to jobs', 400, 'INVALID_STATUS');
  }

  const existingJob = await prisma.job.findUnique({ where: { quoteId: id } });
  if (existingJob) {
    throw new AppError('A job already exists for this quote', 400, 'JOB_EXISTS');
  }

  const jobNumber = await generateJobNumber();
  const requiresCOC = quote.serviceType === 'ELECTRICAL';

  const job = await prisma.job.create({
    data: {
      jobNumber,
      quoteId: id,
      clientId: quote.clientId,
      technicianId: data.technicianId,
      serviceType: quote.serviceType,
      title: data.title || quote.description,
      description: quote.description,
      siteAddress: quote.siteAddress,
      scheduledDate: data.scheduledDate,
      totalCost: quote.totalAmount,
      requiresCOC,
    },
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
      quote: { select: { id: true, quoteNumber: true } },
    },
  });

  return job;
}

export async function duplicate(id: string) {
  const original = await prisma.quote.findUnique({ where: { id } });

  if (!original) {
    throw new AppError('Quote not found', 404, 'NOT_FOUND');
  }

  const quoteNumber = await generateQuoteNumber();

  const quote = await prisma.quote.create({
    data: {
      quoteNumber,
      clientId: original.clientId,
      leadId: original.leadId,
      serviceType: original.serviceType,
      status: 'DRAFT',
      description: original.description,
      lineItems: original.lineItems as Prisma.InputJsonValue,
      subtotal: original.subtotal,
      vatRate: original.vatRate,
      vatAmount: original.vatAmount,
      totalAmount: original.totalAmount,
      siteAddress: original.siteAddress,
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      notes: original.notes,
    },
    include: {
      client: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  return quote;
}

import { z } from 'zod';

const lineItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.number().positive(),
  unitPrice: z.number().min(0),
  total: z.number().min(0),
});

export const createQuoteSchema = z.object({
  clientId: z.string().uuid('Invalid client ID'),
  leadId: z.string().uuid('Invalid lead ID').optional(),
  serviceType: z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING']),
  description: z.string().min(1, 'Description is required'),
  lineItems: z.array(lineItemSchema).min(1, 'At least one line item is required'),
  siteAddress: z.string().min(1, 'Site address is required'),
  validUntil: z.string().datetime(),
  notes: z.string().optional(),
});

export const updateQuoteSchema = createQuoteSchema.partial();

export const updateQuoteStatusSchema = z.object({
  status: z.enum(['DRAFT', 'SENT', 'ACCEPTED', 'DECLINED']),
});

export const convertQuoteSchema = z.object({
  scheduledDate: z.string().min(1, 'Scheduled date is required'),
  technicianId: z.string().uuid('Invalid technician ID').optional(),
  title: z.string().optional(),
});

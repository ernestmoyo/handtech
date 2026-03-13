import { z } from 'zod';

export const createLeadSchema = z.object({
  clientId: z.string().uuid('Invalid client ID'),
  technicianId: z.string().uuid('Invalid technician ID').optional(),
  serviceType: z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING']),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  estimatedValue: z.number().positive().optional(),
  source: z.string().optional(),
  siteAddress: z.string().optional(),
  priority: z.number().int().min(1).max(5).default(3),
  followUpDate: z.string().datetime().optional(),
});

export const updateLeadSchema = createLeadSchema.partial();

export const updateLeadStatusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'QUOTE_SENT', 'IN_PROGRESS', 'COMPLETED', 'LOST']),
  lostReason: z.string().optional(),
});

export const assignLeadTechnicianSchema = z.object({
  technicianId: z.string().uuid('Invalid technician ID'),
});

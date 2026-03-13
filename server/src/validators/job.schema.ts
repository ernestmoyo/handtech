import { z } from 'zod';

export const createJobSchema = z.object({
  clientId: z.string().uuid('Invalid client ID'),
  technicianId: z.string().uuid('Invalid technician ID').optional(),
  serviceType: z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING']),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  siteAddress: z.string().min(1, 'Site address is required'),
  scheduledDate: z.string().datetime(),
  totalCost: z.number().min(0),
  notes: z.string().optional(),
});

export const updateJobSchema = createJobSchema.partial();

export const updateJobStatusSchema = z.object({
  status: z.enum(['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD']),
});

export const updateJobComplianceSchema = z.object({
  cocIssued: z.boolean().optional(),
  sansCompliant: z.boolean().optional(),
});

export const assignTechnicianSchema = z.object({
  technicianId: z.string().uuid('Invalid technician ID'),
});

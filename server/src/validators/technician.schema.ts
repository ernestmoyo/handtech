import { z } from 'zod';

export const createTechnicianSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  employeeCode: z.string().min(1, 'Employee code is required'),
  specializations: z.array(z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING'])).min(1),
  certifications: z.array(z.string()).optional().default([]),
  hireDate: z.string().datetime(),
});

export const updateTechnicianSchema = z.object({
  specializations: z.array(z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING'])).optional(),
  certifications: z.array(z.string()).optional(),
  isAvailable: z.boolean().optional(),
});

import { z } from 'zod';

export const createEntrySchema = z.object({
  jobId: z.string().uuid('Invalid job ID'),
  technicianId: z.string().uuid('Invalid technician ID'),
  startTime: z.string().datetime({ message: 'Invalid start time' }).or(z.string().min(1, 'Start time is required')),
  endTime: z.string().datetime({ message: 'Invalid end time' }).or(z.string().min(1, 'End time is required')),
  notes: z.string().optional(),
});

export const updateEntrySchema = z.object({
  startTime: z.string().datetime().or(z.string().min(1)).optional(),
  endTime: z.string().datetime().or(z.string().min(1)).optional(),
  notes: z.string().optional(),
});

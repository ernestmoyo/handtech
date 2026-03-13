import { z } from 'zod';

export const createReminderSchema = z.object({
  type: z.enum(['MAINTENANCE', 'FOLLOW_UP', 'QUOTE_EXPIRY', 'JOB_UPCOMING'], {
    required_error: 'Reminder type is required',
  }),
  title: z.string().min(1, 'Title is required').max(200),
  message: z.string().optional(),
  dueDate: z.string().min(1, 'Due date is required'),
  jobId: z.string().uuid('Invalid job ID').optional(),
  userId: z.string().uuid('Invalid user ID'),
});

import { z } from 'zod';

const saPhoneRegex = /^(\+27|0)[6-8][0-9]{8}$/;

export const createClientSchema = z.object({
  companyName: z.string().optional(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().regex(saPhoneRegex, 'Must be a valid SA phone number'),
  altPhone: z.string().regex(saPhoneRegex, 'Must be a valid SA phone number').optional().or(z.literal('')),
  clientType: z.enum(['RESIDENTIAL', 'COMMERCIAL']).default('RESIDENTIAL'),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  serviceInterests: z.array(z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING'])).optional(),
});

export const updateClientSchema = createClientSchema.partial();

export const createCommunicationSchema = z.object({
  type: z.string().min(1, 'Type is required'),
  subject: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  date: z.string().datetime().optional(),
});

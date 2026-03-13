import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';
import { SERVICE_TYPES, CLIENT_SOURCES, PROVINCES } from '@/lib/constants';
import type { Client } from '@/types';

const saPhoneRegex = /^(\+27|0)\d{9}$/;

const clientSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  companyName: z.string().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(saPhoneRegex, 'Enter a valid SA phone number (e.g. 0821234567 or +27821234567)'),
  altPhone: z
    .string()
    .optional()
    .refine((val) => !val || saPhoneRegex.test(val), {
      message: 'Enter a valid SA phone number',
    }),
  clientType: z.enum(['RESIDENTIAL', 'COMMERCIAL']),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  source: z.string().optional(),
  notes: z.string().optional(),
  serviceInterests: z.array(z.string()).optional(),
});

export type ClientFormValues = z.infer<typeof clientSchema>;

interface ClientFormProps {
  client?: Client;
  onSubmit: (values: ClientFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export default function ClientForm({ client, onSubmit, onCancel, isSubmitting }: ClientFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      firstName: client?.firstName ?? '',
      lastName: client?.lastName ?? '',
      companyName: client?.companyName ?? '',
      email: client?.email ?? '',
      phone: client?.phone ?? '',
      altPhone: client?.altPhone ?? '',
      clientType: client?.clientType ?? 'RESIDENTIAL',
      address: client?.address ?? '',
      city: client?.city ?? '',
      province: client?.province ?? '',
      postalCode: client?.postalCode ?? '',
      source: client?.source ?? '',
      notes: client?.notes ?? '',
      serviceInterests: client?.serviceInterests?.map((s) => s.serviceType) ?? [],
    },
  });

  const clientType = watch('clientType');
  const serviceInterests = watch('serviceInterests') ?? [];

  useEffect(() => {
    if (clientType === 'RESIDENTIAL') {
      setValue('companyName', '');
    }
  }, [clientType, setValue]);

  const toggleService = (value: string) => {
    const current = serviceInterests;
    if (current.includes(value)) {
      setValue(
        'serviceInterests',
        current.filter((s) => s !== value)
      );
    } else {
      setValue('serviceInterests', [...current, value]);
    }
  };

  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';
  const errorClass = 'mt-1 text-xs text-red-600';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Client Type */}
      <div>
        <label className={labelClass}>Client Type</label>
        <div className="flex gap-4 mt-1">
          {(['RESIDENTIAL', 'COMMERCIAL'] as const).map((type) => (
            <label
              key={type}
              className={cn(
                'flex items-center gap-2 cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors',
                clientType === type
                  ? 'border-navy-500 bg-navy-50 text-navy-700'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              )}
            >
              <input
                type="radio"
                value={type}
                {...register('clientType')}
                className="sr-only"
              />
              <span
                className={cn(
                  'h-4 w-4 rounded-full border-2 flex items-center justify-center',
                  clientType === type ? 'border-navy-600' : 'border-gray-400'
                )}
              >
                {clientType === type && (
                  <span className="h-2 w-2 rounded-full bg-navy-600" />
                )}
              </span>
              {type === 'RESIDENTIAL' ? 'Residential' : 'Commercial'}
            </label>
          ))}
        </div>
      </div>

      {/* Name fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>First Name *</label>
          <Input {...register('firstName')} placeholder="First name" />
          {errors.firstName && <p className={errorClass}>{errors.firstName.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Last Name *</label>
          <Input {...register('lastName')} placeholder="Last name" />
          {errors.lastName && <p className={errorClass}>{errors.lastName.message}</p>}
        </div>
      </div>

      {/* Company Name (commercial only) */}
      {clientType === 'COMMERCIAL' && (
        <div>
          <label className={labelClass}>Company Name</label>
          <Input {...register('companyName')} placeholder="Company name" />
        </div>
      )}

      {/* Contact Info */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Email</label>
          <Input type="email" {...register('email')} placeholder="email@example.com" />
          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Phone *</label>
          <Input {...register('phone')} placeholder="0821234567" />
          {errors.phone && <p className={errorClass}>{errors.phone.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Alternative Phone</label>
          <Input {...register('altPhone')} placeholder="0821234567" />
          {errors.altPhone && <p className={errorClass}>{errors.altPhone.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Source</label>
          <select
            {...register('source')}
            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
          >
            <option value="">Select source...</option>
            {CLIENT_SOURCES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Address */}
      <div>
        <label className={labelClass}>Street Address</label>
        <Input {...register('address')} placeholder="Street address" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>City</label>
          <Input {...register('city')} placeholder="City" />
        </div>
        <div>
          <label className={labelClass}>Province</label>
          <select
            {...register('province')}
            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
          >
            <option value="">Select province...</option>
            {PROVINCES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Postal Code</label>
          <Input {...register('postalCode')} placeholder="0000" />
        </div>
      </div>

      {/* Service Interests */}
      <div>
        <label className={labelClass}>Service Interests</label>
        <div className="mt-1 flex flex-wrap gap-3">
          {SERVICE_TYPES.map((st) => {
            const checked = serviceInterests.includes(st.value);
            return (
              <label
                key={st.value}
                className={cn(
                  'flex items-center gap-2 cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                  checked
                    ? 'border-navy-500 bg-navy-50 text-navy-700'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleService(st.value)}
                  className="h-4 w-4 rounded border-gray-300 text-navy-600 focus:ring-navy-500"
                />
                {st.label}
              </label>
            );
          })}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className={labelClass}>Notes</label>
        <textarea
          {...register('notes')}
          rows={3}
          placeholder="Additional notes..."
          className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {client ? 'Update Client' : 'Add Client'}
        </Button>
      </div>
    </form>
  );
}

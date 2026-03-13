import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { SERVICE_TYPES, CLIENT_SOURCES } from '@/lib/constants';
import { useClients, useTechnicians } from '@/hooks/useLeads';
import { Search, X } from 'lucide-react';
import type { Lead } from '@/types';

const leadSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  serviceType: z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING'], {
    required_error: 'Service type is required',
  }),
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  estimatedValue: z.coerce.number().min(0).optional(),
  source: z.string().optional(),
  siteAddress: z.string().optional(),
  priority: z.coerce.number().min(1).max(5).default(3),
  followUpDate: z.string().optional(),
  technicianId: z.string().optional(),
});

type LeadFormValues = z.infer<typeof leadSchema>;

interface LeadFormProps {
  initialData?: Lead;
  onSubmit: (data: LeadFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export default function LeadForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
}: LeadFormProps) {
  const [clientSearch, setClientSearch] = useState('');
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [selectedClientName, setSelectedClientName] = useState('');

  const { data: clientsData } = useClients(clientSearch);
  const { data: techniciansData } = useTechnicians();

  const clients = clientsData?.data ?? [];
  const technicians = techniciansData?.data ?? [];

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      clientId: initialData?.clientId ?? '',
      serviceType: initialData?.serviceType ?? undefined,
      title: initialData?.title ?? '',
      description: initialData?.description ?? '',
      estimatedValue: initialData?.estimatedValue
        ? parseFloat(initialData.estimatedValue)
        : undefined,
      source: initialData?.source ?? '',
      siteAddress: initialData?.siteAddress ?? '',
      priority: initialData?.priority ?? 3,
      followUpDate: initialData?.followUpDate
        ? initialData.followUpDate.slice(0, 10)
        : '',
      technicianId: initialData?.technicianId ?? '',
    },
  });

  const clientId = watch('clientId');

  useEffect(() => {
    if (initialData?.client) {
      const c = initialData.client;
      setSelectedClientName(
        c.companyName
          ? `${c.companyName} (${c.firstName} ${c.lastName})`
          : `${c.firstName} ${c.lastName}`
      );
    }
  }, [initialData]);

  const handleClientSelect = (client: (typeof clients)[0]) => {
    setValue('clientId', client.id);
    setSelectedClientName(
      client.companyName
        ? `${client.companyName} (${client.firstName} ${client.lastName})`
        : `${client.firstName} ${client.lastName}`
    );
    setShowClientDropdown(false);
    setClientSearch('');
  };

  const clearClient = () => {
    setValue('clientId', '');
    setSelectedClientName('');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Client selector */}
      <div>
        <Label required>Client</Label>
        <input type="hidden" {...register('clientId')} />
        {clientId && selectedClientName ? (
          <div className="mt-1 flex items-center gap-2 rounded-md border border-gray-300 bg-gray-50 px-3 py-2">
            <span className="flex-1 text-sm">{selectedClientName}</span>
            <button
              type="button"
              onClick={clearClient}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="relative mt-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search clients..."
                className="pl-9"
                value={clientSearch}
                onChange={(e) => {
                  setClientSearch(e.target.value);
                  setShowClientDropdown(true);
                }}
                onFocus={() => setShowClientDropdown(true)}
              />
            </div>
            {showClientDropdown && clients.length > 0 && (
              <ul className="absolute z-10 mt-1 max-h-48 w-full overflow-auto rounded-md border border-gray-200 bg-white shadow-lg">
                {clients.map((client) => (
                  <li key={client.id}>
                    <button
                      type="button"
                      className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                      onClick={() => handleClientSelect(client)}
                    >
                      <span className="font-medium">
                        {client.companyName
                          ? `${client.companyName}`
                          : `${client.firstName} ${client.lastName}`}
                      </span>
                      {client.companyName && (
                        <span className="ml-1 text-gray-500">
                          ({client.firstName} {client.lastName})
                        </span>
                      )}
                      <span className="ml-2 text-xs text-gray-400">
                        {client.phone}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {errors.clientId && (
          <p className="mt-1 text-xs text-red-600">{errors.clientId.message}</p>
        )}
      </div>

      {/* Title */}
      <div>
        <Label required>Title</Label>
        <Input className="mt-1" {...register('title')} placeholder="e.g. Solar panel installation for warehouse" />
        {errors.title && (
          <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
        )}
      </div>

      {/* Service Type & Priority row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label required>Service Type</Label>
          <select
            className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
            {...register('serviceType')}
          >
            <option value="">Select type...</option>
            {SERVICE_TYPES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
          {errors.serviceType && (
            <p className="mt-1 text-xs text-red-600">
              {errors.serviceType.message}
            </p>
          )}
        </div>
        <div>
          <Label>Priority (1-5)</Label>
          <select
            className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
            {...register('priority')}
          >
            {[1, 2, 3, 4, 5].map((p) => (
              <option key={p} value={p}>
                {p} - {p === 1 ? 'Low' : p === 2 ? 'Medium-Low' : p === 3 ? 'Medium' : p === 4 ? 'High' : 'Urgent'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <div>
        <Label>Description</Label>
        <textarea
          className="mt-1 flex min-h-[80px] w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
          {...register('description')}
          placeholder="Describe the lead details..."
          rows={3}
        />
      </div>

      {/* Estimated Value & Source row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Estimated Value (ZAR)</Label>
          <div className="relative mt-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
              R
            </span>
            <Input
              className="pl-7"
              type="number"
              step="0.01"
              min="0"
              {...register('estimatedValue')}
              placeholder="0.00"
            />
          </div>
        </div>
        <div>
          <Label>Source</Label>
          <select
            className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
            {...register('source')}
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

      {/* Site Address */}
      <div>
        <Label>Site Address</Label>
        <Input
          className="mt-1"
          {...register('siteAddress')}
          placeholder="Address where work will be performed"
        />
      </div>

      {/* Follow-up Date & Technician row */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Follow-up Date</Label>
          <Input className="mt-1" type="date" {...register('followUpDate')} />
        </div>
        <div>
          <Label>Assign Technician</Label>
          <select
            className="mt-1 flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
            {...register('technicianId')}
          >
            <option value="">Unassigned</option>
            {technicians.map((t) => (
              <option key={t.id} value={t.id}>
                {t.user?.firstName} {t.user?.lastName} ({t.employeeCode})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {initialData ? 'Update Lead' : 'Create Lead'}
        </Button>
      </div>
    </form>
  );
}

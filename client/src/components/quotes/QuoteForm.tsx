import { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SERVICE_TYPES } from '@/lib/constants';
import { formatZAR } from '@/lib/utils';
import { useClients } from '@/hooks/useClients';
import { Plus, Trash2 } from 'lucide-react';
import type { Quote } from '@/types';

const lineItemSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  quantity: z.coerce.number().min(1, 'Min 1'),
  unitPrice: z.coerce.number().min(0, 'Min 0'),
});

const quoteSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  serviceType: z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING'], {
    required_error: 'Service type is required',
  }),
  description: z.string().min(1, 'Description is required'),
  siteAddress: z.string().min(1, 'Site address is required'),
  validUntil: z.string().min(1, 'Valid until date is required'),
  notes: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1, 'At least one line item is required'),
});

export type QuoteFormValues = z.infer<typeof quoteSchema>;

interface QuoteFormProps {
  quote?: Quote;
  onSubmit: (values: QuoteFormValues) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export default function QuoteForm({ quote, onSubmit, onCancel, isSubmitting }: QuoteFormProps) {
  const { data: clientsData } = useClients({ limit: 200 });
  const clients = clientsData?.data ?? [];

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      clientId: quote?.clientId ?? '',
      serviceType: quote?.serviceType ?? undefined,
      description: quote?.description ?? '',
      siteAddress: quote?.siteAddress ?? '',
      validUntil: quote?.validUntil ? quote.validUntil.slice(0, 10) : '',
      notes: quote?.notes ?? '',
      lineItems: quote?.lineItems?.length
        ? quote.lineItems.map((li) => ({
            description: li.description,
            quantity: li.quantity,
            unitPrice: li.unitPrice,
          }))
        : [{ description: '', quantity: 1, unitPrice: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'lineItems',
  });

  const watchedLineItems = watch('lineItems');

  const subtotal = watchedLineItems.reduce((sum, item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    return sum + qty * price;
  }, 0);

  const vatAmount = subtotal * 0.15;
  const grandTotal = subtotal + vatAmount;

  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';
  const errorClass = 'mt-1 text-xs text-red-600';
  const selectClass =
    'flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Client Selector */}
      <div>
        <label className={labelClass}>Client *</label>
        <select {...register('clientId')} className={selectClass}>
          <option value="">Select a client...</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.firstName} {c.lastName}
              {c.companyName ? ` (${c.companyName})` : ''}
            </option>
          ))}
        </select>
        {errors.clientId && <p className={errorClass}>{errors.clientId.message}</p>}
      </div>

      {/* Service Type & Valid Until */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Service Type *</label>
          <select {...register('serviceType')} className={selectClass}>
            <option value="">Select service type...</option>
            {SERVICE_TYPES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
          {errors.serviceType && <p className={errorClass}>{errors.serviceType.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Valid Until *</label>
          <Input type="date" {...register('validUntil')} />
          {errors.validUntil && <p className={errorClass}>{errors.validUntil.message}</p>}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className={labelClass}>Description *</label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="Describe the work to be quoted..."
          className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
        />
        {errors.description && <p className={errorClass}>{errors.description.message}</p>}
      </div>

      {/* Site Address */}
      <div>
        <label className={labelClass}>Site Address *</label>
        <Input {...register('siteAddress')} placeholder="Physical address of the work site" />
        {errors.siteAddress && <p className={errorClass}>{errors.siteAddress.message}</p>}
      </div>

      {/* Line Items */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className={labelClass}>Line Items *</label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}
            className="gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Item
          </Button>
        </div>

        {errors.lineItems && !Array.isArray(errors.lineItems) && (
          <p className={errorClass}>{errors.lineItems.message}</p>
        )}

        <div className="space-y-3">
          {/* Header */}
          <div className="hidden sm:grid sm:grid-cols-12 gap-2 text-xs font-medium uppercase tracking-wider text-gray-500 px-1">
            <div className="col-span-5">Description</div>
            <div className="col-span-2">Quantity</div>
            <div className="col-span-2">Unit Price (ZAR)</div>
            <div className="col-span-2 text-right">Total</div>
            <div className="col-span-1" />
          </div>

          {fields.map((field, index) => {
            const qty = Number(watchedLineItems[index]?.quantity) || 0;
            const price = Number(watchedLineItems[index]?.unitPrice) || 0;
            const lineTotal = qty * price;

            return (
              <div
                key={field.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start rounded-md border border-gray-200 p-3 sm:border-0 sm:p-0"
              >
                <div className="sm:col-span-5">
                  <label className="text-xs text-gray-500 sm:hidden">Description</label>
                  <Input
                    {...register(`lineItems.${index}.description`)}
                    placeholder="Item description"
                  />
                  {errors.lineItems?.[index]?.description && (
                    <p className={errorClass}>{errors.lineItems[index]?.description?.message}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-gray-500 sm:hidden">Quantity</label>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    {...register(`lineItems.${index}.quantity`)}
                  />
                  {errors.lineItems?.[index]?.quantity && (
                    <p className={errorClass}>{errors.lineItems[index]?.quantity?.message}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs text-gray-500 sm:hidden">Unit Price</label>
                  <Input
                    type="number"
                    min={0}
                    step={0.01}
                    {...register(`lineItems.${index}.unitPrice`)}
                  />
                  {errors.lineItems?.[index]?.unitPrice && (
                    <p className={errorClass}>{errors.lineItems[index]?.unitPrice?.message}</p>
                  )}
                </div>
                <div className="sm:col-span-2 flex items-center justify-end">
                  <span className="text-sm font-medium text-gray-700 tabular-nums">
                    {formatZAR(lineTotal)}
                  </span>
                </div>
                <div className="sm:col-span-1 flex items-center justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => fields.length > 1 && remove(index)}
                    disabled={fields.length <= 1}
                    className="h-8 w-8 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Totals */}
        <div className="mt-4 border-t border-gray-200 pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium text-gray-700 tabular-nums">{formatZAR(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">VAT (15%)</span>
            <span className="font-medium text-gray-700 tabular-nums">{formatZAR(vatAmount)}</span>
          </div>
          <div className="flex justify-between text-base font-semibold border-t border-gray-200 pt-2">
            <span className="text-gray-900">Total</span>
            <span className="text-gray-900 tabular-nums">{formatZAR(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className={labelClass}>Notes</label>
        <textarea
          {...register('notes')}
          rows={2}
          placeholder="Additional notes or terms..."
          className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {quote ? 'Update Quote' : 'Create Quote'}
        </Button>
      </div>
    </form>
  );
}

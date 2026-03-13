import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn, formatDate } from '@/lib/utils';
import {
  Phone,
  Mail,
  MessageCircle,
  UserCheck,
  MapPin,
  Plus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { Communication, CommunicationType } from '@/types';

const COMMUNICATION_TYPES: { value: CommunicationType; label: string; icon: typeof Phone }[] = [
  { value: 'PHONE', label: 'Phone', icon: Phone },
  { value: 'EMAIL', label: 'Email', icon: Mail },
  { value: 'WHATSAPP', label: 'WhatsApp', icon: MessageCircle },
  { value: 'IN_PERSON', label: 'In-Person', icon: UserCheck },
  { value: 'SITE_VISIT', label: 'Site Visit', icon: MapPin },
];

const communicationSchema = z.object({
  type: z.string().min(1, 'Type is required'),
  subject: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  date: z.string().min(1, 'Date is required'),
});

type CommunicationFormValues = z.infer<typeof communicationSchema>;

function getCommIcon(type: string) {
  const match = COMMUNICATION_TYPES.find((t) => t.value === type);
  if (!match) return Phone;
  return match.icon;
}

function getCommColor(type: string) {
  switch (type) {
    case 'PHONE':
      return 'bg-blue-100 text-blue-700';
    case 'EMAIL':
      return 'bg-purple-100 text-purple-700';
    case 'WHATSAPP':
      return 'bg-green-100 text-green-700';
    case 'IN_PERSON':
      return 'bg-amber-100 text-amber-700';
    case 'SITE_VISIT':
      return 'bg-cyan-100 text-cyan-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

interface CommunicationLogProps {
  communications: Communication[];
  onAdd: (values: CommunicationFormValues) => Promise<void>;
  isAdding?: boolean;
}

export default function CommunicationLog({ communications, onAdd, isAdding }: CommunicationLogProps) {
  const [showForm, setShowForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommunicationFormValues>({
    resolver: zodResolver(communicationSchema),
    defaultValues: {
      type: 'PHONE',
      subject: '',
      content: '',
      date: new Date().toISOString().slice(0, 16),
    },
  });

  const onSubmit = async (values: CommunicationFormValues) => {
    await onAdd(values);
    reset({
      type: 'PHONE',
      subject: '',
      content: '',
      date: new Date().toISOString().slice(0, 16),
    });
    setShowForm(false);
  };

  return (
    <div>
      {/* Add Communication toggle */}
      <div className="mb-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="gap-2"
        >
          {showForm ? (
            <>
              <ChevronUp className="h-4 w-4" /> Hide Form
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Add Communication
            </>
          )}
        </Button>
      </div>

      {/* Inline Add Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select
                {...register('type')}
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
              >
                {COMMUNICATION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              {errors.type && <p className="mt-1 text-xs text-red-600">{errors.type.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <Input type="datetime-local" {...register('date')} />
              {errors.date && <p className="mt-1 text-xs text-red-600">{errors.date.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <Input {...register('subject')} placeholder="Brief subject line" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
            <textarea
              {...register('content')}
              rows={3}
              placeholder="Describe the communication..."
              className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
            />
            {errors.content && (
              <p className="mt-1 text-xs text-red-600">{errors.content.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setShowForm(false);
                reset();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={isAdding}>
              Save
            </Button>
          </div>
        </form>
      )}

      {/* Communication List */}
      {communications.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 py-10 text-center">
          <MessageCircle className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-2 text-sm text-gray-500">No communications recorded yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {communications.map((comm) => {
            const Icon = getCommIcon(comm.type);
            const colorClass = getCommColor(comm.type);
            const typeLabel =
              COMMUNICATION_TYPES.find((t) => t.value === comm.type)?.label ?? comm.type;

            return (
              <div
                key={comm.id}
                className="flex gap-3 rounded-lg border border-gray-200 bg-white p-4"
              >
                <div
                  className={cn(
                    'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full',
                    colorClass
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">
                        {comm.subject || typeLabel}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                          colorClass
                        )}
                      >
                        {typeLabel}
                      </span>
                    </div>
                    <span className="flex-shrink-0 text-xs text-gray-500">
                      {formatDate(comm.date, 'dd MMM yyyy, HH:mm')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-600 whitespace-pre-wrap">{comm.content}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

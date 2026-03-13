import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  useClient,
  useUpdateClient,
  useDeleteClient,
  useClientCommunications,
  useAddCommunication,
} from '@/hooks/useClients';
import { Button } from '@/components/ui/Button';
import ClientForm, { type ClientFormValues } from '@/components/clients/ClientForm';
import CommunicationLog from '@/components/clients/CommunicationLog';
import { cn, formatDate, formatPhone, formatZAR } from '@/lib/utils';
import { SERVICE_TYPES, CLIENT_SOURCES, LEAD_STATUSES, QUOTE_STATUSES, JOB_STATUSES } from '@/lib/constants';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
  Calendar,
  MessageSquare,
  Target,
  FileText,
  Wrench,
  X,
  AlertTriangle,
} from 'lucide-react';
import type { Client } from '@/types';

type Tab = 'communications' | 'leads' | 'quotes' | 'jobs';

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('communications');
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: client, isLoading, error } = useClient(id);
  const { data: communications = [], isLoading: commsLoading } = useClientCommunications(id);
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();
  const addCommunication = useAddCommunication(id);

  const handleUpdate = async (values: ClientFormValues) => {
    if (!id) return;
    await updateClient.mutateAsync({ id, ...values });
    setShowEditForm(false);
  };

  const handleDelete = async () => {
    if (!id) return;
    await deleteClient.mutateAsync(id);
    navigate('/clients');
  };

  const handleAddCommunication = async (values: {
    type: string;
    subject?: string;
    content: string;
    date: string;
  }) => {
    await addCommunication.mutateAsync({
      type: values.type as 'PHONE' | 'EMAIL' | 'WHATSAPP' | 'IN_PERSON' | 'SITE_VISIT',
      subject: values.subject,
      content: values.content,
      date: values.date,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <svg
          className="h-8 w-8 animate-spin text-navy-600"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-500">Client not found</p>
        <Button variant="link" onClick={() => navigate('/clients')} className="mt-2">
          Back to Clients
        </Button>
      </div>
    );
  }

  const getSourceLabel = (source?: string) => {
    if (!source) return '-';
    return CLIENT_SOURCES.find((s) => s.value === source)?.label ?? source;
  };

  const tabs: { key: Tab; label: string; icon: typeof MessageSquare; count?: number }[] = [
    { key: 'communications', label: 'Communications', icon: MessageSquare },
    { key: 'leads', label: 'Leads', icon: Target, count: client._count?.leads },
    { key: 'quotes', label: 'Quotes', icon: FileText, count: client._count?.quotes },
    { key: 'jobs', label: 'Jobs', icon: Wrench, count: client._count?.jobs },
  ];

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/clients')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {client.firstName} {client.lastName}
            </h1>
            <div className="mt-1 flex items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                  client.clientType === 'RESIDENTIAL'
                    ? 'bg-sky-100 text-sky-800'
                    : 'bg-violet-100 text-violet-800'
                )}
              >
                {client.clientType === 'RESIDENTIAL' ? 'Residential' : 'Commercial'}
              </span>
              {client.companyName && (
                <span className="text-sm text-gray-500">{client.companyName}</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowEditForm(true)} className="gap-2">
            <Pencil className="h-4 w-4" /> Edit
          </Button>
          <Button
            variant="destructive"
            onClick={() => setShowDeleteConfirm(true)}
            className="gap-2"
          >
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </div>
      </div>

      {/* Info Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {/* Contact Info */}
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <User className="h-4 w-4 text-gray-400" />
            Contact Info
          </h3>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <Phone className="mt-0.5 h-4 w-4 text-gray-400 flex-shrink-0" />
              <div>
                <dd className="text-gray-900">{formatPhone(client.phone)}</dd>
                {client.altPhone && (
                  <dd className="text-gray-500">{formatPhone(client.altPhone)}</dd>
                )}
              </div>
            </div>
            {client.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                <dd className="text-gray-900 truncate">{client.email}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Address */}
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <MapPin className="h-4 w-4 text-gray-400" />
            Address
          </h3>
          <div className="mt-3 text-sm text-gray-600">
            {client.address || client.city || client.province ? (
              <div className="space-y-1">
                {client.address && <p>{client.address}</p>}
                <p>
                  {[client.city, client.province, client.postalCode].filter(Boolean).join(', ')}
                </p>
              </div>
            ) : (
              <p className="text-gray-400">No address on file</p>
            )}
          </div>
        </div>

        {/* Service Interests */}
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <Building2 className="h-4 w-4 text-gray-400" />
            Service Interests
          </h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {client.serviceInterests && client.serviceInterests.length > 0 ? (
              client.serviceInterests.map((si) => {
                const st = SERVICE_TYPES.find((s) => s.value === si.serviceType);
                return (
                  <span
                    key={si.serviceType}
                    className={cn(
                      'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium text-white',
                      st?.color ?? 'bg-gray-500'
                    )}
                  >
                    {st?.label ?? si.serviceType}
                  </span>
                );
              })
            ) : (
              <p className="text-sm text-gray-400">No services selected</p>
            )}
          </div>
        </div>

        {/* Source & Dates */}
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
            <Calendar className="h-4 w-4 text-gray-400" />
            Source & Dates
          </h3>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-500">Source</dt>
              <dd className="font-medium text-gray-900">{getSourceLabel(client.source)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Added</dt>
              <dd className="text-gray-900">{formatDate(client.createdAt)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-500">Updated</dt>
              <dd className="text-gray-900">{formatDate(client.updatedAt)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Notes */}
      {client.notes && (
        <div className="mt-4 rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-gray-900">Notes</h3>
          <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{client.notes}</p>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6">
        <div className="border-b border-gray-200">
          <nav className="flex gap-6" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex items-center gap-2 border-b-2 px-1 pb-3 pt-2 text-sm font-medium transition-colors',
                  activeTab === tab.key
                    ? 'border-navy-600 text-navy-700'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-4">
          {activeTab === 'communications' && (
            <CommunicationLog
              communications={communications}
              onAdd={handleAddCommunication}
              isAdding={addCommunication.isPending}
            />
          )}

          {activeTab === 'leads' && (
            <RelatedList
              type="leads"
              clientId={client.id}
              count={client._count?.leads ?? 0}
            />
          )}

          {activeTab === 'quotes' && (
            <RelatedList
              type="quotes"
              clientId={client.id}
              count={client._count?.quotes ?? 0}
            />
          )}

          {activeTab === 'jobs' && (
            <RelatedList
              type="jobs"
              clientId={client.id}
              count={client._count?.jobs ?? 0}
            />
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-[5vh]">
          <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">Edit Client</h2>
              <button
                onClick={() => setShowEditForm(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-6 py-4">
              <ClientForm
                client={client}
                onSubmit={handleUpdate}
                onCancel={() => setShowEditForm(false)}
                isSubmitting={updateClient.isPending}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Client</h3>
                <p className="text-sm text-gray-500">
                  Are you sure you want to delete {client.firstName} {client.lastName}? This action
                  cannot be undone.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDelete}
                loading={deleteClient.isPending}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Related list sub-component for Leads / Quotes / Jobs tabs         */
/* ------------------------------------------------------------------ */

interface RelatedListProps {
  type: 'leads' | 'quotes' | 'jobs';
  clientId: string;
  count: number;
}

function RelatedList({ type, clientId, count }: RelatedListProps) {
  const navigate = useNavigate();

  if (count === 0) {
    const labels = { leads: 'Leads', quotes: 'Quotes', jobs: 'Jobs' };
    const icons = { leads: Target, quotes: FileText, jobs: Wrench };
    const Icon = icons[type];

    return (
      <div className="rounded-lg border border-dashed border-gray-300 py-10 text-center">
        <Icon className="mx-auto h-10 w-10 text-gray-300" />
        <p className="mt-2 text-sm text-gray-500">No {labels[type].toLowerCase()} for this client</p>
        <Button
          variant="link"
          className="mt-1"
          onClick={() => navigate(`/${type}?clientId=${clientId}`)}
        >
          Create {labels[type].slice(0, -1)}
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white">
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">
          {count} {type === 'leads' ? 'Lead' : type === 'quotes' ? 'Quote' : 'Job'}
          {count !== 1 ? 's' : ''}
        </p>
        <Button
          variant="link"
          size="sm"
          onClick={() => navigate(`/${type}?clientId=${clientId}`)}
        >
          View All
        </Button>
      </div>
      <div className="p-4">
        <p className="text-sm text-gray-500">
          Visit the{' '}
          <Link to={`/${type}?clientId=${clientId}`} className="text-navy-600 hover:underline">
            {type}
          </Link>{' '}
          page to see full details.
        </p>
      </div>
    </div>
  );
}

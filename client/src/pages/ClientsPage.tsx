import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClients, useCreateClient } from '@/hooks/useClients';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import ClientForm, { type ClientFormValues } from '@/components/clients/ClientForm';
import { cn, formatDate, formatPhone } from '@/lib/utils';
import { SERVICE_TYPES, CLIENT_SOURCES } from '@/lib/constants';
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Users,
} from 'lucide-react';
import type { ServiceType } from '@/types';

export default function ClientsPage() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 15,
    search: '',
    clientType: '',
    serviceType: '',
  });
  const [searchInput, setSearchInput] = useState('');
  const [formError, setFormError] = useState('');

  const { data, isLoading } = useClients(filters);
  const createClient = useCreateClient();

  const handleSearch = useCallback(() => {
    setFilters((prev) => ({ ...prev, page: 1, search: searchInput }));
  }, [searchInput]);

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const clearSearch = () => {
    setSearchInput('');
    setFilters((prev) => ({ ...prev, page: 1, search: '' }));
  };

  const handleCreate = async (values: ClientFormValues) => {
    try {
      setFormError('');
      await createClient.mutateAsync(values);
      setShowForm(false);
    } catch (err: unknown) {
      const error = (err as { response?: { data?: { error?: { message?: string; details?: { path: string; message: string }[] } } } })
        ?.response?.data?.error;
      if (error?.details?.length) {
        setFormError(error.details.map((d) => `${d.path}: ${d.message}`).join(', '));
      } else {
        setFormError(error?.message || 'Failed to create client');
      }
    }
  };

  const clients = data?.data ?? [];
  const pagination = data?.pagination;

  const getServiceBadges = (interests?: { serviceType: ServiceType }[]) => {
    if (!interests || interests.length === 0) return null;
    return interests.map((si) => {
      const st = SERVICE_TYPES.find((s) => s.value === si.serviceType);
      return (
        <span
          key={si.serviceType}
          className={cn(
            'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium text-white',
            st?.color ?? 'bg-gray-500'
          )}
        >
          {st?.label ?? si.serviceType}
        </span>
      );
    });
  };

  const getSourceLabel = (source?: string) => {
    if (!source) return '-';
    return CLIENT_SOURCES.find((s) => s.value === source)?.label ?? source;
  };

  return (
    <div>
      {/* Page Header + Add Button */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Clients</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your client database
          {pagination && <span className="ml-1">({pagination.total} total)</span>}
        </p>
        <div className="mt-3">
          <Button onClick={() => { setFormError(''); setShowForm(true); }} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Client
          </Button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search clients..."
            className="pl-9 pr-8"
          />
          {searchInput && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          value={filters.clientType}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, page: 1, clientType: e.target.value }))
          }
          className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
        >
          <option value="">All Types</option>
          <option value="RESIDENTIAL">Residential</option>
          <option value="COMMERCIAL">Commercial</option>
        </select>

        <select
          value={filters.serviceType}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, page: 1, serviceType: e.target.value }))
          }
          className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
        >
          <option value="">All Services</option>
          {SERVICE_TYPES.map((st) => (
            <option key={st.value} value={st.value}>
              {st.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Company
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Services
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Source
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Date Added
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                      <svg
                        className="h-5 w-5 animate-spin text-navy-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Loading clients...
                    </div>
                  </td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <Users className="mx-auto h-10 w-10 text-gray-300" />
                    <p className="mt-2 text-sm text-gray-500">No clients found</p>
                    {filters.search && (
                      <button
                        onClick={clearSearch}
                        className="mt-1 text-sm text-navy-600 hover:underline"
                      >
                        Clear search
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <tr
                    key={client.id}
                    onClick={() => navigate(`/clients/${client.id}`)}
                    className="cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="text-sm font-medium text-gray-900">
                        {client.firstName} {client.lastName}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                      {client.companyName || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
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
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                      {formatPhone(client.phone)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                      {client.email || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {getServiceBadges(client.serviceInterests) || (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                      {getSourceLabel(client.source)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600">
                      {formatDate(client.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-sm text-gray-600">
              Page {pagination.page} of {pagination.totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
                }
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                }
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add Client Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 pt-[5vh]">
          <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-semibold text-gray-900">Add New Client</h2>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-6 py-4">
              {formError && (
                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {formError}
                </div>
              )}
              <ClientForm
                onSubmit={handleCreate}
                onCancel={() => setShowForm(false)}
                isSubmitting={createClient.isPending}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

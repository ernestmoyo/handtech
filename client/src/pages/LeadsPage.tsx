import { useState } from 'react';
import { useLeads, useCreateLead, type CreateLeadData } from '@/hooks/useLeads';
import { SERVICE_TYPES } from '@/lib/constants';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import LeadList from '@/components/leads/LeadList';
import LeadPipeline from '@/components/leads/LeadPipeline';
import LeadForm from '@/components/leads/LeadForm';
import {
  Plus,
  List,
  Kanban,
  Search,
  X,
} from 'lucide-react';
import type { ServiceType } from '@/types';

type ViewMode = 'list' | 'pipeline';

export default function LeadsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showAddModal, setShowAddModal] = useState(false);
  const [page, setPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState<ServiceType | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<number | ''>('');

  const filters = {
    page,
    limit: 20,
    ...(search && { search }),
    ...(serviceTypeFilter && { serviceType: serviceTypeFilter }),
    ...(priorityFilter && { priority: priorityFilter }),
  };

  const { data, isLoading, error } = useLeads(filters);
  const createLead = useCreateLead();

  const handleCreateLead = (formData: CreateLeadData) => {
    createLead.mutate(formData, {
      onSuccess: () => {
        setShowAddModal(false);
      },
    });
  };

  const hasActiveFilters = search || serviceTypeFilter || priorityFilter;

  const clearFilters = () => {
    setSearch('');
    setServiceTypeFilter('');
    setPriorityFilter('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage your sales pipeline
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex rounded-lg border border-gray-300 bg-white">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 rounded-l-lg px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-navy-700 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <List className="h-4 w-4" />
              List
            </button>
            <button
              onClick={() => setViewMode('pipeline')}
              className={`flex items-center gap-1.5 rounded-r-lg px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === 'pipeline'
                  ? 'bg-navy-700 text-white'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Kanban className="h-4 w-4" />
              Pipeline
            </button>
          </div>

          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search leads..."
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
          value={serviceTypeFilter}
          onChange={(e) => {
            setServiceTypeFilter(e.target.value as ServiceType | '');
            setPage(1);
          }}
        >
          <option value="">All Service Types</option>
          {SERVICE_TYPES.map((st) => (
            <option key={st.value} value={st.value}>
              {st.label}
            </option>
          ))}
        </select>

        <select
          className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-500/20"
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value ? Number(e.target.value) : '');
            setPage(1);
          }}
        >
          <option value="">All Priorities</option>
          <option value="1">1 - Low</option>
          <option value="2">2 - Medium-Low</option>
          <option value="3">3 - Medium</option>
          <option value="4">4 - High</option>
          <option value="5">5 - Urgent</option>
        </select>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
            Clear filters
          </button>
        )}
      </div>

      {/* Content */}
      {viewMode === 'list' ? (
        <LeadList
          data={data}
          isLoading={isLoading}
          error={error}
          page={page}
          onPageChange={setPage}
        />
      ) : (
        <LeadPipeline />
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowAddModal(false)}
          />
          <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl mx-4">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Add New Lead</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <LeadForm
              onSubmit={handleCreateLead}
              onCancel={() => setShowAddModal(false)}
              isSubmitting={createLead.isPending}
            />
          </div>
        </div>
      )}
    </div>
  );
}

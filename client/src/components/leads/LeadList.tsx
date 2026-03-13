import { useNavigate } from 'react-router-dom';
import { LEAD_STATUSES, SERVICE_TYPES } from '@/lib/constants';
import { formatZAR, formatDate } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Lead, PaginatedResponse } from '@/types';

const PRIORITY_LABELS: Record<number, { label: string; color: string }> = {
  1: { label: 'Low', color: 'bg-gray-100 text-gray-700' },
  2: { label: 'Med-Low', color: 'bg-blue-100 text-blue-700' },
  3: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
  4: { label: 'High', color: 'bg-orange-100 text-orange-700' },
  5: { label: 'Urgent', color: 'bg-red-100 text-red-700' },
};

interface LeadListProps {
  data?: PaginatedResponse<Lead>;
  isLoading: boolean;
  error: Error | null;
  page: number;
  onPageChange: (page: number) => void;
}

export default function LeadList({
  data,
  isLoading,
  error,
  page,
  onPageChange,
}: LeadListProps) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-navy-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-red-600">
        <AlertCircle className="h-5 w-5" />
        <span>Failed to load leads</span>
      </div>
    );
  }

  const leads = data?.data ?? [];
  const pagination = data?.pagination;

  if (leads.length === 0) {
    return (
      <div className="py-20 text-center text-gray-500">
        <p className="text-lg font-medium">No leads found</p>
        <p className="mt-1 text-sm">Try adjusting your filters or create a new lead.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="px-4 py-3 text-left font-medium text-gray-600">Title</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Client</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Service Type</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Status</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Priority</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Assigned To</th>
              <th className="px-4 py-3 text-right font-medium text-gray-600">Value (ZAR)</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {leads.map((lead) => {
              const status = LEAD_STATUSES.find((s) => s.value === lead.status);
              const serviceType = SERVICE_TYPES.find(
                (s) => s.value === lead.serviceType
              );
              const priority = PRIORITY_LABELS[lead.priority] ?? PRIORITY_LABELS[3];
              const clientName = lead.client
                ? lead.client.companyName ||
                  `${lead.client.firstName} ${lead.client.lastName}`
                : '-';
              const assignedTo = lead.technician?.user
                ? `${lead.technician.user.firstName} ${lead.technician.user.lastName}`
                : '-';

              return (
                <tr
                  key={lead.id}
                  onClick={() => navigate(`/leads/${lead.id}`)}
                  className="cursor-pointer transition-colors hover:bg-gray-50"
                >
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {lead.title}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{clientName}</td>
                  <td className="px-4 py-3">
                    <Badge
                      colorClasses={`${serviceType?.color} text-white`}
                      className="text-[10px]"
                    >
                      {serviceType?.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge colorClasses={status?.color}>{status?.label}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge colorClasses={priority.color}>{priority.label}</Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{assignedTo}</td>
                  <td className="px-4 py-3 text-right text-gray-700">
                    {lead.estimatedValue ? formatZAR(lead.estimatedValue) : '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {formatDate(lead.createdAt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
            {pagination.total} leads
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-gray-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { useNavigate } from 'react-router-dom';
import { useLeadPipeline, useUpdateLeadStatus } from '@/hooks/useLeads';
import { LEAD_STATUSES, SERVICE_TYPES } from '@/lib/constants';
import { formatZAR } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { AlertCircle, Loader2, User } from 'lucide-react';
import type { Lead, LeadStatus } from '@/types';

const COLUMN_COLORS: Record<LeadStatus, { bg: string; border: string; header: string }> = {
  NEW: { bg: 'bg-blue-50', border: 'border-blue-200', header: 'bg-blue-500' },
  CONTACTED: { bg: 'bg-yellow-50', border: 'border-yellow-200', header: 'bg-yellow-500' },
  QUOTE_SENT: { bg: 'bg-purple-50', border: 'border-purple-200', header: 'bg-purple-500' },
  IN_PROGRESS: { bg: 'bg-orange-50', border: 'border-orange-200', header: 'bg-orange-500' },
  COMPLETED: { bg: 'bg-green-50', border: 'border-green-200', header: 'bg-green-500' },
  LOST: { bg: 'bg-red-50', border: 'border-red-200', header: 'bg-red-500' },
};

const PRIORITY_COLORS: Record<number, string> = {
  1: 'bg-gray-400',
  2: 'bg-blue-400',
  3: 'bg-yellow-400',
  4: 'bg-orange-500',
  5: 'bg-red-500',
};

function LeadCard({ lead, index }: { lead: Lead; index: number }) {
  const navigate = useNavigate();
  const serviceType = SERVICE_TYPES.find((s) => s.value === lead.serviceType);
  const clientName = lead.client
    ? lead.client.companyName || `${lead.client.firstName} ${lead.client.lastName}`
    : 'Unknown Client';

  return (
    <Draggable draggableId={lead.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => navigate(`/leads/${lead.id}`)}
          className={`mb-2 cursor-pointer rounded-lg border bg-white p-3 shadow-sm transition-shadow hover:shadow-md ${
            snapshot.isDragging ? 'shadow-lg ring-2 ring-navy-400' : ''
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
              {lead.title}
            </h4>
            <div
              className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${
                PRIORITY_COLORS[lead.priority] || PRIORITY_COLORS[3]
              }`}
              title={`Priority: ${lead.priority}`}
            />
          </div>

          <p className="mt-1 text-xs text-gray-500">{clientName}</p>

          <div className="mt-2 flex items-center justify-between">
            <Badge
              colorClasses={`${serviceType?.color} text-white`}
              className="text-[10px] px-1.5 py-0"
            >
              {serviceType?.label}
            </Badge>
            {lead.estimatedValue && (
              <span className="text-xs font-medium text-gray-700">
                {formatZAR(lead.estimatedValue)}
              </span>
            )}
          </div>

          {lead.technician?.user && (
            <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
              <User className="h-3 w-3" />
              {lead.technician.user.firstName} {lead.technician.user.lastName}
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}

export default function LeadPipeline() {
  const { data: pipeline, isLoading, error } = useLeadPipeline();
  const updateStatus = useUpdateLeadStatus();

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const newStatus = result.destination.droppableId as LeadStatus;
    const leadId = result.draggableId;

    // Only update if status actually changed
    if (result.source.droppableId !== newStatus) {
      updateStatus.mutate({ id: leadId, status: newStatus });
    }
  };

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
        <span>Failed to load pipeline data</span>
      </div>
    );
  }

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {LEAD_STATUSES.map((statusDef) => {
          const columnLeads = pipeline?.[statusDef.value] ?? [];
          const colors = COLUMN_COLORS[statusDef.value];

          return (
            <div
              key={statusDef.value}
              className={`flex min-w-[280px] flex-shrink-0 flex-col rounded-lg border ${colors.border} ${colors.bg}`}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <div className={`h-2.5 w-2.5 rounded-full ${colors.header}`} />
                  <h3 className="text-sm font-semibold text-gray-800">
                    {statusDef.label}
                  </h3>
                </div>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-gray-600 shadow-sm">
                  {columnLeads.length}
                </span>
              </div>

              {/* Droppable area */}
              <Droppable droppableId={statusDef.value}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`flex-1 px-2 pb-2 pt-1 min-h-[120px] ${
                      snapshot.isDraggingOver ? 'bg-white/50' : ''
                    }`}
                  >
                    {columnLeads.map((lead: Lead, index: number) => (
                      <LeadCard key={lead.id} lead={lead} index={index} />
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
}

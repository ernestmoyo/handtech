import { useState, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { PageHeader } from '@/components/shared/PageHeader';
import { useCalendarEntries } from '@/hooks/useCalendar';
import { useTechnicians } from '@/hooks/useTechnicians';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { ServiceTypeBadge } from '@/components/shared/ServiceTypeBadge';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate } from '@/lib/utils';
import type { CalendarEntry } from '@/hooks/useCalendar';

const SERVICE_COLORS: Record<string, string> = {
  ELECTRICAL: '#EAB308',
  SOLAR: '#22C55E',
  SECURITY: '#EF4444',
  PLUMBING: '#3B82F6',
};

export default function SchedulePage() {
  const [techFilter, setTechFilter] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<CalendarEntry | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const { data: entries } = useCalendarEntries({ technicianId: techFilter || undefined });
  const { data: techData } = useTechnicians({ limit: 50 });
  const technicians = techData?.data ?? [];

  const events = useMemo(() => (entries ?? []).map((e) => ({
    id: e.id,
    title: `${e.job?.jobNumber ?? 'Job'} - ${e.job?.title ?? ''}`,
    start: e.startTime,
    end: e.endTime,
    backgroundColor: SERVICE_COLORS[e.job?.serviceType ?? ''] ?? '#94a3b8',
    borderColor: SERVICE_COLORS[e.job?.serviceType ?? ''] ?? '#94a3b8',
    extendedProps: { entry: e },
  })), [entries]);

  const handleEventClick = (info: any) => {
    setSelectedEntry(info.event.extendedProps.entry);
    setShowDetail(true);
  };

  const sel = 'h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20';

  return (
    <div>
      <PageHeader title="Schedule" subtitle="Calendar view of all scheduled jobs" />

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <select value={techFilter} onChange={(e) => setTechFilter(e.target.value)} className={sel}>
          <option value="">All Technicians</option>
          {technicians.map((t: any) => (
            <option key={t.id} value={t.id}>{t.user?.firstName} {t.user?.lastName} ({t.employeeCode})</option>
          ))}
        </select>
        <div className="flex items-center gap-3">
          {Object.entries(SERVICE_COLORS).map(([key, color]) => (
            <div key={key} className="flex items-center gap-1.5 text-xs text-gray-600">
              <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />
              {key.charAt(0) + key.slice(1).toLowerCase()}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 bg-white rounded-lg border border-gray-200 p-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={events}
          eventClick={handleEventClick}
          height="auto"
          eventDisplay="block"
          dayMaxEvents={3}
        />
      </div>

      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent>
          <DialogHeader><DialogTitle>Schedule Entry</DialogTitle></DialogHeader>
          {selectedEntry && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                {selectedEntry.job?.serviceType && <ServiceTypeBadge type={selectedEntry.job.serviceType} />}
                {selectedEntry.job?.status && <StatusBadge status={selectedEntry.job.status} type="job" />}
              </div>
              <div className="text-sm space-y-2">
                <div><span className="text-gray-500">Job:</span> <span className="font-medium">{selectedEntry.job?.jobNumber} - {selectedEntry.job?.title}</span></div>
                <div><span className="text-gray-500">Client:</span> {selectedEntry.job?.client?.firstName} {selectedEntry.job?.client?.lastName}</div>
                <div><span className="text-gray-500">Technician:</span> {selectedEntry.technician?.user?.firstName} {selectedEntry.technician?.user?.lastName}</div>
                <div><span className="text-gray-500">Location:</span> {selectedEntry.job?.siteAddress}</div>
                <div><span className="text-gray-500">Start:</span> {formatDate(selectedEntry.startTime)}</div>
                <div><span className="text-gray-500">End:</span> {formatDate(selectedEntry.endTime)}</div>
                {selectedEntry.notes && <div><span className="text-gray-500">Notes:</span> {selectedEntry.notes}</div>}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

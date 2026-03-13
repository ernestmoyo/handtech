import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export interface CalendarEntry {
  id: string;
  jobId: string;
  technicianId: string;
  startTime: string;
  endTime: string;
  notes?: string;
  job?: {
    id: string;
    jobNumber: string;
    title: string;
    serviceType: string;
    status: string;
    siteAddress: string;
    client?: { firstName: string; lastName: string };
  };
  technician?: {
    id: string;
    employeeCode: string;
    user?: { firstName: string; lastName: string };
  };
}

export interface CalendarFilters {
  startDate?: string;
  endDate?: string;
  technicianId?: string;
}

export function useCalendarEntries(filters: CalendarFilters = {}) {
  return useQuery<CalendarEntry[]>({
    queryKey: ['calendar', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.startDate) params.set('startDate', filters.startDate);
      if (filters.endDate) params.set('endDate', filters.endDate);
      if (filters.technicianId) params.set('technicianId', filters.technicianId);
      const { data } = await api.get(`/calendar/entries?${params.toString()}`);
      return data?.data ?? data;
    },
  });
}

export function useCreateCalendarEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await api.post('/calendar/entries', payload);
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['calendar'] }); },
  });
}

export function useDeleteCalendarEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/calendar/entries/${id}`);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['calendar'] }); },
  });
}

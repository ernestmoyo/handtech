import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export interface Reminder {
  id: string;
  type: string;
  title: string;
  message?: string;
  dueDate: string;
  isDismissed: boolean;
  jobId?: string;
  userId: string;
  createdAt: string;
  job?: { id: string; jobNumber: string; title: string };
}

export function useReminders(filters: { type?: string; dismissed?: boolean } = {}) {
  return useQuery<Reminder[]>({
    queryKey: ['reminders', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.type) params.set('type', filters.type);
      if (filters.dismissed !== undefined) params.set('dismissed', String(filters.dismissed));
      const { data } = await api.get(`/reminders?${params.toString()}`);
      return data?.data ?? data;
    },
  });
}

export function useUpcomingReminders() {
  return useQuery<Reminder[]>({
    queryKey: ['reminders', 'upcoming'],
    queryFn: async () => {
      const { data } = await api.get('/reminders/upcoming');
      return data?.data ?? data;
    },
  });
}

export function useCreateReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await api.post('/reminders', payload);
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reminders'] }); },
  });
}

export function useDismissReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/reminders/${id}/dismiss`);
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reminders'] }); },
  });
}

export function useDeleteReminder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/reminders/${id}`);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reminders'] }); },
  });
}

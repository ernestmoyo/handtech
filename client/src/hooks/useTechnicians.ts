import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Technician, Job, ScheduleEntry, PaginatedResponse } from '@/types';

export interface TechnicianFilters {
  page?: number;
  limit?: number;
  search?: string;
  specialization?: string;
  isAvailable?: boolean;
}

export interface TechnicianJobFilters {
  page?: number;
  limit?: number;
  status?: string;
}

export interface TechnicianScheduleFilters {
  startDate?: string;
  endDate?: string;
}

export function useTechnicians(filters: TechnicianFilters = {}) {
  return useQuery<PaginatedResponse<Technician>>({
    queryKey: ['technicians', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.page) params.set('page', String(filters.page));
      if (filters.limit) params.set('limit', String(filters.limit));
      if (filters.search) params.set('search', filters.search);
      if (filters.specialization) params.set('specialization', filters.specialization);
      if (filters.isAvailable !== undefined) params.set('isAvailable', String(filters.isAvailable));
      const { data } = await api.get(`/technicians?${params.toString()}`);
      return data;
    },
  });
}

export function useTechnician(id: string | undefined) {
  return useQuery<Technician>({
    queryKey: ['technicians', id],
    queryFn: async () => {
      const { data } = await api.get(`/technicians/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateTechnician() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      userId: string;
      employeeCode: string;
      specializations: string[];
      certifications: string[];
      hireDate: string;
    }) => {
      const { data } = await api.post('/technicians', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['technicians'] });
    },
  });
}

export function useUpdateTechnician() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: {
      id: string;
      employeeCode?: string;
      specializations?: string[];
      certifications?: string[];
      isAvailable?: boolean;
      hireDate?: string;
    }) => {
      const { data } = await api.put(`/technicians/${id}`, payload);
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['technicians'] });
      queryClient.invalidateQueries({ queryKey: ['technicians', variables.id] });
    },
  });
}

export function useTechnicianJobs(id: string | undefined, filters: TechnicianJobFilters = {}) {
  return useQuery<PaginatedResponse<Job>>({
    queryKey: ['technicians', id, 'jobs', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.page) params.set('page', String(filters.page));
      if (filters.limit) params.set('limit', String(filters.limit));
      if (filters.status) params.set('status', filters.status);
      const { data } = await api.get(`/technicians/${id}/jobs?${params.toString()}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useTechnicianSchedule(id: string | undefined, filters: TechnicianScheduleFilters = {}) {
  return useQuery<ScheduleEntry[]>({
    queryKey: ['technicians', id, 'schedule', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.startDate) params.set('startDate', filters.startDate);
      if (filters.endDate) params.set('endDate', filters.endDate);
      const { data } = await api.get(`/technicians/${id}/schedule?${params.toString()}`);
      return data;
    },
    enabled: !!id,
  });
}

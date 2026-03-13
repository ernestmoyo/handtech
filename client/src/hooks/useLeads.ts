import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Lead, PaginatedResponse, LeadStatus, ServiceType } from '@/types';

export interface LeadFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: LeadStatus;
  serviceType?: ServiceType;
  priority?: number;
  technicianId?: string;
  clientId?: string;
}

export interface CreateLeadData {
  clientId: string;
  serviceType: ServiceType;
  title: string;
  description?: string;
  estimatedValue?: number;
  source?: string;
  siteAddress?: string;
  priority?: number;
  followUpDate?: string;
  technicianId?: string;
}

export interface UpdateLeadData extends Partial<CreateLeadData> {
  lostReason?: string;
}

export interface PipelineData {
  [key: string]: Lead[];
}

export function useLeads(filters: LeadFilters = {}) {
  return useQuery({
    queryKey: ['leads', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, String(value));
        }
      });
      const { data } = await api.get<PaginatedResponse<Lead>>(
        `/leads?${params.toString()}`
      );
      return data;
    },
  });
}

export function useLead(id: string | undefined) {
  return useQuery({
    queryKey: ['leads', id],
    queryFn: async () => {
      const { data } = await api.get<Lead>(`/leads/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leadData: CreateLeadData) => {
      const { data } = await api.post<Lead>('/leads', leadData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...leadData }: UpdateLeadData & { id: string }) => {
      const { data } = await api.put<Lead>(`/leads/${id}`, leadData);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['leads', variables.id] });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/leads/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
      lostReason,
    }: {
      id: string;
      status: LeadStatus;
      lostReason?: string;
    }) => {
      const { data } = await api.patch<Lead>(`/leads/${id}/status`, {
        status,
        lostReason,
      });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['leads', variables.id] });
    },
  });
}

export function useAssignLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      technicianId,
    }: {
      id: string;
      technicianId: string | null;
    }) => {
      const { data } = await api.patch<Lead>(`/leads/${id}/assign`, {
        technicianId,
      });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['leads', variables.id] });
    },
  });
}

export function useLeadPipeline() {
  return useQuery({
    queryKey: ['leads', 'pipeline'],
    queryFn: async () => {
      const { data } = await api.get<PipelineData>('/leads/pipeline');
      return data;
    },
  });
}

// Hook to fetch clients for dropdowns
export function useClients(search?: string) {
  return useQuery({
    queryKey: ['clients', { search }],
    queryFn: async () => {
      const params = search ? `?search=${encodeURIComponent(search)}` : '';
      const { data } = await api.get<PaginatedResponse<import('@/types').Client>>(
        `/clients${params}`
      );
      return data;
    },
  });
}

// Hook to fetch technicians for dropdowns
export function useTechnicians() {
  return useQuery({
    queryKey: ['technicians'],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<import('@/types').Technician>>(
        '/technicians'
      );
      return data;
    },
  });
}

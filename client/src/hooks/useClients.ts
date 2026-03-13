import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Client, Communication, PaginatedResponse } from '@/types';

export interface ClientFilters {
  page?: number;
  limit?: number;
  search?: string;
  clientType?: string;
  serviceType?: string;
}

export function useClients(filters: ClientFilters = {}) {
  return useQuery<PaginatedResponse<Client>>({
    queryKey: ['clients', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.page) params.set('page', String(filters.page));
      if (filters.limit) params.set('limit', String(filters.limit));
      if (filters.search) params.set('search', filters.search);
      if (filters.clientType) params.set('clientType', filters.clientType);
      if (filters.serviceType) params.set('serviceType', filters.serviceType);
      const { data } = await api.get(`/clients?${params.toString()}`);
      return data;
    },
  });
}

export function useClient(id: string | undefined) {
  return useQuery<Client>({
    queryKey: ['clients', id],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<Partial<Client>, 'serviceInterests'> & { serviceInterests?: string[] }) => {
      const { data } = await api.post('/clients', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: Omit<Partial<Client>, 'serviceInterests'> & { id: string; serviceInterests?: string[] }) => {
      const { data } = await api.put(`/clients/${id}`, payload);
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      queryClient.invalidateQueries({ queryKey: ['clients', variables.id] });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/clients/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
}

export function useClientCommunications(clientId: string | undefined) {
  return useQuery<Communication[]>({
    queryKey: ['clients', clientId, 'communications'],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${clientId}/communications`);
      return data;
    },
    enabled: !!clientId,
  });
}

export function useAddCommunication(clientId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Omit<Communication, 'id' | 'clientId' | 'createdAt'>) => {
      const { data } = await api.post(`/clients/${clientId}/communications`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients', clientId, 'communications'] });
      queryClient.invalidateQueries({ queryKey: ['clients', clientId] });
    },
  });
}

import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface DashboardFilters {
  startDate?: string;
  endDate?: string;
  serviceType?: string;
}

export interface DashboardStatsData {
  totalClients: number;
  openLeads: number;
  activeJobs: number;
  revenue: number;
  recentLeads: Array<{
    id: string;
    title: string;
    status: string;
    serviceType: string;
    createdAt: string;
    client?: { firstName: string; lastName: string };
  }>;
  recentJobs: Array<{
    id: string;
    title: string;
    jobNumber: string;
    status: string;
    serviceType: string;
    scheduledDate: string;
    client?: { firstName: string; lastName: string };
  }>;
}

export interface JobsByServiceData {
  name: string;
  value: number;
  serviceType: string;
}

export interface MonthlyRevenueData {
  month: string;
  revenue: number;
}

export interface LeadConversionData {
  stage: string;
  count: number;
}

function buildParams(filters?: DashboardFilters): string {
  if (!filters) return '';
  const params = new URLSearchParams();
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);
  if (filters.serviceType) params.set('serviceType', filters.serviceType);
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function useDashboardStats(filters?: DashboardFilters) {
  return useQuery<DashboardStatsData>({
    queryKey: ['dashboard', 'stats', filters],
    queryFn: async () => {
      const { data } = await api.get(`/dashboard/stats${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

export function useJobsByService(filters?: DashboardFilters) {
  return useQuery<JobsByServiceData[]>({
    queryKey: ['dashboard', 'jobs-by-service', filters],
    queryFn: async () => {
      const { data } = await api.get(`/dashboard/jobs-by-service${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

export function useMonthlyRevenue(filters?: DashboardFilters) {
  return useQuery<MonthlyRevenueData[]>({
    queryKey: ['dashboard', 'monthly-revenue', filters],
    queryFn: async () => {
      const { data } = await api.get(`/dashboard/monthly-revenue${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

export function useLeadConversion(filters?: DashboardFilters) {
  return useQuery<LeadConversionData[]>({
    queryKey: ['dashboard', 'lead-conversion', filters],
    queryFn: async () => {
      const { data } = await api.get(`/dashboard/lead-conversion${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

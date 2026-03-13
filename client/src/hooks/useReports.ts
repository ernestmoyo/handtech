import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export interface ReportFilters {
  startDate?: string;
  endDate?: string;
  serviceType?: string;
}

export interface RevenueReportData {
  months: Array<{
    month: string;
    revenue: number;
    jobCount: number;
  }>;
  total: number;
}

export interface JobsSummaryData {
  byStatus: Array<{
    status: string;
    count: number;
  }>;
  byService: Array<{
    serviceType: string;
    count: number;
    revenue: number;
  }>;
  total: number;
}

export interface LeadSourceData {
  source: string;
  count: number;
  percentage: number;
}

export interface TechnicianPerformanceData {
  id: string;
  name: string;
  employeeCode: string;
  completedJobs: number;
  revenue: number;
  avgCompletionDays: number;
}

export interface ComplianceReportData {
  totalElectricalJobs: number;
  cocIssued: number;
  cocRate: number;
  sansCompliant: number;
  sansRate: number;
  nonCompliantJobs: Array<{
    id: string;
    jobNumber: string;
    title: string;
    clientName: string;
    completedAt: string;
  }>;
}

function buildParams(filters?: ReportFilters): string {
  if (!filters) return '';
  const params = new URLSearchParams();
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);
  if (filters.serviceType) params.set('serviceType', filters.serviceType);
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function useRevenueReport(filters?: ReportFilters) {
  return useQuery<RevenueReportData>({
    queryKey: ['reports', 'revenue', filters],
    queryFn: async () => {
      const { data } = await api.get(`/reports/revenue${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

export function useJobsSummary(filters?: ReportFilters) {
  return useQuery<JobsSummaryData>({
    queryKey: ['reports', 'jobs-summary', filters],
    queryFn: async () => {
      const { data } = await api.get(`/reports/jobs-summary${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

export function useLeadSources(filters?: ReportFilters) {
  return useQuery<LeadSourceData[]>({
    queryKey: ['reports', 'lead-sources', filters],
    queryFn: async () => {
      const { data } = await api.get(`/reports/lead-sources${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

export function useTechnicianPerformance(filters?: ReportFilters) {
  return useQuery<TechnicianPerformanceData[]>({
    queryKey: ['reports', 'technician-performance', filters],
    queryFn: async () => {
      const { data } = await api.get(`/reports/technician-performance${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

export function useComplianceReport(filters?: ReportFilters) {
  return useQuery<ComplianceReportData>({
    queryKey: ['reports', 'compliance', filters],
    queryFn: async () => {
      const { data } = await api.get(`/reports/compliance${buildParams(filters)}`);
      return data.data ?? data;
    },
  });
}

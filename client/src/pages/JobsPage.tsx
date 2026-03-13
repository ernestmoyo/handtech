import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Briefcase, Search, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ServiceTypeBadge } from '@/components/shared/ServiceTypeBadge';
import { EmptyState } from '@/components/shared/EmptyState';
import { useJobs, useCreateJob } from '@/hooks/useJobs';
import { formatZAR, formatDate } from '@/lib/utils';
import { SERVICE_TYPES, JOB_STATUSES } from '@/lib/constants';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useClients } from '@/hooks/useClients';

const jobSchema = z.object({
  clientId: z.string().min(1, 'Client is required'),
  serviceType: z.enum(['ELECTRICAL', 'SOLAR', 'SECURITY', 'PLUMBING']),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  siteAddress: z.string().min(1, 'Site address is required'),
  scheduledDate: z.string().min(1, 'Date is required'),
  totalCost: z.coerce.number().min(0, 'Must be 0 or more'),
  notes: z.string().optional(),
});

type JobFormValues = z.infer<typeof jobSchema>;

export default function JobsPage() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useJobs({ page, limit: 20, search: search || undefined, status: statusFilter || undefined, serviceType: serviceFilter || undefined });
  const createJob = useCreateJob();
  const { data: clientsData } = useClients({ limit: 200 });
  const jobs = data?.data ?? [];
  const pagination = data?.pagination;

  const { register, handleSubmit, reset, formState: { errors }, watch } = useForm<JobFormValues>({ resolver: zodResolver(jobSchema) });
  const serviceType = watch('serviceType');

  const onSubmit = async (values: JobFormValues) => {
    await createJob.mutateAsync({ ...values, scheduledDate: new Date(values.scheduledDate).toISOString() });
    setShowForm(false);
    reset();
  };

  const sel = 'h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20';
  const labelCls = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div>
      <PageHeader title="Jobs" subtitle="Manage scheduled and active jobs" actions={
        <Button onClick={() => setShowForm(true)} className="gap-2"><Plus className="h-4 w-4" />Create Job</Button>
      } />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder="Search jobs..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={sel}>
          <option value="">All Statuses</option>
          {JOB_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select value={serviceFilter} onChange={(e) => { setServiceFilter(e.target.value); setPage(1); }} className={sel}>
          <option value="">All Services</option>
          {SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="mt-8 text-center text-gray-500">Loading...</div>
      ) : jobs.length === 0 ? (
        <div className="mt-8"><EmptyState icon={Briefcase} title="No jobs yet" description="Jobs are created from accepted quotes or manually" action={<Button onClick={() => setShowForm(true)}>Create Job</Button>} /></div>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Job #', 'Title', 'Client', 'Service', 'Status', 'Scheduled', 'Cost', 'COC'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {jobs.map((j: any) => (
                  <tr key={j.id} onClick={() => navigate(`/jobs/${j.id}`)} className="cursor-pointer hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-navy">{j.jobNumber}</td>
                    <td className="px-4 py-3 text-sm">{j.title}</td>
                    <td className="px-4 py-3 text-sm">{j.client?.firstName} {j.client?.lastName}</td>
                    <td className="px-4 py-3"><ServiceTypeBadge type={j.serviceType} /></td>
                    <td className="px-4 py-3"><StatusBadge status={j.status} type="job" /></td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(j.scheduledDate)}</td>
                    <td className="px-4 py-3 text-sm font-medium tabular-nums">{formatZAR(Number(j.totalCost))}</td>
                    <td className="px-4 py-3">
                      {j.requiresCOC && (
                        <ShieldCheck className={`h-4 w-4 ${j.cocIssued ? 'text-green-600' : 'text-orange-500'}`} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-500">Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p - 1)} disabled={page <= 1}>Previous</Button>
                <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={page >= pagination.totalPages}>Next</Button>
              </div>
            </div>
          )}
        </>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Create Job</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className={labelCls}>Client *</label>
              <select {...register('clientId')} className={sel + ' w-full'}>
                <option value="">Select client...</option>
                {(clientsData?.data ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}{c.companyName ? ` (${c.companyName})` : ''}</option>)}
              </select>
              {errors.clientId && <p className="text-xs text-red-600 mt-1">{errors.clientId.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Service Type *</label>
                <select {...register('serviceType')} className={sel + ' w-full'}>
                  <option value="">Select...</option>
                  {SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                {errors.serviceType && <p className="text-xs text-red-600 mt-1">{errors.serviceType.message}</p>}
              </div>
              <div>
                <label className={labelCls}>Scheduled Date *</label>
                <Input type="date" {...register('scheduledDate')} />
                {errors.scheduledDate && <p className="text-xs text-red-600 mt-1">{errors.scheduledDate.message}</p>}
              </div>
            </div>
            {serviceType === 'ELECTRICAL' && (
              <div className="rounded-md bg-orange-50 border border-orange-200 p-3 text-sm text-orange-800 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> This electrical job will require a Certificate of Compliance (SANS 10142-1)
              </div>
            )}
            <div>
              <label className={labelCls}>Title *</label>
              <Input {...register('title')} placeholder="Job title" />
              {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Site Address *</label>
              <Input {...register('siteAddress')} placeholder="Physical address" />
              {errors.siteAddress && <p className="text-xs text-red-600 mt-1">{errors.siteAddress.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Total Cost (ZAR) *</label>
              <Input type="number" step="0.01" min="0" {...register('totalCost')} placeholder="0.00" />
              {errors.totalCost && <p className="text-xs text-red-600 mt-1">{errors.totalCost.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea {...register('description')} rows={2} placeholder="Job description..." className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" loading={createJob.isPending}>Create Job</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

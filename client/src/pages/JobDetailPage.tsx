import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ServiceTypeBadge } from '@/components/shared/ServiceTypeBadge';
import { useJob, useUpdateJobStatus, useUpdateJobCompliance } from '@/hooks/useJobs';
import { formatZAR, formatDate } from '@/lib/utils';
import { JOB_STATUSES } from '@/lib/constants';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: job, isLoading } = useJob(id);
  const updateStatus = useUpdateJobStatus();
  const updateCompliance = useUpdateJobCompliance();

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!job) return <div className="p-8 text-center text-gray-500">Job not found</div>;

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate('/jobs')} className="mb-4 gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to Jobs
      </Button>

      <PageHeader title={job.jobNumber} subtitle={job.title} actions={
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge status={job.status} type="job" />
          <ServiceTypeBadge type={job.serviceType} />
        </div>
      } />

      {/* Compliance Warning */}
      {job.requiresCOC && !job.cocIssued && (
        <div className="mt-4 rounded-md bg-orange-50 border border-orange-200 p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-orange-800">Certificate of Compliance Required</p>
            <p className="text-sm text-orange-700 mt-1">This electrical job requires a SANS 10142-1 Certificate of Compliance. Mark it as issued once the inspection is complete.</p>
            <Button size="sm" className="mt-2 bg-orange-600 hover:bg-orange-700" onClick={() => updateCompliance.mutateAsync({ id: job.id, cocIssued: true, sansCompliant: true })}>
              Mark COC as Issued
            </Button>
          </div>
        </div>
      )}

      {job.requiresCOC && job.cocIssued && (
        <div className="mt-4 rounded-md bg-green-50 border border-green-200 p-3 flex items-center gap-2 text-sm text-green-800">
          <ShieldCheck className="h-4 w-4" /> SANS 10142-1 Certificate of Compliance issued
        </div>
      )}

      {/* Status Actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        {JOB_STATUSES.filter((s) => s.value !== job.status).map((s) => (
          <Button key={s.value} variant="outline" size="sm" onClick={() => updateStatus.mutateAsync({ id: job.id, status: s.value })} disabled={updateStatus.isPending}>
            Mark as {s.label}
          </Button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Client</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            <p className="font-medium"><Link to={`/clients/${job.clientId}`} className="text-navy hover:underline">{(job as any).client?.firstName} {(job as any).client?.lastName}</Link></p>
            {(job as any).client?.companyName && <p className="text-gray-500">{(job as any).client.companyName}</p>}
            {(job as any).client?.phone && <p className="text-gray-500">{(job as any).client.phone}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Job Details</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-2">
            <div className="flex justify-between"><span className="text-gray-500">Site Address</span><span className="text-right max-w-[60%]">{job.siteAddress}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Scheduled</span><span>{formatDate(job.scheduledDate)}</span></div>
            {job.startedAt && <div className="flex justify-between"><span className="text-gray-500">Started</span><span>{formatDate(job.startedAt)}</span></div>}
            {job.completedAt && <div className="flex justify-between"><span className="text-gray-500">Completed</span><span>{formatDate(job.completedAt)}</span></div>}
            <div className="flex justify-between border-t pt-2 font-semibold"><span>Total Cost</span><span className="tabular-nums">{formatZAR(Number(job.totalCost))}</span></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Assignment</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-2">
            {(job as any).technician ? (
              <>
                <p className="font-medium">{(job as any).technician.user?.firstName} {(job as any).technician.user?.lastName}</p>
                <p className="text-gray-500">{(job as any).technician.employeeCode}</p>
              </>
            ) : (
              <p className="text-gray-400 italic">No technician assigned</p>
            )}
            {job.quoteId && (
              <div className="border-t pt-2 mt-2">
                <p className="text-gray-500 text-xs uppercase tracking-wider">From Quote</p>
                <Link to={`/quotes/${job.quoteId}`} className="text-navy hover:underline">{(job as any).quote?.quoteNumber ?? 'View Quote'}</Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {job.description && (
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-sm">Description</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-600 whitespace-pre-wrap">{job.description}</p></CardContent>
        </Card>
      )}

      {job.notes && (
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-gray-600 whitespace-pre-wrap">{job.notes}</p></CardContent>
        </Card>
      )}
    </div>
  );
}

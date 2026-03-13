import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { PageHeader } from '@/components/shared/PageHeader';
import { ServiceTypeBadge } from '@/components/shared/ServiceTypeBadge';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useTechnician, useTechnicianJobs } from '@/hooks/useTechnicians';
import { formatDate, formatZAR } from '@/lib/utils';

export default function TechnicianDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: tech, isLoading } = useTechnician(id);
  const { data: jobsData } = useTechnicianJobs(id, { limit: 20 });

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!tech) return <div className="p-8 text-center text-gray-500">Technician not found</div>;

  const jobs = jobsData?.data ?? [];

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate('/technicians')} className="mb-4 gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to Team
      </Button>

      <PageHeader
        title={`${(tech as any).user?.firstName ?? ''} ${(tech as any).user?.lastName ?? ''}`}
        subtitle={tech.employeeCode}
        actions={
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${tech.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              <span className={`h-2 w-2 rounded-full ${tech.isAvailable ? 'bg-green-500' : 'bg-gray-400'}`} />
              {tech.isAvailable ? 'Available' : 'Unavailable'}
            </span>
          </div>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Contact</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-2">
            <div><span className="text-gray-500">Email:</span> {(tech as any).user?.email}</div>
            <div><span className="text-gray-500">Phone:</span> {(tech as any).user?.phone ?? 'N/A'}</div>
            <div><span className="text-gray-500">Hire Date:</span> {formatDate(tech.hireDate)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Specializations</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(tech.specializations ?? []).map((s: string) => <ServiceTypeBadge key={s} type={s} />)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Certifications</CardTitle></CardHeader>
          <CardContent>
            {tech.certifications?.length ? (
              <ul className="space-y-1">
                {tech.certifications.map((c: string) => (
                  <li key={c} className="text-sm text-gray-700 flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent shrink-0" /> {c}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400 italic">No certifications listed</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Job History</CardTitle></CardHeader>
        <CardContent>
          {jobs.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No jobs assigned yet</p>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Job #', 'Title', 'Service', 'Status', 'Scheduled', 'Cost'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {jobs.map((j: any) => (
                  <tr key={j.id} onClick={() => navigate(`/jobs/${j.id}`)} className="cursor-pointer hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-navy">{j.jobNumber}</td>
                    <td className="px-4 py-3 text-sm">{j.title}</td>
                    <td className="px-4 py-3"><ServiceTypeBadge type={j.serviceType} /></td>
                    <td className="px-4 py-3"><StatusBadge status={j.status} type="job" /></td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(j.scheduledDate)}</td>
                    <td className="px-4 py-3 text-sm tabular-nums">{formatZAR(Number(j.totalCost))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

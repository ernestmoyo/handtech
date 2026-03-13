import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, Zap, Sun, Shield, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ServiceTypeBadge } from '@/components/shared/ServiceTypeBadge';
import { useTechnicians } from '@/hooks/useTechnicians';
import { SERVICE_TYPES } from '@/lib/constants';

export default function TechniciansPage() {
  const navigate = useNavigate();
  const [specFilter, setSpecFilter] = useState('');
  const { data, isLoading } = useTechnicians({ limit: 50, specialization: specFilter || undefined });
  const technicians = data?.data ?? [];

  const sel = 'h-10 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20';

  const getInitials = (t: any) => {
    const first = t.user?.firstName?.[0] ?? '';
    const last = t.user?.lastName?.[0] ?? '';
    return (first + last).toUpperCase();
  };

  return (
    <div>
      <PageHeader title="Team" subtitle="Manage your technician team" actions={
        <Button onClick={() => navigate('/technicians/new')} className="gap-2"><Plus className="h-4 w-4" />Add Technician</Button>
      } />

      <div className="mt-4 flex items-center gap-3">
        <select value={specFilter} onChange={(e) => setSpecFilter(e.target.value)} className={sel}>
          <option value="">All Specializations</option>
          {SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="mt-8 text-center text-gray-500">Loading...</div>
      ) : technicians.length === 0 ? (
        <div className="mt-8"><EmptyState icon={Users} title="No technicians yet" description="Add your first team member" /></div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {technicians.map((t: any) => (
            <div key={t.id} onClick={() => navigate(`/technicians/${t.id}`)} className="cursor-pointer rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy text-white font-semibold text-sm">
                  {getInitials(t)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 truncate">{t.user?.firstName} {t.user?.lastName}</h3>
                    <span className={`h-2.5 w-2.5 rounded-full ${t.isAvailable ? 'bg-green-500' : 'bg-gray-300'}`} />
                  </div>
                  <p className="text-sm text-gray-500">{t.employeeCode}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(t.specializations ?? []).map((s: string) => (
                  <ServiceTypeBadge key={s} type={s} />
                ))}
              </div>
              {t.certifications?.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {t.certifications.map((c: string) => (
                    <span key={c} className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{c}</span>
                  ))}
                </div>
              )}
              <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                <span>{t.isAvailable ? 'Available' : 'Unavailable'}</span>
                <span>{t.assignedJobs?.length ?? 0} active jobs</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

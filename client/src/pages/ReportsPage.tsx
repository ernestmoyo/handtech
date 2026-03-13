import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { PageHeader } from '@/components/shared/PageHeader';
import {
  useRevenueReport,
  useJobsSummary,
  useLeadSources,
  useTechnicianPerformance,
  useComplianceReport,
} from '@/hooks/useReports';
import { formatZAR } from '@/lib/utils';
import { SERVICE_TYPES } from '@/lib/constants';

const SERVICE_COLORS: Record<string, string> = { ELECTRICAL: '#EAB308', SOLAR: '#22C55E', SECURITY: '#EF4444', PLUMBING: '#3B82F6' };
const PIE_COLORS = ['#0D1B3E', '#F97316', '#22C55E', '#3B82F6', '#EAB308', '#EF4444', '#8B5CF6'];

export default function ReportsPage() {
  const [tab, setTab] = useState<'revenue' | 'jobs' | 'leads' | 'team' | 'compliance'>('revenue');
  const [serviceFilter, setServiceFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filters = { serviceType: serviceFilter || undefined, startDate: startDate || undefined, endDate: endDate || undefined };
  const { data: revenue, isLoading: loadingRevenue } = useRevenueReport(filters);
  const { data: jobsSummary, isLoading: loadingJobs } = useJobsSummary(filters);
  const { data: leadSources, isLoading: loadingLeads } = useLeadSources(filters);
  const { data: techPerf, isLoading: loadingTeam } = useTechnicianPerformance(filters);
  const { data: compliance, isLoading: loadingCompliance } = useComplianceReport(filters);

  const tabCls = (active: boolean) => `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${active ? 'bg-navy text-white' : 'text-gray-600 hover:bg-gray-100'}`;
  const sel = 'h-9 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20';

  const loadingMessage = (
    <div className="flex h-[300px] items-center justify-center text-sm text-gray-500">Loading data...</div>
  );

  return (
    <div>
      <PageHeader title="Reports" subtitle="Business analytics and insights" />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          {(['revenue', 'jobs', 'leads', 'team', 'compliance'] as const).map((t) => (
            <button key={t} className={tabCls(tab === t)} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-9 w-36" />
          <span className="text-gray-400">to</span>
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-9 w-36" />
          <select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className={sel}>
            <option value="">All Services</option>
            {SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-6">
        {tab === 'revenue' && (
          loadingRevenue ? loadingMessage : (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Revenue by Month</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={revenue?.months ?? []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tickFormatter={(v) => `R${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v: number) => [formatZAR(v), 'Revenue']} />
                      <Line type="monotone" dataKey="revenue" stroke="#0D1B3E" strokeWidth={2} dot={{ fill: '#F97316', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Total Revenue</CardTitle></CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-navy">{formatZAR(revenue?.total ?? 0)}</p>
              </CardContent>
            </Card>
          </div>
          )
        )}

        {tab === 'jobs' && (
          loadingJobs ? loadingMessage : (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Jobs by Status</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={jobsSummary?.byStatus ?? []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0D1B3E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Jobs by Service Type</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={jobsSummary?.byService ?? []} dataKey="count" nameKey="serviceType" cx="50%" cy="50%" outerRadius={100} label>
                        {(jobsSummary?.byService ?? []).map((_, i) => (
                          <Cell key={i} fill={Object.values(SERVICE_COLORS)[i % 4]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
          )
        )}

        {tab === 'leads' && (
          loadingLeads ? loadingMessage : (
          <Card>
            <CardHeader><CardTitle>Lead Sources</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={leadSources ?? []} dataKey="count" nameKey="source" cx="50%" cy="50%" outerRadius={120} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {(leadSources ?? []).map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
          )
        )}

        {tab === 'team' && (
          loadingTeam ? loadingMessage : (
          <Card>
            <CardHeader><CardTitle>Technician Performance</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Technician', 'Completed Jobs', 'Revenue', 'Avg Completion (days)'].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {(techPerf ?? []).map((t) => (
                      <tr key={t.id}>
                        <td className="px-4 py-3 text-sm font-medium">{t.name}</td>
                        <td className="px-4 py-3 text-sm">{t.completedJobs}</td>
                        <td className="px-4 py-3 text-sm tabular-nums">{formatZAR(t.revenue)}</td>
                        <td className="px-4 py-3 text-sm">{t.avgCompletionDays?.toFixed(1) ?? '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          )
        )}

        {tab === 'compliance' && (
          loadingCompliance ? loadingMessage : (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>COC Issuance Rate</CardTitle></CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-navy">{(compliance?.cocRate ?? 0).toFixed(0)}%</p>
                <p className="text-sm text-gray-500 mt-2">{compliance?.cocIssued ?? 0} of {compliance?.totalElectricalJobs ?? 0} electrical jobs have COC issued</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>SANS 10142-1 Compliance</CardTitle></CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-green-600">{(compliance?.sansRate ?? 0).toFixed(0)}%</p>
                <p className="text-sm text-gray-500 mt-2">{compliance?.sansCompliant ?? 0} of {compliance?.totalElectricalJobs ?? 0} electrical jobs are SANS compliant</p>
              </CardContent>
            </Card>
          </div>
          )
        )}
      </div>
    </div>
  );
}

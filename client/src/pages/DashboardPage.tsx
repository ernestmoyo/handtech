import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, TrendingUp, Briefcase, Banknote } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import StatCard from '@/components/dashboard/StatCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ServiceTypeBadge } from '@/components/shared/ServiceTypeBadge';
import { useDashboardStats, useJobsByService, useMonthlyRevenue, useLeadConversion } from '@/hooks/useDashboard';
import { useAuth } from '@/context/AuthContext';
import { formatZAR, formatDate } from '@/lib/utils';
import { SERVICE_TYPES } from '@/lib/constants';

const SERVICE_COLORS: Record<string, string> = {
  ELECTRICAL: '#EAB308',
  SOLAR: '#22C55E',
  SECURITY: '#EF4444',
  PLUMBING: '#3B82F6',
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [serviceFilter, setServiceFilter] = useState('');

  const filters = serviceFilter ? { serviceType: serviceFilter } : undefined;
  const { data: stats } = useDashboardStats(filters);
  const { data: jobsByService } = useJobsByService(filters);
  const { data: monthlyRevenue } = useMonthlyRevenue(filters);
  const { data: leadConversion } = useLeadConversion(filters);

  const sel = 'h-9 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy/20';

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.firstName ?? 'Admin'}</h1>
          <p className="mt-1 text-sm text-gray-500">Here's what's happening at Handtech Works Holdings</p>
        </div>
        <select value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className={sel}>
          <option value="">All Services</option>
          {SERVICE_TYPES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} title="Total Clients" value={stats?.totalClients ?? 0} variant="navy" />
        <StatCard icon={TrendingUp} title="Open Leads" value={stats?.openLeads ?? 0} variant="orange" />
        <StatCard icon={Briefcase} title="Active Jobs" value={stats?.activeJobs ?? 0} variant="default" />
        <StatCard icon={Banknote} title="Revenue" value={formatZAR(stats?.revenue ?? 0)} variant="navy" />
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Jobs by Service Type */}
        <Card>
          <CardHeader><CardTitle>Jobs by Service Type</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={jobsByService ?? []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {(jobsByService ?? []).map((entry, i) => (
                      <Cell key={i} fill={SERVICE_COLORS[entry.serviceType] ?? '#94a3b8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-2">
              {Object.entries(SERVICE_COLORS).map(([key, color]) => (
                <div key={key} className="flex items-center gap-1.5 text-xs text-gray-600">
                  <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: color }} />
                  {key.charAt(0) + key.slice(1).toLowerCase()}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Monthly Revenue */}
        <Card>
          <CardHeader><CardTitle>Monthly Revenue Trend</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyRevenue ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => `R${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => [formatZAR(value), 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#0D1B3E" strokeWidth={2} dot={{ fill: '#F97316', r: 4 }} activeDot={{ r: 6, fill: '#F97316' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Lead Conversion */}
        <Card>
          <CardHeader><CardTitle>Lead Conversion Funnel</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leadConversion ?? []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="stage" type="category" tick={{ fontSize: 11 }} width={90} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0D1B3E" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {(stats?.recentLeads ?? []).slice(0, 5).map((lead) => (
                <div key={lead.id} onClick={() => navigate(`/leads/${lead.id}`)} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{lead.title}</p>
                    <p className="text-xs text-gray-500">{lead.client?.firstName} {lead.client?.lastName} - {formatDate(lead.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ServiceTypeBadge type={lead.serviceType} />
                    <StatusBadge status={lead.status} type="lead" />
                  </div>
                </div>
              ))}
              {(stats?.recentJobs ?? []).slice(0, 5).map((job) => (
                <div key={job.id} onClick={() => navigate(`/jobs/${job.id}`)} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{job.jobNumber} - {job.title}</p>
                    <p className="text-xs text-gray-500">{job.client?.firstName} {job.client?.lastName} - {formatDate(job.scheduledDate)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ServiceTypeBadge type={job.serviceType} />
                    <StatusBadge status={job.status} type="job" />
                  </div>
                </div>
              ))}
              {(!stats?.recentLeads?.length && !stats?.recentJobs?.length) && (
                <p className="text-sm text-gray-400 text-center py-8">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

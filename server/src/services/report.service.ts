import { Prisma, ServiceType } from '@prisma/client';
import prisma from '../config/database.js';

interface DateRangeFilter {
  startDate?: Date;
  endDate?: Date;
  serviceType?: ServiceType;
}

export async function getRevenue({ startDate, endDate, serviceType }: DateRangeFilter = {}) {
  const where: Prisma.JobWhereInput = { status: 'COMPLETED' };

  if (startDate || endDate) {
    where.completedAt = {};
    if (startDate) where.completedAt.gte = startDate;
    if (endDate) where.completedAt.lte = endDate;
  }

  if (serviceType) {
    where.serviceType = serviceType;
  }

  const jobs = await prisma.job.findMany({
    where,
    select: {
      completedAt: true,
      totalCost: true,
      serviceType: true,
    },
    orderBy: { completedAt: 'asc' },
  });

  // Group by month
  const monthlyMap = new Map<string, { revenue: number; jobCount: number }>();

  for (const job of jobs) {
    if (job.completedAt) {
      const key = `${job.completedAt.getFullYear()}-${String(job.completedAt.getMonth() + 1).padStart(2, '0')}`;
      const current = monthlyMap.get(key) || { revenue: 0, jobCount: 0 };
      monthlyMap.set(key, {
        revenue: current.revenue + Number(job.totalCost),
        jobCount: current.jobCount + 1,
      });
    }
  }

  const monthlyBreakdown = Array.from(monthlyMap.entries())
    .map(([month, data]) => ({ month, ...data }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const totalRevenue = jobs.reduce((sum, j) => sum + Number(j.totalCost), 0);
  const totalJobs = jobs.length;

  return {
    totalRevenue,
    totalJobs,
    averageJobValue: totalJobs > 0 ? Math.round((totalRevenue / totalJobs) * 100) / 100 : 0,
    monthlyBreakdown,
  };
}

export async function getJobsSummary({ startDate, endDate, serviceType }: DateRangeFilter = {}) {
  const where: Prisma.JobWhereInput = {};

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = startDate;
    if (endDate) where.createdAt.lte = endDate;
  }

  if (serviceType) {
    where.serviceType = serviceType;
  }

  const [total, byStatus, byService] = await Promise.all([
    prisma.job.count({ where }),
    prisma.job.groupBy({
      by: ['status'],
      where,
      _count: { id: true },
    }),
    prisma.job.groupBy({
      by: ['serviceType'],
      where,
      _count: { id: true },
      _sum: { totalCost: true },
    }),
  ]);

  return {
    total,
    byStatus: byStatus.map((s) => ({
      status: s.status,
      count: s._count.id,
    })),
    byService: byService.map((s) => ({
      serviceType: s.serviceType,
      count: s._count.id,
      revenue: Number(s._sum.totalCost) || 0,
    })),
  };
}

export async function getLeadSources({ startDate, endDate }: { startDate?: Date; endDate?: Date } = {}) {
  const where: Prisma.LeadWhereInput = {};

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = startDate;
    if (endDate) where.createdAt.lte = endDate;
  }

  const leads = await prisma.lead.groupBy({
    by: ['source'],
    where,
    _count: { id: true },
  });

  const totalLeads = leads.reduce((sum, l) => sum + l._count.id, 0);

  return leads
    .map((l) => ({
      source: l.source || 'Unknown',
      count: l._count.id,
      percentage: totalLeads > 0 ? Math.round((l._count.id / totalLeads) * 10000) / 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export async function getTechnicianPerformance({ startDate, endDate }: { startDate?: Date; endDate?: Date } = {}) {
  const jobWhere: Prisma.JobWhereInput = {
    technicianId: { not: null },
  };

  if (startDate || endDate) {
    jobWhere.createdAt = {};
    if (startDate) jobWhere.createdAt.gte = startDate;
    if (endDate) jobWhere.createdAt.lte = endDate;
  }

  const technicians = await prisma.technician.findMany({
    include: {
      user: { select: { firstName: true, lastName: true } },
      assignedJobs: {
        where: {
          ...(startDate || endDate
            ? {
                createdAt: {
                  ...(startDate ? { gte: startDate } : {}),
                  ...(endDate ? { lte: endDate } : {}),
                },
              }
            : {}),
        },
        select: {
          status: true,
          totalCost: true,
          scheduledDate: true,
          completedAt: true,
        },
      },
    },
  });

  return technicians.map((tech) => {
    const jobs = tech.assignedJobs;
    const completedJobs = jobs.filter((j) => j.status === 'COMPLETED');
    const totalRevenue = completedJobs.reduce((sum, j) => sum + Number(j.totalCost), 0);

    // Calculate average completion time in days
    const completionTimes = completedJobs
      .filter((j) => j.completedAt)
      .map((j) => {
        const scheduled = new Date(j.scheduledDate).getTime();
        const completed = new Date(j.completedAt!).getTime();
        return (completed - scheduled) / (1000 * 60 * 60 * 24);
      });

    const avgCompletionDays =
      completionTimes.length > 0
        ? Math.round((completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length) * 100) / 100
        : null;

    return {
      technicianId: tech.id,
      employeeCode: tech.employeeCode,
      name: `${tech.user.firstName} ${tech.user.lastName}`,
      totalJobs: jobs.length,
      completedJobs: completedJobs.length,
      inProgressJobs: jobs.filter((j) => j.status === 'IN_PROGRESS').length,
      scheduledJobs: jobs.filter((j) => j.status === 'SCHEDULED').length,
      totalRevenue,
      avgCompletionDays,
    };
  });
}

export async function getComplianceReport({ startDate, endDate }: { startDate?: Date; endDate?: Date } = {}) {
  const where: Prisma.JobWhereInput = {
    requiresCOC: true,
  };

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = startDate;
    if (endDate) where.createdAt.lte = endDate;
  }

  const jobs = await prisma.job.findMany({
    where,
    include: {
      client: { select: { id: true, firstName: true, lastName: true, companyName: true } },
      technician: {
        include: { user: { select: { firstName: true, lastName: true } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const totalRequiringCOC = jobs.length;
  const cocIssued = jobs.filter((j) => j.cocIssued).length;
  const sansCompliant = jobs.filter((j) => j.sansCompliant === true).length;
  const pendingCompliance = jobs.filter((j) => j.status === 'COMPLETED' && !j.cocIssued).length;

  return {
    totalRequiringCOC,
    cocIssued,
    cocPending: totalRequiringCOC - cocIssued,
    sansCompliant,
    pendingCompliance,
    complianceRate: totalRequiringCOC > 0 ? Math.round((cocIssued / totalRequiringCOC) * 10000) / 100 : 0,
    jobs: jobs.map((j) => ({
      id: j.id,
      jobNumber: j.jobNumber,
      serviceType: j.serviceType,
      status: j.status,
      client: j.client,
      technician: j.technician
        ? { name: `${j.technician.user.firstName} ${j.technician.user.lastName}` }
        : null,
      cocIssued: j.cocIssued,
      sansCompliant: j.sansCompliant,
      completedAt: j.completedAt,
    })),
  };
}

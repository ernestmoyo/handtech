import prisma from '../config/database.js';

export async function getStats() {
  const [totalClients, openLeads, activeJobs, revenueResult] = await Promise.all([
    prisma.client.count({ where: { isActive: true } }),
    prisma.lead.count({
      where: { status: { in: ['NEW', 'CONTACTED', 'QUOTE_SENT', 'IN_PROGRESS'] } },
    }),
    prisma.job.count({
      where: { status: { in: ['SCHEDULED', 'IN_PROGRESS'] } },
    }),
    prisma.job.aggregate({
      where: { status: 'COMPLETED' },
      _sum: { totalCost: true },
    }),
  ]);

  return {
    totalClients,
    openLeads,
    activeJobs,
    totalRevenue: revenueResult._sum.totalCost || 0,
  };
}

export async function getJobsByService() {
  const results = await prisma.job.groupBy({
    by: ['serviceType'],
    _count: { id: true },
    _sum: { totalCost: true },
  });

  return results.map((r) => ({
    serviceType: r.serviceType,
    count: r._count.id,
    revenue: r._sum.totalCost || 0,
  }));
}

export async function getMonthlyRevenue() {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  const jobs = await prisma.job.findMany({
    where: {
      status: 'COMPLETED',
      completedAt: { gte: twelveMonthsAgo },
    },
    select: {
      completedAt: true,
      totalCost: true,
    },
  });

  const monthlyMap = new Map<string, number>();

  // Initialize last 12 months
  for (let i = 0; i < 12; i++) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlyMap.set(key, 0);
  }

  for (const job of jobs) {
    if (job.completedAt) {
      const key = `${job.completedAt.getFullYear()}-${String(job.completedAt.getMonth() + 1).padStart(2, '0')}`;
      const current = monthlyMap.get(key) || 0;
      monthlyMap.set(key, current + Number(job.totalCost));
    }
  }

  return Array.from(monthlyMap.entries())
    .map(([month, revenue]) => ({ month, revenue }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

export async function getLeadConversion() {
  const [totalLeads, completedLeads, lostLeads] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: 'COMPLETED' } }),
    prisma.lead.count({ where: { status: 'LOST' } }),
  ]);

  const conversionRate = totalLeads > 0 ? (completedLeads / totalLeads) * 100 : 0;
  const lossRate = totalLeads > 0 ? (lostLeads / totalLeads) * 100 : 0;

  return {
    totalLeads,
    completedLeads,
    lostLeads,
    openLeads: totalLeads - completedLeads - lostLeads,
    conversionRate: Math.round(conversionRate * 100) / 100,
    lossRate: Math.round(lossRate * 100) / 100,
  };
}

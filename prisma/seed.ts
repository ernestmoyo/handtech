import { PrismaClient, UserRole, ServiceType, ClientType, LeadStatus, QuoteStatus, JobStatus, ReminderType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Handtech CRM database...');

  // Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.reminder.deleteMany();
  await prisma.scheduleEntry.deleteMany();
  await prisma.job.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.communication.deleteMany();
  await prisma.clientServiceInterest.deleteMany();
  await prisma.client.deleteMany();
  await prisma.technician.deleteMany();
  await prisma.user.deleteMany();

  const hash = await bcrypt.hash('Handtech2026!', 12);

  // ─── USERS ──────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      email: 'admin@handtech.co.za',
      passwordHash: hash,
      firstName: 'Hadrian',
      lastName: 'Chitavala',
      phone: '+27627240242',
      role: UserRole.ADMIN,
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: 'hadrian@handtech.co.za',
      passwordHash: hash,
      firstName: 'Hadrian',
      lastName: 'Chitavala',
      phone: '+27627240242',
      role: UserRole.MANAGER,
    },
  });

  const techUser1 = await prisma.user.create({
    data: {
      email: 'sipho@handtech.co.za',
      passwordHash: hash,
      firstName: 'Sipho',
      lastName: 'Dlamini',
      phone: '+27612345678',
      role: UserRole.TECHNICIAN,
    },
  });

  const techUser2 = await prisma.user.create({
    data: {
      email: 'lerato@handtech.co.za',
      passwordHash: hash,
      firstName: 'Lerato',
      lastName: 'Mokoena',
      phone: '+27623456789',
      role: UserRole.TECHNICIAN,
    },
  });

  const techUser3 = await prisma.user.create({
    data: {
      email: 'bongani@handtech.co.za',
      passwordHash: hash,
      firstName: 'Bongani',
      lastName: 'Mthembu',
      phone: '+27634567890',
      role: UserRole.TECHNICIAN,
    },
  });

  // ─── TECHNICIANS ────────────────────────────────────────
  const tech1 = await prisma.technician.create({
    data: {
      userId: techUser1.id,
      employeeCode: 'HT-001',
      specializations: [ServiceType.ELECTRICAL],
      certifications: ['SANS 10142-1 Certified', 'Wireman License'],
      hireDate: new Date('2021-03-15'),
    },
  });

  const tech2 = await prisma.technician.create({
    data: {
      userId: techUser2.id,
      employeeCode: 'HT-002',
      specializations: [ServiceType.SOLAR, ServiceType.SECURITY],
      certifications: ['PV GreenCard Certified', 'CCTV Installation Certified'],
      hireDate: new Date('2022-01-10'),
    },
  });

  const tech3 = await prisma.technician.create({
    data: {
      userId: techUser3.id,
      employeeCode: 'HT-003',
      specializations: [ServiceType.PLUMBING],
      certifications: ['Licensed Plumber', 'Gas Installation Certificate'],
      hireDate: new Date('2021-08-20'),
    },
  });

  // ─── CLIENTS ────────────────────────────────────────────
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        firstName: 'Thabo', lastName: 'Molefe', email: 'thabo.molefe@gmail.com', phone: '+27611234567',
        clientType: ClientType.RESIDENTIAL, address: '15 Oak Street', city: 'Tembisa', province: 'Gauteng', postalCode: '1632',
        source: 'referral', notes: 'Referred by neighbor. Interested in full house rewiring.',
        serviceInterests: { create: [{ serviceType: ServiceType.ELECTRICAL }] },
      },
    }),
    prisma.client.create({
      data: {
        firstName: 'Nomsa', lastName: 'Khumalo', email: 'nomsa.k@outlook.com', phone: '+27622345678',
        clientType: ClientType.RESIDENTIAL, address: '42 Jacaranda Ave', city: 'Kempton Park', province: 'Gauteng', postalCode: '1619',
        source: 'website', notes: 'Wants solar installation for load shedding backup.',
        serviceInterests: { create: [{ serviceType: ServiceType.SOLAR }, { serviceType: ServiceType.ELECTRICAL }] },
      },
    }),
    prisma.client.create({
      data: {
        companyName: 'Tembisa Mall Management', firstName: 'Samuel', lastName: 'Ndlovu', email: 'samuel@tembisamall.co.za', phone: '+27633456789',
        clientType: ClientType.COMMERCIAL, address: '1 Andrew Mapheto Drive', city: 'Tembisa', province: 'Gauteng', postalCode: '1632',
        source: 'walk-in', notes: 'Large commercial client. Multiple service needs.',
        serviceInterests: { create: [{ serviceType: ServiceType.ELECTRICAL }, { serviceType: ServiceType.SECURITY }, { serviceType: ServiceType.PLUMBING }] },
      },
    }),
    prisma.client.create({
      data: {
        firstName: 'Precious', lastName: 'Mahlangu', email: 'precious.m@yahoo.com', phone: '+27644567890',
        clientType: ClientType.RESIDENTIAL, address: '88 Birch Street', city: 'Midrand', province: 'Gauteng', postalCode: '1685',
        source: 'Facebook',
        serviceInterests: { create: [{ serviceType: ServiceType.SECURITY }] },
      },
    }),
    prisma.client.create({
      data: {
        companyName: 'Ekurhuleni Auto Body', firstName: 'James', lastName: 'van der Merwe', email: 'james@ekurhuleniab.co.za', phone: '+27655678901',
        clientType: ClientType.COMMERCIAL, address: '23 Industrial Road', city: 'Kempton Park', province: 'Gauteng', postalCode: '1620',
        source: 'referral',
        serviceInterests: { create: [{ serviceType: ServiceType.ELECTRICAL }, { serviceType: ServiceType.PLUMBING }] },
      },
    }),
    prisma.client.create({
      data: {
        firstName: 'Zanele', lastName: 'Sithole', phone: '+27666789012',
        clientType: ClientType.RESIDENTIAL, address: '7 Protea Crescent', city: 'Tembisa', province: 'Gauteng', postalCode: '1632',
        source: 'word-of-mouth',
        serviceInterests: { create: [{ serviceType: ServiceType.PLUMBING }] },
      },
    }),
    prisma.client.create({
      data: {
        companyName: 'Ivory Park Primary School', firstName: 'Maria', lastName: 'Nkosi', email: 'admin@ivorypark.edu.za', phone: '+27677890123',
        clientType: ClientType.COMMERCIAL, address: '12 School Road', city: 'Ivory Park', province: 'Gauteng', postalCode: '1634',
        source: 'website',
        serviceInterests: { create: [{ serviceType: ServiceType.SOLAR }, { serviceType: ServiceType.SECURITY }] },
      },
    }),
    prisma.client.create({
      data: {
        firstName: 'David', lastName: 'Moagi', email: 'dmoagi@gmail.com', phone: '+27688901234',
        clientType: ClientType.RESIDENTIAL, address: '56 Sunflower Street', city: 'Tembisa', province: 'Gauteng', postalCode: '1632',
        source: 'call',
        serviceInterests: { create: [{ serviceType: ServiceType.ELECTRICAL }, { serviceType: ServiceType.SOLAR }] },
      },
    }),
    prisma.client.create({
      data: {
        firstName: 'Lindiwe', lastName: 'Zulu', phone: '+27699012345',
        clientType: ClientType.RESIDENTIAL, address: '33 Lily Lane', city: 'Midrand', province: 'Gauteng', postalCode: '1685',
        source: 'referral',
        serviceInterests: { create: [{ serviceType: ServiceType.PLUMBING }, { serviceType: ServiceType.ELECTRICAL }] },
      },
    }),
    prisma.client.create({
      data: {
        companyName: 'GreenView Estate HOA', firstName: 'Peter', lastName: 'Mabaso', email: 'hoa@greenview.co.za', phone: '+27610123456',
        clientType: ClientType.COMMERCIAL, address: 'GreenView Estate, Block A', city: 'Midrand', province: 'Gauteng', postalCode: '1685',
        source: 'website',
        serviceInterests: { create: [{ serviceType: ServiceType.SECURITY }, { serviceType: ServiceType.ELECTRICAL }] },
      },
    }),
  ]);

  // ─── COMMUNICATIONS ────────────────────────────────────
  await prisma.communication.createMany({
    data: [
      { clientId: clients[0].id, type: 'phone', subject: 'Initial enquiry', content: 'Client called about full house rewiring. Scheduled site visit.', date: new Date('2026-01-15') },
      { clientId: clients[0].id, type: 'in-person', subject: 'Site visit', content: 'Visited site. House has old wiring from 1985. Full rewire needed for compliance.', date: new Date('2026-01-18') },
      { clientId: clients[1].id, type: 'email', subject: 'Solar quote request', content: 'Client requested quote for 6.6kW solar system with battery backup.', date: new Date('2026-02-01') },
      { clientId: clients[1].id, type: 'whatsapp', subject: 'Follow up', content: 'Sent photos of similar installations. Client interested.', date: new Date('2026-02-05') },
      { clientId: clients[2].id, type: 'in-person', subject: 'Mall inspection', content: 'Full electrical and plumbing inspection of Tembisa Mall. Multiple issues found.', date: new Date('2026-01-20') },
      { clientId: clients[3].id, type: 'phone', subject: 'CCTV enquiry', content: 'Client wants CCTV and electric fence for property.', date: new Date('2026-02-10') },
      { clientId: clients[4].id, type: 'email', subject: 'Commercial quote', content: 'Sent quote for workshop electrical upgrade and plumbing repairs.', date: new Date('2026-02-15') },
      { clientId: clients[7].id, type: 'whatsapp', subject: 'Solar interest', content: 'Client asking about solar options for load shedding. Sent brochure.', date: new Date('2026-02-20') },
    ],
  });

  // ─── LEADS ──────────────────────────────────────────────
  const leads = await Promise.all([
    prisma.lead.create({
      data: { clientId: clients[0].id, technicianId: tech1.id, serviceType: ServiceType.ELECTRICAL, status: LeadStatus.IN_PROGRESS, title: 'Full house rewiring', description: 'Complete rewire of 4-bedroom house. Old wiring not compliant.', estimatedValue: 35000, source: 'referral', siteAddress: '15 Oak Street, Tembisa', priority: 2 },
    }),
    prisma.lead.create({
      data: { clientId: clients[1].id, technicianId: tech2.id, serviceType: ServiceType.SOLAR, status: LeadStatus.QUOTE_SENT, title: '6.6kW Solar installation', description: 'Solar panel system with 5kWh battery for residential backup.', estimatedValue: 120000, source: 'website', siteAddress: '42 Jacaranda Ave, Kempton Park', priority: 1 },
    }),
    prisma.lead.create({
      data: { clientId: clients[2].id, technicianId: tech1.id, serviceType: ServiceType.ELECTRICAL, status: LeadStatus.CONTACTED, title: 'Mall DB board upgrade', description: 'Upgrade main distribution boards for Tembisa Mall.', estimatedValue: 85000, source: 'walk-in', siteAddress: '1 Andrew Mapheto Drive, Tembisa', priority: 1 },
    }),
    prisma.lead.create({
      data: { clientId: clients[3].id, technicianId: tech2.id, serviceType: ServiceType.SECURITY, status: LeadStatus.NEW, title: 'CCTV & Electric fence installation', description: '4-camera CCTV system and 80m electric fence.', estimatedValue: 22000, source: 'Facebook', siteAddress: '88 Birch Street, Midrand', priority: 3 },
    }),
    prisma.lead.create({
      data: { clientId: clients[4].id, serviceType: ServiceType.PLUMBING, status: LeadStatus.NEW, title: 'Workshop plumbing repair', description: 'Fix burst pipes and install new bathroom facilities.', estimatedValue: 18000, source: 'referral', siteAddress: '23 Industrial Road, Kempton Park', priority: 2 },
    }),
    prisma.lead.create({
      data: { clientId: clients[5].id, technicianId: tech3.id, serviceType: ServiceType.PLUMBING, status: LeadStatus.COMPLETED, title: 'Geyser replacement', description: 'Replace old 150L geyser with new 200L model.', estimatedValue: 8500, source: 'word-of-mouth', siteAddress: '7 Protea Crescent, Tembisa', priority: 3, closedAt: new Date('2026-02-28') },
    }),
    prisma.lead.create({
      data: { clientId: clients[6].id, serviceType: ServiceType.SOLAR, status: LeadStatus.CONTACTED, title: 'School solar project', description: '15kW solar system for Ivory Park Primary School.', estimatedValue: 250000, source: 'website', siteAddress: '12 School Road, Ivory Park', priority: 1 },
    }),
    prisma.lead.create({
      data: { clientId: clients[7].id, serviceType: ServiceType.ELECTRICAL, status: LeadStatus.NEW, title: 'Prepaid meter installation', description: 'Install prepaid electricity meter and new DB board.', estimatedValue: 5500, source: 'call', siteAddress: '56 Sunflower Street, Tembisa', priority: 4 },
    }),
    prisma.lead.create({
      data: { clientId: clients[8].id, technicianId: tech3.id, serviceType: ServiceType.PLUMBING, status: LeadStatus.LOST, title: 'Bathroom renovation', description: 'Full bathroom renovation with new fixtures.', estimatedValue: 30000, source: 'referral', siteAddress: '33 Lily Lane, Midrand', priority: 3, closedAt: new Date('2026-02-15'), lostReason: 'Client chose another contractor' },
    }),
    prisma.lead.create({
      data: { clientId: clients[9].id, technicianId: tech2.id, serviceType: ServiceType.SECURITY, status: LeadStatus.IN_PROGRESS, title: 'Estate CCTV upgrade', description: 'Upgrade 8-camera CCTV system for GreenView Estate.', estimatedValue: 45000, source: 'website', siteAddress: 'GreenView Estate, Block A, Midrand', priority: 2 },
    }),
  ]);

  // ─── QUOTES ─────────────────────────────────────────────
  const quotes = await Promise.all([
    prisma.quote.create({
      data: {
        quoteNumber: 'QTE-2026-00001', clientId: clients[0].id, leadId: leads[0].id, serviceType: ServiceType.ELECTRICAL, status: QuoteStatus.ACCEPTED,
        description: 'Full house rewiring - 4 bedroom house', siteAddress: '15 Oak Street, Tembisa', validUntil: new Date('2026-04-15'),
        lineItems: [
          { description: 'DB Board installation', quantity: 1, unitPrice: 4500, total: 4500 },
          { description: 'Wiring per point', quantity: 24, unitPrice: 350, total: 8400 },
          { description: 'Light fittings installation', quantity: 12, unitPrice: 250, total: 3000 },
          { description: 'Earth leakage & surge protection', quantity: 1, unitPrice: 2500, total: 2500 },
          { description: 'Labour', quantity: 5, unitPrice: 1500, total: 7500 },
          { description: 'COC inspection fee', quantity: 1, unitPrice: 1800, total: 1800 },
        ],
        subtotal: 27700, vatRate: 15, vatAmount: 4155, totalAmount: 31855, acceptedAt: new Date('2026-02-20'),
      },
    }),
    prisma.quote.create({
      data: {
        quoteNumber: 'QTE-2026-00002', clientId: clients[1].id, leadId: leads[1].id, serviceType: ServiceType.SOLAR, status: QuoteStatus.SENT,
        description: '6.6kW Solar system with battery backup', siteAddress: '42 Jacaranda Ave, Kempton Park', validUntil: new Date('2026-04-01'),
        lineItems: [
          { description: '6.6kW Solar Panel Array (12x 550W)', quantity: 1, unitPrice: 42000, total: 42000 },
          { description: '5kW Hybrid Inverter', quantity: 1, unitPrice: 18000, total: 18000 },
          { description: '5.12kWh Lithium Battery', quantity: 1, unitPrice: 35000, total: 35000 },
          { description: 'Mounting rails & hardware', quantity: 1, unitPrice: 4500, total: 4500 },
          { description: 'Installation & commissioning', quantity: 1, unitPrice: 8000, total: 8000 },
        ],
        subtotal: 107500, vatRate: 15, vatAmount: 16125, totalAmount: 123625, sentAt: new Date('2026-02-10'),
      },
    }),
    prisma.quote.create({
      data: {
        quoteNumber: 'QTE-2026-00003', clientId: clients[3].id, leadId: leads[3].id, serviceType: ServiceType.SECURITY, status: QuoteStatus.DRAFT,
        description: 'CCTV and electric fence installation', siteAddress: '88 Birch Street, Midrand', validUntil: new Date('2026-04-30'),
        lineItems: [
          { description: 'CCTV 4-camera system (2MP)', quantity: 1, unitPrice: 12000, total: 12000 },
          { description: 'DVR 8-channel', quantity: 1, unitPrice: 3500, total: 3500 },
          { description: 'Electric fence 80m', quantity: 1, unitPrice: 8500, total: 8500 },
          { description: 'Energiser & siren', quantity: 1, unitPrice: 3200, total: 3200 },
          { description: 'Installation labour', quantity: 2, unitPrice: 1500, total: 3000 },
        ],
        subtotal: 30200, vatRate: 15, vatAmount: 4530, totalAmount: 34730,
      },
    }),
    prisma.quote.create({
      data: {
        quoteNumber: 'QTE-2026-00004', clientId: clients[5].id, leadId: leads[5].id, serviceType: ServiceType.PLUMBING, status: QuoteStatus.ACCEPTED,
        description: 'Geyser replacement - 200L', siteAddress: '7 Protea Crescent, Tembisa', validUntil: new Date('2026-03-31'),
        lineItems: [
          { description: '200L Geyser (Kwikot)', quantity: 1, unitPrice: 4500, total: 4500 },
          { description: 'Geyser installation & plumbing', quantity: 1, unitPrice: 2000, total: 2000 },
          { description: 'Drip tray & safety valve', quantity: 1, unitPrice: 450, total: 450 },
        ],
        subtotal: 6950, vatRate: 15, vatAmount: 1042.50, totalAmount: 7992.50, acceptedAt: new Date('2026-02-18'),
      },
    }),
    prisma.quote.create({
      data: {
        quoteNumber: 'QTE-2026-00005', clientId: clients[4].id, serviceType: ServiceType.ELECTRICAL, status: QuoteStatus.DECLINED,
        description: 'Workshop electrical upgrade', siteAddress: '23 Industrial Road, Kempton Park', validUntil: new Date('2026-03-15'),
        lineItems: [
          { description: '3-phase DB board', quantity: 1, unitPrice: 8500, total: 8500 },
          { description: 'Industrial wiring per point', quantity: 18, unitPrice: 550, total: 9900 },
          { description: 'Industrial lighting', quantity: 8, unitPrice: 850, total: 6800 },
        ],
        subtotal: 25200, vatRate: 15, vatAmount: 3780, totalAmount: 28980, declinedAt: new Date('2026-02-25'),
      },
    }),
  ]);

  // ─── JOBS ───────────────────────────────────────────────
  const jobs = await Promise.all([
    prisma.job.create({
      data: {
        jobNumber: 'JOB-2026-00001', quoteId: quotes[0].id, clientId: clients[0].id, technicianId: tech1.id,
        serviceType: ServiceType.ELECTRICAL, status: JobStatus.IN_PROGRESS, title: 'Full house rewiring',
        description: 'Complete rewire of 4-bedroom house with COC.', siteAddress: '15 Oak Street, Tembisa',
        scheduledDate: new Date('2026-03-01'), startedAt: new Date('2026-03-01'), totalCost: 31855,
        requiresCOC: true, cocIssued: false,
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: 'JOB-2026-00002', quoteId: quotes[3].id, clientId: clients[5].id, technicianId: tech3.id,
        serviceType: ServiceType.PLUMBING, status: JobStatus.COMPLETED, title: 'Geyser replacement',
        description: 'Replace 150L with 200L Kwikot geyser.', siteAddress: '7 Protea Crescent, Tembisa',
        scheduledDate: new Date('2026-02-22'), startedAt: new Date('2026-02-22'), completedAt: new Date('2026-02-22'), totalCost: 7992.50,
        requiresCOC: false,
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: 'JOB-2026-00003', clientId: clients[2].id, technicianId: tech1.id,
        serviceType: ServiceType.ELECTRICAL, status: JobStatus.SCHEDULED, title: 'Mall emergency lighting',
        description: 'Install emergency lighting in all corridors per fire regulation.', siteAddress: '1 Andrew Mapheto Drive, Tembisa',
        scheduledDate: new Date('2026-03-15'), totalCost: 15000,
        requiresCOC: true, cocIssued: false,
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: 'JOB-2026-00004', clientId: clients[9].id, technicianId: tech2.id,
        serviceType: ServiceType.SECURITY, status: JobStatus.SCHEDULED, title: 'Estate CCTV upgrade',
        description: 'Upgrade to 8-camera 4MP system with NVR.', siteAddress: 'GreenView Estate, Block A, Midrand',
        scheduledDate: new Date('2026-03-20'), totalCost: 38000,
        requiresCOC: false,
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: 'JOB-2026-00005', clientId: clients[8].id, technicianId: tech3.id,
        serviceType: ServiceType.PLUMBING, status: JobStatus.COMPLETED, title: 'Emergency pipe repair',
        description: 'Fix burst main water pipe.', siteAddress: '33 Lily Lane, Midrand',
        scheduledDate: new Date('2026-02-10'), startedAt: new Date('2026-02-10'), completedAt: new Date('2026-02-10'), totalCost: 3500,
        requiresCOC: false,
      },
    }),
    prisma.job.create({
      data: {
        jobNumber: 'JOB-2026-00006', clientId: clients[7].id, technicianId: tech1.id,
        serviceType: ServiceType.ELECTRICAL, status: JobStatus.COMPLETED, title: 'Prepaid meter installation',
        description: 'Install prepaid electricity meter and new mini DB board.', siteAddress: '56 Sunflower Street, Tembisa',
        scheduledDate: new Date('2026-02-05'), startedAt: new Date('2026-02-05'), completedAt: new Date('2026-02-06'), totalCost: 5200,
        requiresCOC: true, cocIssued: true, sansCompliant: true,
      },
    }),
  ]);

  // ─── SCHEDULE ENTRIES ───────────────────────────────────
  await prisma.scheduleEntry.createMany({
    data: [
      { jobId: jobs[0].id, technicianId: tech1.id, startTime: new Date('2026-03-10T08:00:00'), endTime: new Date('2026-03-10T17:00:00'), notes: 'Day 1 - Strip old wiring' },
      { jobId: jobs[0].id, technicianId: tech1.id, startTime: new Date('2026-03-11T08:00:00'), endTime: new Date('2026-03-11T17:00:00'), notes: 'Day 2 - Install new wiring' },
      { jobId: jobs[0].id, technicianId: tech1.id, startTime: new Date('2026-03-12T08:00:00'), endTime: new Date('2026-03-12T17:00:00'), notes: 'Day 3 - DB board & testing' },
      { jobId: jobs[2].id, technicianId: tech1.id, startTime: new Date('2026-03-15T07:00:00'), endTime: new Date('2026-03-15T16:00:00'), notes: 'Emergency lighting installation' },
      { jobId: jobs[3].id, technicianId: tech2.id, startTime: new Date('2026-03-20T08:00:00'), endTime: new Date('2026-03-20T15:00:00'), notes: 'CCTV upgrade day 1' },
      { jobId: jobs[3].id, technicianId: tech2.id, startTime: new Date('2026-03-21T08:00:00'), endTime: new Date('2026-03-21T14:00:00'), notes: 'CCTV upgrade day 2 - config & testing' },
    ],
  });

  // ─── REMINDERS ──────────────────────────────────────────
  await prisma.reminder.createMany({
    data: [
      { type: ReminderType.JOB_UPCOMING, title: 'Mall emergency lighting job', message: 'Job JOB-2026-00003 scheduled for March 15.', dueDate: new Date('2026-03-14'), userId: techUser1.id, jobId: jobs[2].id },
      { type: ReminderType.JOB_UPCOMING, title: 'Estate CCTV upgrade', message: 'Job JOB-2026-00004 starts March 20.', dueDate: new Date('2026-03-19'), userId: techUser2.id, jobId: jobs[3].id },
      { type: ReminderType.MAINTENANCE, title: 'Annual solar maintenance - Mokoena', message: 'Schedule annual maintenance check for solar installation.', dueDate: new Date('2026-06-01'), userId: admin.id },
      { type: ReminderType.FOLLOW_UP, title: 'Follow up on solar quote', message: 'QTE-2026-00002 sent to Nomsa Khumalo. Follow up on decision.', dueDate: new Date('2026-03-10'), userId: admin.id },
      { type: ReminderType.QUOTE_EXPIRY, title: 'CCTV quote expiring', message: 'QTE-2026-00003 expires April 30. Follow up with Precious Mahlangu.', dueDate: new Date('2026-04-25'), userId: admin.id },
      { type: ReminderType.MAINTENANCE, title: 'Electrical compliance check - Oak Street', message: 'Annual SANS 10142-1 compliance inspection due.', dueDate: new Date('2026-09-01'), userId: techUser1.id, jobId: jobs[0].id },
    ],
  });

  console.log('✅ Seed complete!');
  console.log('   5 users, 3 technicians, 10 clients, 10 leads, 5 quotes, 6 jobs');
  console.log('   Login: admin@handtech.co.za / Handtech2026!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());

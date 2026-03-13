export type UserRole = 'ADMIN' | 'MANAGER' | 'TECHNICIAN';
export type ServiceType = 'ELECTRICAL' | 'SOLAR' | 'SECURITY' | 'PLUMBING';
export type ClientType = 'RESIDENTIAL' | 'COMMERCIAL';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUOTE_SENT' | 'IN_PROGRESS' | 'COMPLETED' | 'LOST';
export type QuoteStatus = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'DECLINED';
export type JobStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD';
export type ReminderType = 'MAINTENANCE' | 'FOLLOW_UP' | 'QUOTE_EXPIRY' | 'JOB_UPCOMING';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  companyName?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  altPhone?: string;
  clientType: ClientType;
  address?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  source?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  serviceInterests?: { serviceType: ServiceType }[];
  _count?: {
    leads: number;
    quotes: number;
    jobs: number;
  };
}

export interface Technician {
  id: string;
  userId: string;
  employeeCode: string;
  specializations: ServiceType[];
  certifications: string[];
  isAvailable: boolean;
  hireDate: string;
  createdAt: string;
  updatedAt: string;
  user?: User;
}

export interface Lead {
  id: string;
  clientId: string;
  technicianId?: string;
  serviceType: ServiceType;
  status: LeadStatus;
  title: string;
  description?: string;
  estimatedValue?: string;
  source?: string;
  siteAddress?: string;
  priority: number;
  followUpDate?: string;
  closedAt?: string;
  lostReason?: string;
  createdAt: string;
  updatedAt: string;
  client?: Client;
  technician?: Technician;
  quotes?: Quote[];
}

export interface QuoteLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Quote {
  id: string;
  quoteNumber: string;
  clientId: string;
  leadId?: string;
  serviceType: ServiceType;
  status: QuoteStatus;
  description: string;
  lineItems: QuoteLineItem[];
  subtotal: string;
  vatRate: string;
  vatAmount: string;
  totalAmount: string;
  siteAddress: string;
  validUntil: string;
  notes?: string;
  sentAt?: string;
  acceptedAt?: string;
  declinedAt?: string;
  createdAt: string;
  updatedAt: string;
  client?: Client;
  lead?: Lead;
}

export interface Job {
  id: string;
  jobNumber: string;
  quoteId?: string;
  clientId: string;
  technicianId?: string;
  serviceType: ServiceType;
  status: JobStatus;
  title: string;
  description?: string;
  siteAddress: string;
  scheduledDate: string;
  startedAt?: string;
  completedAt?: string;
  totalCost: string;
  notes?: string;
  requiresCOC: boolean;
  cocIssued: boolean;
  sansCompliant?: boolean;
  createdAt: string;
  updatedAt: string;
  quote?: Quote;
  client?: Client;
  technician?: Technician;
  scheduleEntries?: ScheduleEntry[];
}

export interface ScheduleEntry {
  id: string;
  jobId: string;
  technicianId: string;
  startTime: string;
  endTime: string;
  notes?: string;
  createdAt: string;
  job?: Job;
  technician?: Technician;
}

export interface Reminder {
  id: string;
  type: ReminderType;
  title: string;
  message?: string;
  dueDate: string;
  isDismissed: boolean;
  jobId?: string;
  userId: string;
  createdAt: string;
  job?: Job;
  user?: User;
}

export type CommunicationType = 'PHONE' | 'EMAIL' | 'WHATSAPP' | 'IN_PERSON' | 'SITE_VISIT';

export interface Communication {
  id: string;
  clientId: string;
  type: CommunicationType;
  subject?: string;
  content: string;
  date: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DashboardStats {
  totalClients: number;
  activeLeads: number;
  pendingQuotes: number;
  scheduledJobs: number;
  monthlyRevenue: number;
  conversionRate: number;
  recentLeads: Lead[];
  upcomingJobs: Job[];
  reminders: Reminder[];
}

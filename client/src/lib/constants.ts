export const SERVICE_TYPES = [
  { value: 'ELECTRICAL', label: 'Electrical', color: 'bg-yellow-500' },
  { value: 'SOLAR', label: 'Solar', color: 'bg-green-500' },
  { value: 'SECURITY', label: 'Security', color: 'bg-blue-500' },
  { value: 'PLUMBING', label: 'Plumbing', color: 'bg-cyan-500' },
] as const;

export const LEAD_STATUSES = [
  { value: 'NEW', label: 'New', color: 'bg-blue-100 text-blue-800' },
  { value: 'CONTACTED', label: 'Contacted', color: 'bg-purple-100 text-purple-800' },
  { value: 'QUOTE_SENT', label: 'Quote Sent', color: 'bg-amber-100 text-amber-800' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: 'bg-orange-100 text-orange-800' },
  { value: 'COMPLETED', label: 'Completed', color: 'bg-green-100 text-green-800' },
  { value: 'LOST', label: 'Lost', color: 'bg-red-100 text-red-800' },
] as const;

export const QUOTE_STATUSES = [
  { value: 'DRAFT', label: 'Draft', color: 'bg-gray-100 text-gray-800' },
  { value: 'SENT', label: 'Sent', color: 'bg-blue-100 text-blue-800' },
  { value: 'ACCEPTED', label: 'Accepted', color: 'bg-green-100 text-green-800' },
  { value: 'DECLINED', label: 'Declined', color: 'bg-red-100 text-red-800' },
] as const;

export const JOB_STATUSES = [
  { value: 'SCHEDULED', label: 'Scheduled', color: 'bg-blue-100 text-blue-800' },
  { value: 'IN_PROGRESS', label: 'In Progress', color: 'bg-amber-100 text-amber-800' },
  { value: 'COMPLETED', label: 'Completed', color: 'bg-green-100 text-green-800' },
  { value: 'ON_HOLD', label: 'On Hold', color: 'bg-gray-100 text-gray-800' },
] as const;

export const CLIENT_SOURCES = [
  { value: 'REFERRAL', label: 'Referral' },
  { value: 'WEBSITE', label: 'Website' },
  { value: 'WALK_IN', label: 'Walk-In' },
  { value: 'SOCIAL_MEDIA', label: 'Social Media' },
  { value: 'GOOGLE', label: 'Google' },
  { value: 'REPEAT', label: 'Repeat Client' },
  { value: 'OTHER', label: 'Other' },
] as const;

export const PROVINCES = [
  { value: 'Eastern Cape', label: 'Eastern Cape' },
  { value: 'Free State', label: 'Free State' },
  { value: 'Gauteng', label: 'Gauteng' },
  { value: 'KwaZulu-Natal', label: 'KwaZulu-Natal' },
  { value: 'Limpopo', label: 'Limpopo' },
  { value: 'Mpumalanga', label: 'Mpumalanga' },
  { value: 'North West', label: 'North West' },
  { value: 'Northern Cape', label: 'Northern Cape' },
  { value: 'Western Cape', label: 'Western Cape' },
] as const;

import { Badge } from '@/components/ui/Badge';
import { LEAD_STATUSES, QUOTE_STATUSES, JOB_STATUSES } from '@/lib/constants';
import type { LeadStatus, QuoteStatus, JobStatus } from '@/types';

type StatusType = 'lead' | 'quote' | 'job';

interface StatusBadgeProps {
  status: string;
  type: StatusType;
  className?: string;
}

const STATUS_MAPS = {
  lead: LEAD_STATUSES,
  quote: QUOTE_STATUSES,
  job: JOB_STATUSES,
} as const;

export function StatusBadge({ status, type, className }: StatusBadgeProps) {
  const statusList = STATUS_MAPS[type];
  const found = statusList.find(
    (s) => s.value === status
  );

  if (!found) {
    return (
      <Badge variant="secondary" className={className}>
        {status}
      </Badge>
    );
  }

  return (
    <Badge colorClasses={found.color} className={className}>
      {found.label}
    </Badge>
  );
}

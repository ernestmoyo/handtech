import { Badge } from '@/components/ui/Badge';
import type { ServiceType } from '@/types';

const SERVICE_TYPE_STYLES: Record<ServiceType, { label: string; classes: string }> = {
  ELECTRICAL: {
    label: 'Electrical',
    classes: 'bg-yellow-100 text-yellow-800',
  },
  SOLAR: {
    label: 'Solar',
    classes: 'bg-green-100 text-green-800',
  },
  SECURITY: {
    label: 'Security',
    classes: 'bg-red-100 text-red-800',
  },
  PLUMBING: {
    label: 'Plumbing',
    classes: 'bg-blue-100 text-blue-800',
  },
};

interface ServiceTypeBadgeProps {
  serviceType?: ServiceType;
  type?: ServiceType | string;
  className?: string;
}

export function ServiceTypeBadge({ serviceType, type, className }: ServiceTypeBadgeProps) {
  const resolvedType = (serviceType ?? type) as ServiceType;
  const style = SERVICE_TYPE_STYLES[resolvedType];

  if (!style) {
    return (
      <Badge variant="secondary" className={className}>
        {resolvedType}
      </Badge>
    );
  }

  return (
    <Badge colorClasses={style.classes} className={className}>
      {style.label}
    </Badge>
  );
}

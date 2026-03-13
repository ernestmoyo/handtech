import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'navy' | 'orange' | 'default';
  className?: string;
}

export default function StatCard({
  icon: Icon,
  title,
  value,
  trend,
  variant = 'default',
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md',
        className
      )}
    >
      {/* Colored left border */}
      <div
        className={cn(
          'absolute left-0 top-0 bottom-0 w-1 rounded-l-xl',
          variant === 'navy' && 'bg-navy',
          variant === 'orange' && 'bg-accent',
          variant === 'default' && 'bg-gray-300'
        )}
      />

      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p
              className={cn(
                'flex items-center text-xs font-medium',
                trend.isPositive ? 'text-green-600' : 'text-red-500'
              )}
            >
              {trend.isPositive ? '+' : ''}
              {trend.value}% from last month
            </p>
          )}
        </div>

        <div
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-lg',
            variant === 'navy' && 'bg-navy/10 text-navy',
            variant === 'orange' && 'bg-accent/10 text-accent',
            variant === 'default' && 'bg-gray-100 text-gray-600'
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

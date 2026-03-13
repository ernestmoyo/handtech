import * as React from 'react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';

interface DateRange {
  from: string;
  to: string;
}

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
  fromLabel?: string;
  toLabel?: string;
}

export function DateRangePicker({
  value,
  onChange,
  className,
  fromLabel = 'From',
  toLabel = 'To',
}: DateRangePickerProps) {
  return (
    <div className={cn('flex items-end gap-3', className)}>
      <div className="space-y-1">
        <Label htmlFor="date-from">{fromLabel}</Label>
        <Input
          id="date-from"
          type="date"
          value={value.from}
          onChange={(e) => onChange({ ...value, from: e.target.value })}
          max={value.to || undefined}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="date-to">{toLabel}</Label>
        <Input
          id="date-to"
          type="date"
          value={value.to}
          onChange={(e) => onChange({ ...value, to: e.target.value })}
          min={value.from || undefined}
        />
      </div>
    </div>
  );
}

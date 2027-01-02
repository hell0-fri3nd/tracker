'use client';

import type { MouseEvent } from 'react';

import { CalendarDays } from 'lucide-react';

import { getErrorId } from '@/components/custom/field-ids';
import { formatDay } from '@/lib/dates';

type CustomDateChipProps = {
  id: string;
  value: string;
  today: string;
  error?: string;
  onChange: (value: string) => void;
};

const handleOpen = (event: MouseEvent<HTMLInputElement>) => {
  if ('showPicker' in event.currentTarget) event.currentTarget.showPicker();
};

const CustomDateChip = ({ id, value, today, error, onChange }: CustomDateChipProps) => {
  const isToday = value === '' || value === today;

  return (
    <div className="relative inline-flex min-h-12 items-center gap-2 rounded-xl border border-input px-3 text-base transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-aria-invalid:border-destructive motion-reduce:transition-none">
      <CalendarDays aria-hidden="true" className="size-5 text-muted-foreground" />
      <span aria-hidden="true">{isToday ? 'Today' : formatDay(value)}</span>
      <input
        id={id}
        name={id}
        type="date"
        aria-label="Date"
        max={today}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? getErrorId(id) : undefined}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        onClick={handleOpen}
        onChange={(event) => onChange(event.target.value || today)}
      />
    </div>
  );
};

export default CustomDateChip;

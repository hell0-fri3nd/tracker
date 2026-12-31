'use client';

import { useRef, useState } from 'react';

import { CalendarDays } from 'lucide-react';

import CustomField from '@/components/custom/custom-field';
import { getDescribedBy } from '@/components/custom/field-ids';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { formatOrdinal } from '@/lib/paydays';

import CustomDayGrid from './custom-day-grid';

const LAST_DAY_OF_EVERY_MONTH = 28;

const PAIR_HINTS = [
  'Choose the day you are paid.',
  'Paid twice a month? Choose a second day.',
  'Choose another day to replace the nearest one.',
] as const;

type CustomDayFieldProps = {
  id: string;
  label: string;
  days: number[];
  error?: string;
  isPair?: boolean;
  onSelect: (day: number) => void;
};

const CustomDayField = ({
  id,
  label,
  days,
  error,
  isPair = false,
  onSelect,
}: CustomDayFieldProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const words = days.length > 0 ? `Every ${days.map(formatOrdinal).join(' and ')}` : 'Choose a day';
  const hint = days.some((day) => day > LAST_DAY_OF_EVERY_MONTH)
    ? 'Shorter months use the last day.'
    : undefined;

  const handleSelect = (day: number) => {
    onSelect(day);
    if (!isPair) setIsOpen(false);
  };

  return (
    <CustomField id={id} label={label} error={error} hint={hint}>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              aria-label={`${label}, ${words}`}
              aria-invalid={Boolean(error)}
              aria-describedby={getDescribedBy(id, error, hint)}
              className="min-h-12 w-full justify-start gap-2 rounded-xl border-input px-3 text-base sm:min-h-16"
            />
          }
        >
          <CalendarDays aria-hidden="true" className="size-5" />
          {words}
        </PopoverTrigger>
        <PopoverContent
          initialFocus={() => gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')}
          className="max-h-(--available-height) w-92 max-w-(--available-width) gap-2 overflow-y-auto border border-input p-2 text-base shadow-none ring-0 motion-reduce:animate-none"
        >
          <div className="flex min-h-12 items-center justify-between gap-3 pl-2">
            <div aria-live="polite" className="min-w-0">
              <PopoverTitle>{words}</PopoverTitle>
              <p className="text-sm text-muted-foreground">
                {isPair ? PAIR_HINTS[days.length] : 'The same day each month.'}
              </p>
            </div>
            {isPair ? (
              <Button
                type="button"
                className="min-h-12 px-4 text-base"
                onClick={() => setIsOpen(false)}
              >
                Done
              </Button>
            ) : null}
          </div>
          <CustomDayGrid label={label} days={days} gridRef={gridRef} onSelect={handleSelect} />
        </PopoverContent>
      </Popover>
    </CustomField>
  );
};

export default CustomDayField;

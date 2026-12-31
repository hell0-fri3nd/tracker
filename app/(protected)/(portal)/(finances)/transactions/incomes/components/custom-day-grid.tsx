'use client';

import { type KeyboardEvent, type RefObject, useState } from 'react';

import { Button } from '@/components/ui/button';
import { formatOrdinal } from '@/lib/paydays';

const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
  Home: -DAYS.length,
  End: DAYS.length,
};

type CustomDayGridProps = {
  label: string;
  days: number[];
  gridRef: RefObject<HTMLDivElement | null>;
  onSelect: (day: number) => void;
};

const CustomDayGrid = ({ label, days, gridRef, onSelect }: CustomDayGridProps) => {
  const [activeDay, setActiveDay] = useState(days[0] ?? 1);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const target = Math.min(Math.max(activeDay + step, 1), DAYS.length);
    const button = event.currentTarget.children[target - 1];
    if (button instanceof HTMLElement) button.focus();
  };

  return (
    <div
      ref={gridRef}
      role="group"
      aria-label={label}
      className="grid grid-cols-7"
      onKeyDown={handleKeyDown}
    >
      {DAYS.map((day) => (
        <Button
          key={day}
          type="button"
          variant="ghost"
          aria-label={formatOrdinal(day)}
          aria-pressed={days.includes(day)}
          tabIndex={day === activeDay ? 0 : -1}
          className="h-12 w-full px-0 text-base font-normal tabular-nums aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground"
          onFocus={() => setActiveDay(day)}
          onClick={() => onSelect(day)}
        >
          {day}
        </Button>
      ))}
    </div>
  );
};

export default CustomDayGrid;

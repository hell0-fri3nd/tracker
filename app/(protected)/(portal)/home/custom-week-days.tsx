'use client';

import { useState } from 'react';
import Link from 'next/link';

import type { LogEntry } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import { formatDay, formatWeekday } from '@/lib/dates';
import { formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

import CustomWeekChart, { type WeekDay } from './custom-week-chart';

type CustomWeekDaysProps = {
  days: WeekDay[];
  logs: LogEntry[];
  today: string;
};

const CustomWeekDays = ({ days, logs, today }: CustomWeekDaysProps) => {
  const [selected, setSelected] = useState<string | null>(null);
  const dayLogs = logs.filter(({ datedOn }) => datedOn === selected);

  return (
    <div className="rounded-2xl bg-card p-2">
      <CustomWeekChart
        days={days}
        today={today}
        selected={selected}
        onSelect={(date) => setSelected(date === selected ? null : date)}
      />
      <div aria-live="polite">
        {selected ? (
          <div className="px-4 pt-4">
            <h3 className="text-base font-medium">
              {selected === today ? 'Today' : formatWeekday(selected)}, {formatDay(selected)}
            </h3>
            {dayLogs.length > 0 ? (
              <ul>
                {dayLogs.map(({ id, kind, name, amount }) => (
                  <li
                    key={id}
                    className="flex min-h-12 items-center justify-between gap-4 text-base text-muted-foreground"
                  >
                    <span className="min-w-0 wrap-anywhere">
                      {name}
                      {kind === 'payment' ? ', debt payment' : null}
                    </span>
                    <span className="shrink-0 tabular-nums">{formatPeso(amount)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex min-h-12 items-center text-base text-muted-foreground">
                Nothing recorded
              </p>
            )}
            <Link
              href={ROUTES.transactions}
              className="flex min-h-12 w-fit items-center rounded-lg text-base underline underline-offset-4"
            >
              See all transactions
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default CustomWeekDays;

'use client';

import { useId, useState } from 'react';

import type { DailyDay } from '@/app/(protected)/(portal)/(finances)/income/interface';
import CustomChartBar, { type ChartBarKind } from '@/components/custom/custom-chart-bar';
import { dayOfMonthOf, formatDay, formatWeekday } from '@/lib/dates';
import { compareMoney, formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

type CustomDayStripProps = {
  days: DailyDay[];
  perDay: string;
};

const DAYS_SHOWN = 7;
const DAYS_BEFORE_TODAY = 3;

const getKind = ({ spent, isFuture, isToday }: DailyDay): ChartBarKind => {
  if (spent !== null && !isFuture) return 'spent';
  return isFuture || isToday ? 'planned' : 'empty';
};

const getDayText = (day: DailyDay, perDay: string): string => {
  if (day.spent !== null && !day.isFuture) return `${formatPeso(day.spent)} spent, not counting bills`;
  if (day.isToday) return 'nothing recorded yet';
  if (!day.isFuture) return 'nothing recorded';
  return compareMoney(perDay, '0') > 0
    ? `${formatPeso(perDay)} to spend`
    : 'nothing left to spend';
};

const LEGEND = [
  { kind: 'spent', label: 'Spent' },
  { kind: 'planned', label: 'To spend' },
  { kind: 'empty', label: 'Nothing recorded' },
] as const satisfies { kind: ChartBarKind; label: string }[];

const pickDays = (days: DailyDay[]): DailyDay[] => {
  const today = days.findIndex(({ isToday }) => isToday);
  const lastStart = Math.max(0, days.length - DAYS_SHOWN);
  const start = Math.min(Math.max(0, today - DAYS_BEFORE_TODAY), lastStart);
  return days.slice(start, start + DAYS_SHOWN);
};

const CustomDayStrip = ({ days, perDay }: CustomDayStripProps) => {
  const id = useId();
  const shown = pickDays(days);
  const today = shown.find(({ isToday }) => isToday)?.date ?? shown[0]?.date ?? '';
  const [selected, setSelected] = useState(today);
  const active = shown.find(({ date }) => date === selected);
  const highest = Math.max(Number(perDay), ...shown.map(({ spent }) => Number(spent ?? 0)), 1);
  const kinds = new Set(shown.map(getKind));

  return (
    <fieldset className="min-w-0 rounded-2xl bg-card px-3 pt-3 pb-2">
      <legend className="sr-only">Days around today</legend>
      <div className="flex min-w-0">
        {shown.map((day) => {
          const kind = getKind(day);
          const amount = Number(kind === 'spent' ? day.spent : perDay);
          const isActive = day.date === selected;

          return (
            <label
              key={day.date}
              className={cn(
                'flex min-w-0 flex-1 cursor-pointer flex-col rounded-xl py-1 transition-colors hover:bg-muted/50 active:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-ring motion-reduce:transition-none',
                isActive && 'bg-muted',
              )}
            >
              <input
                type="radio"
                name={id}
                value={day.date}
                checked={isActive}
                aria-label={`${formatWeekday(day.date)}, ${formatDay(day.date)}, ${getDayText(day, perDay)}`}
                className="sr-only"
                onChange={() => setSelected(day.date)}
              />
              <span className="flex h-20 items-end justify-center">
                <CustomChartBar kind={kind} percent={(amount / highest) * 100} />
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'flex flex-col border-t border-input pt-1 text-center text-sm text-muted-foreground tabular-nums',
                  day.isToday && 'font-semibold text-foreground',
                )}
              >
                <span className={day.isToday ? 'max-[359px]:text-xs' : undefined}>
                  {day.isToday ? 'Today' : formatWeekday(day.date)}
                </span>
                <span>{dayOfMonthOf(day.date)}</span>
              </span>
            </label>
          );
        })}
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 pt-2">
        {active ? (
          <p aria-live="polite" className="text-base tabular-nums">
            <span className="text-muted-foreground">
              {active.isToday
                ? 'Today'
                : `${formatWeekday(active.date)}, ${formatDay(active.date)}`}
              ,
            </span>{' '}
            <span className="font-medium">{getDayText(active, perDay)}</span>
          </p>
        ) : null}
        <ul className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
          {LEGEND.filter(({ kind }) => kinds.has(kind)).map(({ kind, label }) => (
            <li key={kind} className="flex items-center gap-2">
              <CustomChartBar kind={kind} className={kind === 'empty' ? 'mb-0' : 'h-3 w-2.5'} />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </fieldset>
  );
};

export default CustomDayStrip;

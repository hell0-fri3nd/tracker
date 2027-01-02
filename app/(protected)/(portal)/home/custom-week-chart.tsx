'use client';

import type { CSSProperties } from 'react';

import CustomChartBar from '@/components/custom/custom-chart-bar';
import { formatDay, formatWeekday } from '@/lib/dates';
import { compareMoney, formatPeso, formatPesoShort, percentOf } from '@/lib/money';
import { cn } from '@/lib/utils';

export type WeekDay = { date: string; amount: string; isLogged: boolean };

type CustomWeekChartProps = {
  days: WeekDay[];
  today: string;
  selected: string | null;
  onSelect: (date: string) => void;
};

// Phones (below md, where the bottom nav shows) get the last 5 days; wider screens keep 7.
// Done in CSS so the server render matches every screen.
const PHONE_DAYS = 5;

const findHighest = (days: WeekDay[]): string =>
  days.reduce((top, { amount }) => (compareMoney(amount, top) > 0 ? amount : top), '0.00');

const CustomWeekChart = ({ days, today, selected, onSelect }: CustomWeekChartProps) => {
  const firstPhoneDay = Math.max(days.length - PHONE_DAYS, 0);
  // Bars scale to the days that are on screen: the 5 shown on phones, all 7 on wider screens,
  // so a big day hidden on a phone never shrinks the bars that are visible.
  const highestAll = findHighest(days);
  const highestPhone = findHighest(days.slice(firstPhoneDay));

  return (
    <div className="@container/week">
      <ol className="grid grid-cols-5 md:grid-cols-7">
        {days.map(({ date, amount, isLogged }, index) => {
          const isSelected = date === selected;
          const isToday = date === today;
          const day = isToday ? 'Today' : formatWeekday(date);
          const percentAll = percentOf(amount, highestAll);
          const barHeights = {
            '--bar-phone': `${percentOf(amount, highestPhone)}%`,
            '--bar-all': `${percentAll}%`,
          } as CSSProperties;

          return (
            <li key={date} className={cn('min-w-0', index < firstPhoneDay && 'max-md:hidden')}>
              <button
                type="button"
                aria-expanded={isSelected}
                aria-label={`${day}, ${formatDay(date)}, ${isLogged ? formatPeso(amount) : 'not logged'}`}
                className={cn(
                  'flex w-full cursor-pointer flex-col items-center rounded-xl py-2 transition-colors hover:bg-muted/50 active:bg-muted motion-reduce:transition-none',
                  isSelected && 'bg-muted',
                )}
                onClick={() => onSelect(date)}
              >
                <span
                  aria-hidden="true"
                  style={barHeights}
                  className="flex h-28 w-full flex-col items-center justify-end pt-6 @2xl/week:h-32"
                >
                  {isLogged ? (
                    <CustomChartBar
                      kind="spent"
                      className={cn(
                        'h-(--bar-phone) md:h-(--bar-all)',
                        percentAll > 0 && 'min-h-1.5',
                      )}
                    >
                      {/* Only Today and the tapped day carry a number until the chart is wide
                          enough for every column's full amount, so labels never collide. */}
                      <span
                        className={cn(
                          isToday && 'font-semibold',
                          !isToday && !isSelected && 'hidden @2xl/week:inline',
                        )}
                      >
                        <span className="md:text-xs @2xl/week:hidden">{formatPesoShort(amount)}</span>
                        <span className="hidden @2xl/week:inline">{formatPeso(amount)}</span>
                      </span>
                    </CustomChartBar>
                  ) : (
                    // A quiet dash marks a day with nothing logged; the words are in the label.
                    <CustomChartBar kind="empty" />
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'w-full border-t border-input pt-1 text-sm',
                    isToday ? 'font-semibold' : 'text-muted-foreground',
                  )}
                >
                  {day}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default CustomWeekChart;

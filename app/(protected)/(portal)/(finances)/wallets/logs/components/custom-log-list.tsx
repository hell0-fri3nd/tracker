'use client';

import { type ReactNode, useRef, useState } from 'react';

import CustomTextButton from '@/components/custom/custom-text-button';
import { cn } from '@/lib/utils';

import type { ExpenseOptions } from '../lib/expense-options';
import { getLogIcon, groupLogDays } from '../lib/log-days';
import type { LogEntry } from '../schemas';
import CustomLogDay from './custom-log-day';
import CustomLogEditor from './custom-log-editor';
import CustomLogRow from './custom-log-row';

type CustomLogListProps = {
  logs: LogEntry[];
  options: ExpenseOptions;
  summary?: ReactNode;
  isAllOpenAtFirst?: boolean;
  isInPanel?: boolean;
};

const CustomLogList = ({
  logs,
  options,
  summary,
  isAllOpenAtFirst = false,
  isInPanel = false,
}: CustomLogListProps) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [toggledDays, setToggledDays] = useState<Record<string, boolean>>({});
  const selectedRowRef = useRef<HTMLButtonElement | null>(null);
  const selected = logs.find(({ id }) => id === selectedId);
  const days = groupLogDays(logs, options.today);
  const isDayOpen = (date: string) =>
    toggledDays[date] ?? (isAllOpenAtFirst || date === days[0]?.date);
  const isEveryDayOpen = days.every(({ date }) => isDayOpen(date));

  const handleToggleDay = (date: string, isOpen: boolean) => {
    setToggledDays((toggled) => ({ ...toggled, [date]: isOpen }));
  };

  const handleToggleAll = () => {
    setToggledDays(Object.fromEntries(days.map(({ date }) => [date, !isEveryDayOpen])));
  };

  const handleSelect = (id: string, row: HTMLButtonElement) => {
    selectedRowRef.current = row;
    setSelectedId(id);
    setIsEditing(true);
  };

  const handleClose = () => {
    setIsEditing(false);
    selectedRowRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className={cn('@container flex flex-col', isInPanel ? 'min-h-0 flex-1' : 'gap-2')}>
      {summary ? (
        <div
          className={cn(
            'flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-x-4',
            isInPanel && 'px-4 pb-1 md:px-5',
          )}
        >
          {summary}
          {days.length > 1 ? (
            <CustomTextButton className="min-h-12" onClick={handleToggleAll}>
              {isEveryDayOpen ? 'Close all' : 'Open all'}
            </CustomTextButton>
          ) : null}
        </div>
      ) : null}
      <div
        className={cn(
          isInPanel
            ? 'min-h-0 flex-1 scroll-pt-2 overflow-y-auto border-t [&_button]:scroll-mt-56 @4xl/page:[&_button]:scroll-mt-0'
            : 'rounded-2xl bg-card',
        )}
      >
        {days.map((day) => (
          <CustomLogDay
            key={day.date}
            day={day}
            isOpen={isDayOpen(day.date)}
            onOpenChange={(isOpen) => handleToggleDay(day.date, isOpen)}
          >
            {day.logs.map((log) => (
              <CustomLogRow
                key={log.id}
                log={log}
                icon={getLogIcon(log, options)}
                onSelect={handleSelect}
              />
            ))}
          </CustomLogDay>
        ))}
      </div>
      {selected ? (
        <CustomLogEditor
          key={selected.id}
          log={selected}
          options={options}
          isOpen={isEditing}
          onClose={handleClose}
          onSaved={(date) => handleToggleDay(date, true)}
        />
      ) : null}
    </div>
  );
};

export default CustomLogList;

'use client';

import { useId, useState } from 'react';

import { History } from 'lucide-react';

import CustomDialog from '@/components/custom/custom-dialog';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomTextButton from '@/components/custom/custom-text-button';

import type { ExpenseOptions } from '../lib/expense-options';
import { takeRecentDays } from '../lib/log-days';
import type { LogEntry } from '../schemas';
import CustomLogList from './custom-log-list';

const RECENT_LIMIT = 5;

type CustomRecentLogsProps = {
  logs: LogEntry[];
  options: ExpenseOptions;
  budgetName: string;
};

const CustomRecentLogs = ({ logs, options, budgetName }: CustomRecentLogsProps) => {
  const titleId = useId();
  const [isAllOpen, setIsAllOpen] = useState(false);
  const recent = takeRecentDays(logs, RECENT_LIMIT);
  const count = logs.length;
  const allTitle = `${count} ${count === 1 ? 'transaction' : 'transactions'} this pay period`;

  return (
    <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-2">
      <div className="flex min-h-12 items-center">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <h2 id={titleId} className="text-base font-medium">
            Recent
          </h2>
          {count > 0 ? (
            <p className="min-w-0 text-sm text-muted-foreground">{count} this pay period</p>
          ) : null}
        </div>
      </div>
      {count > 0 ? (
        <CustomLogList logs={recent} options={options} isAllOpenAtFirst />
      ) : (
        <CustomEmptyState
          icon={<History />}
          title="Nothing logged yet"
          hint={`What you log in ${budgetName} this pay period shows here.`}
        />
      )}
      {recent.length < count ? (
        <>
          <CustomTextButton className="w-fit" onClick={() => setIsAllOpen(true)}>
            See all {count}
          </CustomTextButton>
          <CustomDialog open={isAllOpen} onOpenChange={setIsAllOpen} title={allTitle}>
            <div data-dialog-width="wide">
              <CustomLogList logs={logs} options={options} />
            </div>
          </CustomDialog>
        </>
      ) : null}
    </section>
  );
};

export default CustomRecentLogs;

import { ReceiptText, SearchX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomExpenseLink from '@/components/custom/custom-expense-link';
import CustomLinkButton from '@/components/custom/custom-link-button';
import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { formatMonth } from '@/lib/dates';
import { addMoney, formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

import { loadExpenseOptions } from '../lib/load-expense-options';
import type { LogFilters } from '../schemas';
import { logService } from '../service';
import CustomLogList from './custom-log-list';

type CustomLogsViewProps = {
  filters: LogFilters & { month: string };
};

const CustomLogsView = async ({ filters }: CustomLogsViewProps) => {
  const { month } = filters;
  const [logs, options] = await Promise.all([logService.list(filters), loadExpenseOptions()]);
  const isFiltered = Boolean(filters.q || filters.budget);
  const spent = logs.filter(({ kind }) => kind === 'expense').map(({ amount }) => amount);

  return (
    <>
      <h2 className="sr-only">History</h2>
      {logs.length > 0 ? (
        <CustomLogList
          key={`${month} ${filters.budget} ${filters.q}`}
          logs={logs}
          options={options}
          isAllOpenAtFirst={isFiltered}
          summary={
            <p className="text-base text-muted-foreground">
              {spent.length > 0 ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">
                    {formatPeso(addMoney(...spent))}
                  </span>{' '}
                  spent in {isFiltered ? 'these results' : formatMonth(month)}
                </>
              ) : (
                `No expenses in ${isFiltered ? 'these results' : formatMonth(month)}`
              )}
            </p>
          }
        />
      ) : null}
      {logs.length === 0 && isFiltered ? (
        <div className="pt-2">
          <CustomEmptyState
            icon={<SearchX />}
            title="No transactions found"
            hint="Try another word, month or budget."
            action={
              <CustomLinkButton href={ROUTES.transactions} variant="outline">
                Clear filters
              </CustomLinkButton>
            }
          />
        </div>
      ) : null}
      {logs.length === 0 && !isFiltered ? (
        <div className="pt-2">
          <CustomEmptyState
            icon={<ReceiptText />}
            title={`No transactions in ${formatMonth(month)}`}
            hint="Add an expense to see it here."
            action={
              <CustomExpenseLink className={getLinkButtonClasses('default')}>
                Add expense
              </CustomExpenseLink>
            }
          />
        </div>
      ) : null}
    </>
  );
};

export default CustomLogsView;

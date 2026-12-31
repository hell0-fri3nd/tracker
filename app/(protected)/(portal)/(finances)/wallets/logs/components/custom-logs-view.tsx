import { CalendarX, ReceiptText, SearchX } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomExpenseLink from '@/components/custom/custom-expense-link';
import CustomLinkButton from '@/components/custom/custom-link-button';
import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { formatMonth } from '@/lib/dates';
import { addMoney, compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

import { loadExpenseOptions } from '../lib/load-expense-options';
import type { LogFilters } from '../schemas';
import { logService } from '../service';
import CustomLogList from './custom-log-list';

type CustomLogsViewProps = {
  filters: LogFilters & { month: string };
};

const getMonthName = (month: string): string => formatMonth(month).split(' ')[0] ?? month;

const CustomLogsView = async ({ filters }: CustomLogsViewProps) => {
  const { month } = filters;
  const [logs, allLogs, options] = await Promise.all([
    logService.list(filters),
    logService.list(),
    loadExpenseOptions(),
  ]);
  const isFiltered = Boolean(filters.q || filters.budget || filters.wallet);
  const monthName = getMonthName(month);
  const expenses = logs.filter(({ kind }) => kind === 'expense');
  const spent = addMoney(...expenses.map(({ amount }) => amount));
  const scope = isFiltered ? 'these results' : monthName;

  if (logs.length > 0) {
    return (
      <CustomLogList
        key={`${month} ${filters.budget} ${filters.wallet} ${filters.q}`}
        logs={logs}
        options={options}
        isAllOpenAtFirst={Boolean(filters.q)}
        isInPanel
        summary={
          <p className="text-base text-muted-foreground">
            {compareMoney(spent, '0') > 0 ? (
              <>
                <span className="font-medium text-warning tabular-nums">
                  {formatPeso(subtractMoney('0', spent))}
                </span>{' '}
                spent in {scope}
              </>
            ) : (
              `No expenses in ${scope}`
            )}
          </p>
        }
      />
    );
  }

  if (isFiltered) {
    return (
      <div className="px-2 pb-2">
        <CustomEmptyState
          icon={<SearchX />}
          title="No transactions found"
          hint="Try another word, month, budget or wallet."
          action={
            <CustomLinkButton href={`${ROUTES.wallets}?month=${month}`} variant="outline">
              Clear filters
            </CustomLinkButton>
          }
        />
      </div>
    );
  }

  if (allLogs.length === 0) {
    return (
      <div className="px-2 pb-2">
        <CustomEmptyState
          icon={<ReceiptText />}
          title="No transactions yet"
          hint="Add an expense, and it shows here with its wallet."
          action={
            <CustomExpenseLink className={getLinkButtonClasses('outline')}>
              Add expense
            </CustomExpenseLink>
          }
        />
      </div>
    );
  }

  return (
    <div className="px-2 pb-2">
      <CustomEmptyState
        icon={<CalendarX />}
        title={`No transactions in ${monthName}`}
        hint="Pick another month."
      />
    </div>
  );
};

export default CustomLogsView;

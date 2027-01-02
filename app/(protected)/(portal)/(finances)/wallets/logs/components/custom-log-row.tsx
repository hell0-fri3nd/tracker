import { ArrowLeftRight, ChevronRight } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import type { IconName } from '@/lib/icon-names';
import { formatPeso, subtractMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { LogEntry } from '../schemas';

// A category named like its budget, such as Savings in Savings, is said once,
// not "Savings Savings"; this also keeps each detail's key unique.
const getDetails = (log: LogEntry): string[] => [
  ...new Set(
    [log.categoryName, log.budgetName].filter(
      (text): text is string => text !== null && text !== log.name,
    ),
  ),
];

type CustomLogRowProps = {
  log: LogEntry;
  icon: IconName | null;
  onSelect: (id: string, row: HTMLButtonElement) => void;
};

const CustomLogRow = ({ log, icon, onSelect }: CustomLogRowProps) => {
  const isTransfer = log.kind === 'transfer';
  const details = getDetails(log);
  const amount = isTransfer ? formatPeso(log.amount) : formatPeso(subtractMoney('0', log.amount));

  return (
    <li>
      <button
        type="button"
        className="flex min-h-14 w-full cursor-pointer touch-manipulation items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-muted active:bg-muted focus-visible:-outline-offset-2 motion-reduce:transition-none md:px-4"
        onClick={(event) => onSelect(log.id, event.currentTarget)}
      >
        <span className="shrink-0 text-muted-foreground max-sm:hidden">
          {icon ? (
            <CustomIcon name={icon} size={24} />
          ) : (
            <ArrowLeftRight aria-hidden="true" className="size-6" />
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="min-w-0 text-base wrap-anywhere">{log.name}</span>
          {details.length > 0 ? (
            <span className="flex min-w-0 flex-wrap gap-x-2 text-sm text-muted-foreground">
              {details.map((detail) => (
                <span key={detail} className="min-w-0 wrap-anywhere">
                  {detail}
                </span>
              ))}
            </span>
          ) : null}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {log.walletIcon === null || log.walletName === null ? null : (
            <span title={log.walletName} className="max-sm:hidden">
              <CustomIcon name={log.walletIcon} size={18} />
              <span className="sr-only">{log.walletName}</span>
            </span>
          )}
          <span
            className={cn(
              'text-base tabular-nums',
              isTransfer ? 'text-muted-foreground' : 'text-warning',
            )}
          >
            {amount}
          </span>
        </span>
        <span className="flex w-6 shrink-0 justify-center text-muted-foreground max-sm:hidden">
          <ChevronRight aria-hidden="true" className="size-5" />
        </span>
      </button>
    </li>
  );
};

export default CustomLogRow;

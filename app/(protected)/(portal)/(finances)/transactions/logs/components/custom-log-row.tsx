import { ArrowLeftRight, ChevronRight } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import type { IconName } from '@/lib/icon-names';
import { formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { LogEntry } from '../schemas';

const getDetail = (log: LogEntry): string => {
  if (log.kind === 'transfer') return `${log.walletName} to ${log.toWalletName}`;
  return log.kind === 'payment' ? 'Debt' : '';
};

type CustomLogRowProps = {
  log: LogEntry;
  icon: IconName | null;
  onSelect: (id: string, row: HTMLButtonElement) => void;
};

const CustomLogRow = ({ log, icon, onSelect }: CustomLogRowProps) => {
  const isTransfer = log.kind === 'transfer';
  const detail = getDetail(log);

  return (
    <li>
      <button
        type="button"
        className="flex min-h-14 w-full cursor-pointer items-center gap-4 rounded-xl px-3 py-2 md:px-4 text-left transition-colors hover:bg-muted focus-visible:-outline-offset-2 motion-reduce:transition-none"
        onClick={(event) => onSelect(log.id, event.currentTarget)}
      >
        <span className="shrink-0 text-muted-foreground">
          {icon ? (
            <CustomIcon name={icon} size={24} />
          ) : (
            <ArrowLeftRight aria-hidden="true" className="size-6" />
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
          <span className="min-w-0 text-base wrap-anywhere">{log.name}</span>
          {detail ? (
            <span className="min-w-0 text-sm text-muted-foreground wrap-anywhere">{detail}</span>
          ) : null}
        </span>
        <span
          className={cn('shrink-0 text-base tabular-nums', isTransfer && 'text-muted-foreground')}
        >
          {formatPeso(log.amount)}
        </span>
        <span className="flex w-6 shrink-0 justify-center text-muted-foreground">
          <ChevronRight aria-hidden="true" className="size-5" />
        </span>
      </button>
    </li>
  );
};

export default CustomLogRow;

import Link from 'next/link';

import { ChevronDown } from 'lucide-react';

import type { LogEntry } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

type CustomRecentMovesProps = {
  moves: LogEntry[];
};

const CustomRecentMoves = ({ moves }: CustomRecentMovesProps) => {
  const [latest] = moves;
  if (!latest) return null;

  return (
    <Collapsible>
      <div className="flex flex-wrap items-center gap-x-4">
        <p className="min-w-0 text-base text-muted-foreground wrap-anywhere">
          Last transfer: {formatPeso(latest.amount)} from {latest.walletName} to {latest.toWalletName},{' '}
          {formatDay(latest.datedOn)}.
        </p>
        <CollapsibleTrigger className="group/toggle flex min-h-12 cursor-pointer items-center gap-1.5 rounded-lg text-base underline underline-offset-4">
          Recent transfers
          <ChevronDown
            aria-hidden="true"
            className="size-5 transition-transform duration-200 ease-out group-data-panel-open/toggle:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-ending-style:ease-in data-starting-style:h-0 motion-reduce:transition-none">
        <ul className="flex max-w-2xl flex-col gap-2 pt-2">
          {moves.map(({ id, name, amount, datedOn, walletName, toWalletName }) => (
            <li key={id} className="flex items-baseline justify-between gap-4 text-base">
              <p className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                <span className="min-w-0 wrap-anywhere">{name}</span>
                <span className="min-w-0 text-sm text-muted-foreground wrap-anywhere">
                  {walletName} to {toWalletName}, {formatDay(datedOn)}
                </span>
              </p>
              <p className="shrink-0 tabular-nums">{formatPeso(amount)}</p>
            </li>
          ))}
        </ul>
        <Link
          href={ROUTES.transactions}
          className="flex min-h-12 w-fit items-center rounded-lg text-base underline underline-offset-4"
        >
          See all in Transactions
        </Link>
      </CollapsibleContent>
    </Collapsible>
  );
};

export default CustomRecentMoves;

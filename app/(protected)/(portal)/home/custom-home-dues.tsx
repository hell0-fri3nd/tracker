import { ChevronDown } from 'lucide-react';

import CustomPayButton from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-pay-button';
import CustomFoldPanel from '@/components/custom/custom-fold-panel';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';
import { formatPeso } from '@/lib/money';
import { getToday } from '@/lib/today';

import { getDuesText } from './dues-text';
import { loadCutoff, loadLogs, loadWallets } from './home-data';
import { SAMPLE_BUDGET_WALLETS } from './sample';

const CustomHomeDues = async () => {
  const [{ budgets, dues, leftToPay }, logs, wallets] = await Promise.all([
    loadCutoff(),
    loadLogs(),
    loadWallets(),
  ]);
  const hasBills = budgets.some(({ categories }) =>
    categories.some(({ kind }) => kind === 'bill' || kind === 'debt'),
  );
  const walletId = logs.find(({ kind }) => kind === 'expense')?.walletId ?? wallets[0]?.id ?? '';
  const today = getToday();

  if (!hasBills) return null;

  if (dues.length === 0) {
    return (
      <p className="flex min-h-14 items-center rounded-2xl bg-card px-4 text-base text-muted-foreground">
        Nothing left to pay
      </p>
    );
  }

  return (
    <Collapsible className="overflow-hidden rounded-2xl bg-card">
      <CollapsibleTrigger className="group/row flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 text-left text-base transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 motion-reduce:transition-none">
        <span className="min-w-0 flex-1 font-medium tabular-nums">
          {getDuesText(dues, leftToPay)}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/row:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CustomFoldPanel>
        <ul className="flex flex-col gap-2 px-4 pt-1 pb-4">
          {dues.map((due) => (
            <li key={due.id} className="flex items-center gap-4 text-base">
              <span className="min-w-0 flex-1 text-muted-foreground wrap-anywhere">{due.name}</span>
              <span className="shrink-0 tabular-nums">{formatPeso(due.missing)}</span>
              <CustomPayButton
                item={due}
                wallets={wallets}
                walletId={SAMPLE_BUDGET_WALLETS.get(due.budgetId) ?? walletId}
                today={today}
              />
            </li>
          ))}
        </ul>
      </CustomFoldPanel>
    </Collapsible>
  );
};

export default CustomHomeDues;

'use client';

import type { MouseEvent } from 'react';

import { ChevronDown } from 'lucide-react';

import CustomFoldPanel from '@/components/custom/custom-fold-panel';
import { Collapsible, CollapsibleTrigger } from '@/components/ui/collapsible';
import { formatMonth } from '@/lib/dates';

import type { Payday } from '../schemas';
import CustomLedgerGroup from './custom-ledger-group';
import CustomLedgerRow from './custom-ledger-row';

type LedgerGroups = {
  comingUp: Payday[];
  thisPeriod: Payday[];
  earlier: { month: string; paydays: Payday[] }[];
};

type CustomPaydayLedgerProps = {
  groups: LedgerGroups;
  budgets: { id: string }[];
  pickedId: string;
  openMonth: string;
  onPick: (id: string, event: MouseEvent<HTMLButtonElement>) => void;
};

const countPaydays = (count: number): string => (count === 1 ? '1 payday' : `${count} paydays`);

const CustomPaydayLedger = ({
  groups,
  budgets,
  pickedId,
  openMonth,
  onPick,
}: CustomPaydayLedgerProps) => {
  const renderRows = (paydays: Payday[]) => (
    <ul className="flex flex-col gap-1">
      {paydays.map((payday) => (
        <CustomLedgerRow
          key={payday.id}
          payday={payday}
          budgets={budgets}
          isPicked={payday.id === pickedId}
          onPick={onPick}
        />
      ))}
    </ul>
  );

  return (
    <div
      role="region"
      aria-label="Paydays"
      tabIndex={0}
      className="flex min-h-0 flex-col gap-2 overflow-y-auto rounded-2xl bg-card p-2 focus-visible:-outline-offset-2"
    >
      {groups.comingUp.length > 0 ? (
        <CustomLedgerGroup title="Coming up">{renderRows(groups.comingUp)}</CustomLedgerGroup>
      ) : null}
      {groups.thisPeriod.length > 0 ? (
        <CustomLedgerGroup title="This pay period">{renderRows(groups.thisPeriod)}</CustomLedgerGroup>
      ) : null}
      {groups.earlier.length > 0 ? (
        <CustomLedgerGroup title="Earlier">
          <ul className="flex flex-col gap-1">
            {groups.earlier.map(({ month, paydays }) => (
              <li key={month}>
                <Collapsible defaultOpen={month === openMonth}>
                  <CollapsibleTrigger className="group/month flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-base transition-colors hover:bg-muted/60 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none">
                    <span className="min-w-0 flex-1">
                      {formatMonth(month)}
                      <span className="ml-3 text-sm text-muted-foreground">
                        {countPaydays(paydays.length)}
                      </span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-5 shrink-0 -rotate-90 text-muted-foreground transition-transform duration-200 ease-out group-data-panel-open/month:rotate-0 motion-reduce:transition-none"
                    />
                  </CollapsibleTrigger>
                  <CustomFoldPanel>{renderRows(paydays)}</CustomFoldPanel>
                </Collapsible>
              </li>
            ))}
          </ul>
        </CustomLedgerGroup>
      ) : null}
    </div>
  );
};

export default CustomPaydayLedger;

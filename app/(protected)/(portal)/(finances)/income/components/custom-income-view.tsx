'use client';

import { type MouseEvent, type ReactNode, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import CustomDialog from '@/components/custom/custom-dialog';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';

import CustomAddIncome from '../incomes/components/custom-add-income';
import type { AssignBudget } from '../incomes/components/custom-allocate-form';
import CustomPaydayLedger from '../incomes/components/custom-payday-ledger';
import CustomUnassignedStrip from '../incomes/components/custom-unassigned-strip';
import { getPayslipTitle } from '../incomes/lib/income-name';
import type { Payday } from '../incomes/schemas';
import type { PaydayGroups } from '../lib/payday-groups';
import CustomPayslipPanel from './custom-payslip-panel';

const TWO_COLUMNS_FROM = 896;

type CustomIncomeViewProps = {
  lead: ReactNode;
  paydays: Payday[];
  groups: PaydayGroups;
  unassigned: Payday[];
  defaultPickedId: string;
  openMonth: string;
  budgets: AssignBudget[];
  wallets: PickerWallet[];
  walletId: string;
  today: string;
  isAddPrimary: boolean;
  settingsLink?: ReactNode;
};

const CustomIncomeView = ({
  lead,
  paydays,
  groups,
  unassigned,
  defaultPickedId,
  openMonth,
  budgets,
  wallets,
  walletId,
  today,
  isAddPrimary,
  settingsLink,
}: CustomIncomeViewProps) => {
  const searchParams = useSearchParams();
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const pickedId = searchParams.get('payday') ?? defaultPickedId;
  const picked =
    paydays.find(({ id }) => id === pickedId) ?? paydays.find(({ id }) => id === defaultPickedId);
  const sheetPayday = paydays.find(({ id }) => id === sheetId);

  const handlePick = (id: string, event: MouseEvent<HTMLButtonElement>) => {
    const params = new URLSearchParams(window.location.search);
    params.set('payday', id);
    window.history.pushState(null, '', `?${params.toString()}`);
    const view = event.currentTarget.closest('[data-income-view]');
    if (!view || view.clientWidth >= TWO_COLUMNS_FROM) return;
    setSheetId(id);
    setIsSheetOpen(true);
  };

  return (
    <div data-income-view className="@container">
      <div className="grid grid-cols-1 gap-6 @4xl:h-[calc(100dvh-var(--spacing-header)-3rem)] @4xl:min-h-120 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex min-h-0 min-w-0 flex-col gap-6">
          {lead}
          {unassigned.length > 0 ? (
            <CustomUnassignedStrip paydays={unassigned} budgets={budgets} />
          ) : null}
          <CustomPaydayLedger
            groups={groups}
            budgets={budgets}
            pickedId={picked?.id ?? ''}
            openMonth={openMonth}
            onPick={handlePick}
          />
          <div className="mt-auto flex flex-col gap-3">
            <CustomAddIncome
              wallets={wallets}
              walletId={walletId}
              today={today}
              isPrimary={isAddPrimary}
            />
            {settingsLink}
          </div>
        </div>
        {picked ? (
          <div className="hidden min-h-0 min-w-0 @4xl:flex">
            <CustomPayslipPanel key={picked.id} payday={picked} budgets={budgets} wallets={wallets} />
          </div>
        ) : null}
      </div>
      {sheetPayday ? (
        <CustomDialog
          open={isSheetOpen}
          onOpenChange={setIsSheetOpen}
          title={getPayslipTitle(sheetPayday)}
        >
          <CustomPayslipPanel
            key={sheetPayday.id}
            payday={sheetPayday}
            budgets={budgets}
            wallets={wallets}
            isInSheet
          />
        </CustomDialog>
      ) : null}
    </div>
  );
};

export default CustomIncomeView;

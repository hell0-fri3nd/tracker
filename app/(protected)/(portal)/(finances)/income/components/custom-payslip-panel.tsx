'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import CustomIcon from '@/components/custom/custom-icon';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import { Button } from '@/components/ui/button';
import { formatDay } from '@/lib/dates';
import { compareMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import CustomAllocateForm, {
  type AssignBudget,
} from '../incomes/components/custom-allocate-form';
import CustomIncomeForm from '../incomes/components/custom-income-form';
import CustomPayslip from '../incomes/components/custom-payslip';
import { getPayslipTitle } from '../incomes/lib/income-name';
import type { Payday } from '../incomes/schemas';

type PanelDialog = 'edit' | 'assign' | null;

type CustomPayslipPanelProps = {
  payday: Payday;
  budgets: AssignBudget[];
  wallets: PickerWallet[];
  isInSheet?: boolean;
};

const CustomPayslipPanel = ({ payday, budgets, wallets, isInSheet = false }: CustomPayslipPanelProps) => {
  const [dialog, setDialog] = useState<PanelDialog>(null);
  const isSalary = payday.isDefault;
  const editLabel = isSalary ? `Edit ${formatDay(payday.receivedOn)} salary` : `Edit ${payday.name}`;
  const canAssign = !payday.isUpcoming && compareMoney(payday.unassigned, '0') !== 0;
  const close = () => setDialog(null);

  return (
    <article
      aria-label={getPayslipTitle(payday)}
      className={cn(
        'flex min-h-0 flex-col gap-6',
        !isInSheet && 'flex-1 overflow-y-auto rounded-2xl bg-card p-5 md:p-6',
      )}
    >
      {isInSheet ? null : (
        <header className="flex flex-col gap-0.5">
          <h2 className="flex flex-wrap items-baseline gap-x-3 text-lg font-semibold">
            <span className="min-w-0 wrap-anywhere">{getPayslipTitle(payday)}</span>
            {payday.isUpcoming ? (
              <span className="text-sm font-normal text-muted-foreground">Upcoming</span>
            ) : null}
          </h2>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CustomIcon name={payday.walletIcon} size={20} />
            {payday.walletName}
          </p>
        </header>
      )}
      {isInSheet ? (
        <p className="-mt-2 flex items-center gap-2 text-sm text-muted-foreground">
          <CustomIcon name={payday.walletIcon} size={20} />
          {payday.isUpcoming ? `Upcoming, ${payday.walletName}` : payday.walletName}
        </p>
      ) : null}
      <CustomPayslip payday={payday} budgets={budgets} />
      <div className="mt-auto grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-12 border-input px-4 text-base"
          onClick={() => setDialog('edit')}
        >
          {editLabel}
        </Button>
        {canAssign ? (
          <Button
            type="button"
            variant="outline"
            className="min-h-12 border-input px-4 text-base"
            onClick={() => setDialog('assign')}
          >
            Assign money
          </Button>
        ) : null}
      </div>
      <CustomDialog
        open={dialog === 'edit'}
        onOpenChange={(isOpen) => setDialog(isOpen ? 'edit' : null)}
        title={isSalary ? 'Edit payday' : 'Edit income'}
      >
        <CustomIncomeForm payday={payday} wallets={wallets} onDone={close} />
      </CustomDialog>
      <CustomDialog
        open={dialog === 'assign'}
        onOpenChange={(isOpen) => setDialog(isOpen ? 'assign' : null)}
        title="Assign money"
      >
        <CustomAllocateForm payday={payday} budgets={budgets} onDone={close} />
      </CustomDialog>
    </article>
  );
};

export default CustomPayslipPanel;

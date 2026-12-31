'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';
import { formatDay } from '@/lib/dates';

import type { WalletOption } from '../lib/wallet-option';
import type { Payday } from '../schemas';
import CustomAllocateForm from './custom-allocate-form';
import CustomIncomeForm from './custom-income-form';
import CustomPayslip from './custom-payslip';

type PaydayView = 'payslip' | 'income' | 'divide';

type CustomPaydayDialogProps = {
  payday: Payday;
  wallets: WalletOption[];
  budgets: { id: string; name: string; percent: number | null; amount: string | null }[];
  isOpen: boolean;
  onClose: () => void;
};

const CustomPaydayDialog = ({
  payday,
  wallets,
  budgets,
  isOpen,
  onClose,
}: CustomPaydayDialogProps) => {
  const [view, setView] = useState<PaydayView>('payslip');
  const showPayslip = () => setView('payslip');
  const date = formatDay(payday.receivedOn);
  const titles = {
    payslip: `${payday.name}, ${date}`,
    income: `Edit ${payday.name}, ${date}`,
    divide: `Assign ${payday.name}, ${date}`,
  } as const satisfies Record<PaydayView, string>;

  return (
    <CustomDialog open={isOpen} onOpenChange={onClose} title={titles[view]}>
      {view === 'payslip' ? (
        <div className="flex flex-col gap-6">
          <CustomPayslip payday={payday} budgets={budgets} />
          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              className="min-h-12 border-input px-4 text-base"
              onClick={() => setView('income')}
            >
              {payday.day === null ? 'Edit income' : 'Edit salary'}
            </Button>
            {payday.isUpcoming ? null : (
              <Button
                type="button"
                className="min-h-12 px-4 text-base"
                onClick={() => setView('divide')}
              >
                Assign money
              </Button>
            )}
          </div>
        </div>
      ) : null}
      {view === 'income' ? (
        <CustomIncomeForm payday={payday} wallets={wallets} onDone={showPayslip} />
      ) : null}
      {view === 'divide' ? (
        <CustomAllocateForm payday={payday} budgets={budgets} onDone={showPayslip} />
      ) : null}
    </CustomDialog>
  );
};

export default CustomPaydayDialog;

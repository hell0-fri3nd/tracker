'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { formatDay } from '@/lib/dates';

import type { PaydayOptions } from '../lib/payday-row';
import type { Payday } from '../schemas';
import CustomPaydayDialog from './custom-payday-dialog';

type CustomPayslipButtonProps = {
  payday: Payday;
  options: PaydayOptions;
};

const CustomPayslipButton = ({ payday, options }: CustomPayslipButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-label={`View payslip, ${formatDay(payday.receivedOn)}`}
        className="min-h-12 self-start border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        View payslip
      </Button>
      <CustomPaydayDialog
        key={String(isOpen)}
        payday={payday}
        wallets={options.wallets}
        budgets={options.budgets}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
};

export default CustomPayslipButton;

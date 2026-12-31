'use client';

import { useState } from 'react';

import { Plus } from 'lucide-react';

import CustomDialog from '@/components/custom/custom-dialog';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import CustomAddIncomeForm from './custom-add-income-form';

type CustomAddIncomeProps = {
  wallets: PickerWallet[];
  walletId: string;
  today: string;
  isPrimary?: boolean;
};

const CustomAddIncome = ({ isPrimary = false, ...props }: CustomAddIncomeProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={isPrimary ? 'default' : 'outline'}
        className={cn('min-h-12 w-full px-4 text-base', !isPrimary && 'border-input')}
        onClick={() => setIsOpen(true)}
      >
        <Plus aria-hidden="true" className="size-5" />
        Add other income
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="Add other income">
        <CustomAddIncomeForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomAddIncome;

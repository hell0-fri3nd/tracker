'use client';

import { useState } from 'react';

import { Plus } from 'lucide-react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';

import type { PickerWallet } from '../../components/custom-wallet-picker';
import CustomAddIncomeForm from './custom-add-income-form';

type CustomAddIncomeProps = {
  wallets: PickerWallet[];
  walletId: string;
  today: string;
};

const CustomAddIncome = (props: CustomAddIncomeProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="min-h-12 w-full border-input px-4 text-base sm:w-auto sm:self-start"
        onClick={() => setIsOpen(true)}
      >
        <Plus aria-hidden="true" className="size-5" />
        Add other income
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="Other income">
        <CustomAddIncomeForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomAddIncome;

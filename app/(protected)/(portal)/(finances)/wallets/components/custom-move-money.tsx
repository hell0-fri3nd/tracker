'use client';

import { useState } from 'react';

import { ArrowLeftRight } from 'lucide-react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';

import CustomTransferForm, {
  type CustomTransferFormProps,
} from '../logs/components/custom-transfer-form';

type CustomMoveMoneyProps = Pick<
  CustomTransferFormProps,
  'wallets' | 'fromWalletId' | 'toWalletId' | 'today'
>;

const CustomMoveMoney = (props: CustomMoveMoneyProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button type="button" className="min-h-12 px-4 text-base" onClick={() => setIsOpen(true)}>
        <ArrowLeftRight aria-hidden="true" className="size-5" />
        Transfer money
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="Transfer money">
        <CustomTransferForm {...props} title="Transfer money" onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomMoveMoney;

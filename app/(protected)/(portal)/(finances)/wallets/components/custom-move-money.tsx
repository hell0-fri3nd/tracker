'use client';

import { useState } from 'react';

import { ArrowRightLeft } from 'lucide-react';

import CustomTransferForm, {
  type CustomTransferFormProps,
} from '@/app/(protected)/(portal)/(finances)/transactions/logs/components/custom-transfer-form';
import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';

type CustomMoveMoneyProps = Pick<
  CustomTransferFormProps,
  'wallets' | 'fromWalletId' | 'toWalletId' | 'today'
>;

const CustomMoveMoney = (props: CustomMoveMoneyProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button type="button" className="min-h-12 px-3 text-base md:px-4" onClick={() => setIsOpen(true)}>
        <ArrowRightLeft aria-hidden="true" className="size-5" />
        Transfer money
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="Transfer money">
        <CustomTransferForm {...props} title="Transfer money" onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomMoveMoney;

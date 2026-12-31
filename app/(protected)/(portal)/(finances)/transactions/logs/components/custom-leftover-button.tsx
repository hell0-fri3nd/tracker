'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';

import CustomLeftoverForm, { type CustomLeftoverFormProps } from './custom-leftover-form';

type CustomLeftoverButtonProps = Omit<CustomLeftoverFormProps, 'onDone'>;

const CustomLeftoverButton = (props: CustomLeftoverButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="min-h-11 border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        Transfer to Savings
      </Button>
      <CustomDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Transfer to Savings"
        description="This money is left from your last pay period. It is not in your current budgets."
      >
        <CustomLeftoverForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomLeftoverButton;

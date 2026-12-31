'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';

import CustomAddMoneyForm, { type CustomAddMoneyFormProps } from './custom-add-money-form';
import CustomDialog from './custom-dialog';

type CustomAddMoneyDialogProps = Omit<CustomAddMoneyFormProps, 'onDone'>;

const CustomAddMoneyDialog = (props: CustomAddMoneyDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const title = `Add money to ${props.itemName}`;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-label={title}
        className="min-h-12 border-input px-4 text-base whitespace-nowrap"
        onClick={() => setIsOpen(true)}
      >
        Add money
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title={title}>
        <CustomAddMoneyForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomAddMoneyDialog;

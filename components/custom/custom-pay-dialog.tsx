'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';

import CustomDialog from './custom-dialog';
import CustomPayAmountForm, { type CustomPayAmountFormProps } from './custom-pay-amount-form';

type CustomPayDialogProps = Omit<CustomPayAmountFormProps, 'onDone'>;

const CustomPayDialog = (props: CustomPayDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const verb = props.kind === 'give' ? 'Give' : 'Pay';
  const title = props.kind === 'give' ? `Give to ${props.itemName}` : `Pay ${props.itemName}`;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-label={title}
        className="min-h-12 border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        {verb}
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title={title}>
        <CustomPayAmountForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomPayDialog;

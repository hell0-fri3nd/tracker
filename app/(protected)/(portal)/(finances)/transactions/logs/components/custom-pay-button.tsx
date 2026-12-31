'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';

import CustomPayForm, { type CustomPayFormProps } from './custom-pay-form';

type CustomPayButtonProps = Omit<CustomPayFormProps, 'onDone'>;

const CustomPayButton = (props: CustomPayButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-label={`Pay ${props.item.name}`}
        className="min-h-12 border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        Pay
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title={`Pay ${props.item.name}`}>
        <CustomPayForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomPayButton;

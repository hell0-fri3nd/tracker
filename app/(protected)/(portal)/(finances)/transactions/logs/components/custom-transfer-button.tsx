'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';

import CustomTransferForm, { type CustomTransferFormProps } from './custom-transfer-form';

type CustomTransferButtonProps = Omit<CustomTransferFormProps, 'onDone'> & {
  label: string;
};

const CustomTransferButton = ({ label, ...props }: CustomTransferButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="min-h-11 border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        {label}
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title={props.title}>
        <CustomTransferForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomTransferButton;

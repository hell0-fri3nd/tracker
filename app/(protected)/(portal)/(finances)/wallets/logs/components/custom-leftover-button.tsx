'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import CustomLeftoverForm, { type CustomLeftoverFormProps } from './custom-leftover-form';

type CustomLeftoverButtonProps = Omit<CustomLeftoverFormProps, 'onDone'> & {
  isPrimary?: boolean;
};

const CustomLeftoverButton = ({ isPrimary = true, ...props }: CustomLeftoverButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={isPrimary ? 'default' : 'outline'}
        className={cn('min-h-12 px-4 text-base', !isPrimary && 'border-input')}
        onClick={() => setIsOpen(true)}
      >
        Move to Savings
      </Button>
      <CustomDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Move to Savings"
        description="This money is left from your last pay period. It is not in your current budgets."
      >
        <CustomLeftoverForm {...props} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomLeftoverButton;

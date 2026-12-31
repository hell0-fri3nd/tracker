'use client';

import { useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import { Button } from '@/components/ui/button';

import type { PaydayOptions } from '../lib/payday-row';
import type { Payday } from '../schemas';
import CustomAllocateForm from './custom-allocate-form';

type CustomAssignButtonProps = {
  payday: Payday;
  name: string;
  budgets: PaydayOptions['budgets'];
};

const CustomAssignButton = ({ payday, name, budgets }: CustomAssignButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-label={`Assign ${name}`}
        className="min-h-12 shrink-0 border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        Assign
      </Button>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title={`Assign ${name}`}>
        <CustomAllocateForm payday={payday} budgets={budgets} onDone={() => setIsOpen(false)} />
      </CustomDialog>
    </>
  );
};

export default CustomAssignButton;

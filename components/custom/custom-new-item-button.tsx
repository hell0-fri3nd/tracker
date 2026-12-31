'use client';

import { type ReactNode, useState } from 'react';

import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';

import CustomDialog from './custom-dialog';

type CustomNewItemButtonProps = {
  label: string;
  title: string;
  initialFocusId?: string;
  renderForm: (close: () => void) => ReactNode;
};

const CustomNewItemButton = ({
  label,
  title,
  initialFocusId,
  renderForm,
}: CustomNewItemButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="min-h-12 border-input px-4 text-base"
        onClick={() => setIsOpen(true)}
      >
        <Plus aria-hidden="true" className="size-5" />
        {label}
      </Button>
      <CustomDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title={title}
        initialFocusId={initialFocusId}
      >
        {renderForm(() => setIsOpen(false))}
      </CustomDialog>
    </>
  );
};

export default CustomNewItemButton;

'use client';

import { type ReactNode, useState } from 'react';

import CustomDialog from './custom-dialog';
import CustomFold from './custom-fold';
import CustomTextButton from './custom-text-button';

type CustomMoreFoldProps = {
  title: string;
  isWide?: boolean;
  children: ReactNode;
};

const CustomMoreFold = ({ title, isWide = false, children }: CustomMoreFoldProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="lg:hidden">
        <CustomFold title={title}>{children}</CustomFold>
      </div>
      <CustomTextButton className="hidden w-fit lg:inline-flex" onClick={() => setIsOpen(true)}>
        {title}
      </CustomTextButton>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title={title}>
        <div data-dialog-width={isWide ? 'wide' : undefined}>
          {children}
        </div>
      </CustomDialog>
    </>
  );
};

export default CustomMoreFold;

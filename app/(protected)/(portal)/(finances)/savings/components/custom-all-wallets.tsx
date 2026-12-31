'use client';

import { type ReactNode, useState } from 'react';

import CustomDialog from '@/components/custom/custom-dialog';
import CustomTextButton from '@/components/custom/custom-text-button';

type CustomAllWalletsProps = {
  count: number;
  children: ReactNode;
};

const CustomAllWallets = ({ count, children }: CustomAllWalletsProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const title = `Show all ${count} wallets`;

  return (
    <>
      <CustomTextButton className="w-fit" onClick={() => setIsOpen(true)}>
        {title}
      </CustomTextButton>
      <CustomDialog open={isOpen} onOpenChange={setIsOpen} title="Where your savings are kept">
        {children}
      </CustomDialog>
    </>
  );
};

export default CustomAllWallets;

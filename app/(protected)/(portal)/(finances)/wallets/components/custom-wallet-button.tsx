'use client';

import { useState } from 'react';

import { Pencil, Plus } from 'lucide-react';

import CustomTextButton from '@/components/custom/custom-text-button';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

import type { Wallet } from '../schemas';
import CustomWalletDialog from './custom-wallet-dialog';

type CustomWalletButtonProps = {
  wallet?: Pick<Wallet, 'id' | 'name' | 'icon' | 'isSavings'> & { balance: string };
  isText?: boolean;
};

const CustomWalletButton = ({ wallet, isText = false }: CustomWalletButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const title = wallet ? `Edit ${wallet.name}` : 'New wallet';

  return (
    <>
      {wallet && isText ? (
        <CustomTextButton className="min-h-12" onClick={() => setIsOpen(true)}>{title}</CustomTextButton>
      ) : null}
      {wallet && !isText ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                aria-label={title}
                className="-mr-1 size-12 border-input md:-mr-2"
                onClick={() => setIsOpen(true)}
              />
            }
          >
            <Pencil aria-hidden="true" className="size-6" />
          </TooltipTrigger>
          <TooltipContent>{title}</TooltipContent>
        </Tooltip>
      ) : null}
      {wallet ? null : (
        <Button
          type="button"
          variant="outline"
          className="min-h-12 border-input px-3 text-base md:px-4"
          onClick={() => setIsOpen(true)}
        >
          <Plus aria-hidden="true" className="size-5" />
          Add wallet
        </Button>
      )}
      <CustomWalletDialog wallet={wallet} isOpen={isOpen} onOpenChange={setIsOpen} />
    </>
  );
};

export default CustomWalletButton;

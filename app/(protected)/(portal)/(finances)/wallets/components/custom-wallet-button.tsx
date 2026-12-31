'use client';

import { useState } from 'react';

import { Pencil, Plus } from 'lucide-react';

import { ICON_BUTTON_CLASSES } from '@/components/custom/icon-button-classes';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import type { WalletHolding } from '../schemas';
import CustomWalletDialog from './custom-wallet-dialog';

type CustomWalletButtonProps = {
  wallet?: WalletHolding;
  isPrimary?: boolean;
};

const CustomWalletButton = ({ wallet, isPrimary = false }: CustomWalletButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const title = wallet ? `Edit ${wallet.name}` : 'Add wallet';

  return (
    <>
      {wallet ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                aria-label={title}
                className={ICON_BUTTON_CLASSES}
                onClick={() => setIsOpen(true)}
              />
            }
          >
            <Pencil aria-hidden="true" className="size-6" />
          </TooltipTrigger>
          <TooltipContent>{title}</TooltipContent>
        </Tooltip>
      ) : (
        <Button
          type="button"
          variant={isPrimary ? 'default' : 'outline'}
          className={cn('min-h-12 px-4 text-base', !isPrimary && 'border-input')}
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

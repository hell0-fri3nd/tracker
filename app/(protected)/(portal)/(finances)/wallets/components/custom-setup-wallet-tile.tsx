'use client';

import { Check } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import { WALLET_LOGO_NAMES } from '@/lib/icon-names';
import { cn } from '@/lib/utils';
import type { SetupWalletDraft } from '@/stores/onboarding-store';

import { SETUP_TILE_CLASSES } from './setup-tile-classes';

type CustomSetupWalletTileProps = {
  wallet: SetupWalletDraft;
  errorId?: string;
  onToggle: () => void;
};

const CustomSetupWalletTile = ({ wallet, errorId, onToggle }: CustomSetupWalletTileProps) => {
  const isLogo = WALLET_LOGO_NAMES.some((logo) => logo === wallet.icon);

  return (
    <label
      className={cn(
        SETUP_TILE_CLASSES,
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
        wallet.isPicked
          ? 'border-foreground bg-card ring-1 ring-foreground ring-inset'
          : 'border-input hover:bg-muted',
      )}
    >
      <input
        type="checkbox"
        checked={wallet.isPicked}
        aria-invalid={Boolean(errorId)}
        aria-describedby={errorId}
        className="sr-only"
        onChange={onToggle}
      />
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-2 right-2 flex size-5 items-center justify-center rounded-full border',
          wallet.isPicked ? 'border-primary bg-primary text-primary-foreground' : 'border-input',
        )}
      >
        {wallet.isPicked ? <Check className="size-3.5" /> : null}
      </span>
      <span className="flex h-13 items-center">
        <CustomIcon name={wallet.icon} size={isLogo ? 52 : 40} />
      </span>
      <span className="line-clamp-2 w-full font-semibold wrap-anywhere">
        {wallet.name}
      </span>
    </label>
  );
};

export default CustomSetupWalletTile;

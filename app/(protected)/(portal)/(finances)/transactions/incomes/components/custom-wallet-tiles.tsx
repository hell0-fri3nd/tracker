'use client';

import CustomIcon from '@/components/custom/custom-icon';

import CustomWalletPicker from '../../components/custom-wallet-picker';
import type { WalletOption } from '../lib/wallet-option';

type CustomWalletTilesProps = {
  id: string;
  legend: string;
  value: string;
  wallets: WalletOption[];
  error?: string;
  onChange: (walletId: string) => void;
};

const CustomWalletTiles = ({
  id,
  legend,
  value,
  wallets,
  error,
  onChange,
}: CustomWalletTilesProps) => {
  const [only] = wallets;

  if (wallets.length === 1 && only?.id === value) {
    return (
      <p className="flex min-h-8 min-w-0 items-center gap-2 text-base">
        <span className="shrink-0 text-muted-foreground">Paid into</span>
        <CustomIcon name={only.icon ?? 'wallet'} size={24} />
        <span className="min-w-0 font-medium wrap-anywhere">{only.name}</span>
      </p>
    );
  }

  return (
    <CustomWalletPicker
      id={id}
      legend={legend}
      value={value}
      wallets={wallets}
      error={error}
      onChange={onChange}
    />
  );
};

export default CustomWalletTiles;

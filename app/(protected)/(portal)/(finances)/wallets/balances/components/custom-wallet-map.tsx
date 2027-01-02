'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { compareMoney } from '@/lib/money';

import { getShareClass } from '../../lib/share-class';
import type { WalletHolding } from '../../schemas';
import CustomWalletShareBar from './custom-wallet-share-bar';
import CustomWalletTile from './custom-wallet-tile';

type CustomWalletMapProps = {
  wallets: WalletHolding[];
  pickedId: string | null;
};

const CustomWalletMap = ({ wallets, pickedId }: CustomWalletMapProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filled = wallets.filter(({ balance }) => compareMoney(balance, '0') > 0);

  const handleToggle = (walletId: string) => {
    const params = new URLSearchParams(searchParams);
    if (walletId === pickedId) params.delete('wallet');
    else params.set('wallet', walletId);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const getRowShare = (wallet: WalletHolding): string | null => {
    const index = filled.indexOf(wallet);
    return index === -1 || filled.length < 2 ? null : getShareClass(index);
  };

  return (
    <div className="flex min-h-0 flex-col gap-4">
      <CustomWalletShareBar wallets={filled} />
      <ul aria-label="Wallets, most money first" className="flex min-h-0 flex-col gap-2 overflow-y-auto">
        {wallets.map((wallet) => (
          <CustomWalletTile
            key={wallet.id}
            wallet={wallet}
            shareClass={getRowShare(wallet)}
            isPicked={wallet.id === pickedId}
            onToggle={handleToggle}
          />
        ))}
      </ul>
    </div>
  );
};

export default CustomWalletMap;

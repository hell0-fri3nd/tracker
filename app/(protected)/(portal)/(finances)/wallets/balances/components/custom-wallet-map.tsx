'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { addMoney, compareMoney, percentOf } from '@/lib/money';
import { cn } from '@/lib/utils';

import type { WalletHolding } from '../../schemas';
import CustomWalletTile from './custom-wallet-tile';

const MAP_TILES = 4;
const ROOMY_PERCENT = 50;

type CustomWalletMapProps = {
  wallets: WalletHolding[];
  pickedId: string | null;
};

const getGrow = (wallets: WalletHolding[]): number =>
  Math.max(1, Math.round(wallets.reduce((sum, { balance }) => sum + Number(balance), 0)));

const CustomWalletMap = ({ wallets, pickedId }: CustomWalletMapProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filled = wallets.filter(({ balance }) => compareMoney(balance, '0') > 0);
  const mapped = filled.slice(0, MAP_TILES);
  const small = wallets.filter((wallet) => !mapped.includes(wallet));
  const [lead, ...others] = mapped;
  const othersTotal = addMoney(...others.map(({ balance }) => balance));

  const handleToggle = (walletId: string) => {
    const params = new URLSearchParams(searchParams);
    if (walletId === pickedId) params.delete('wallet');
    else params.set('wallet', walletId);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <div className={cn('flex min-h-0 flex-col gap-3', others.length > 0 && '@4xl/page:flex-1')}>
      {lead ? (
        <ul
          aria-label="Wallets, most money first"
          className={cn(
            'flex min-h-0 gap-1',
            others.length > 0
              ? 'h-auto flex-col @md/page:h-56 @md/page:flex-row @4xl/page:h-auto @4xl/page:min-h-40 @4xl/page:flex-1'
              : 'h-40',
          )}
        >
          <CustomWalletTile
            wallet={lead}
            size="lead"
            isPicked={lead.id === pickedId}
            style={{ flexGrow: getGrow([lead]) }}
            onToggle={handleToggle}
          />
          {others.length > 0 ? (
            <li
              style={{ flexGrow: getGrow(others) }}
              className="flex min-w-0 basis-0 @md/page:min-w-36 @4xl/page:min-w-40"
            >
              <ul aria-label="More wallets" className="flex min-w-0 flex-1 flex-col gap-1">
                {others.map((wallet) => (
                  <CustomWalletTile
                    key={wallet.id}
                    wallet={wallet}
                    size={percentOf(wallet.balance, othersTotal) >= ROOMY_PERCENT ? 'roomy' : 'slim'}
                    isPicked={wallet.id === pickedId}
                    style={{ flexGrow: getGrow([wallet]) }}
                    onToggle={handleToggle}
                  />
                ))}
              </ul>
            </li>
          ) : null}
        </ul>
      ) : null}
      {small.length > 0 ? (
        <ul
          aria-label={lead ? 'Other wallets' : 'Wallets'}
          className="grid shrink-0 grid-cols-2 gap-2"
        >
          {small.map((wallet) => (
            <CustomWalletTile
              key={wallet.id}
              wallet={wallet}
              size="small"
              isPicked={wallet.id === pickedId}
              onToggle={handleToggle}
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
};

export default CustomWalletMap;

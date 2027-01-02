'use client';

import CustomIcon from '@/components/custom/custom-icon';
import { compareMoney, formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

import CustomWalletButton from '../../components/custom-wallet-button';
import type { WalletHolding } from '../../schemas';

type CustomWalletTileProps = {
  wallet: WalletHolding;
  shareClass: string | null;
  isPicked: boolean;
  onToggle: (walletId: string) => void;
};

const getLabel = (wallet: WalletHolding, isPicked: boolean): string => {
  const saved =
    compareMoney(wallet.saved, '0') > 0 ? `, ${formatPeso(wallet.saved)} savings` : '';
  const action = isPicked ? 'Showing only this wallet in History' : 'Show only this wallet in History';
  return `${wallet.name}, ${formatPeso(wallet.balance)}${saved}. ${action}`;
};

const CustomWalletTile = ({ wallet, shareClass, isPicked, onToggle }: CustomWalletTileProps) => {
  const isBelowZero = compareMoney(wallet.balance, '0') < 0;
  const hasSaved = compareMoney(wallet.saved, '0') > 0;

  return (
    <li className="relative flex shrink-0">
      <button
        type="button"
        aria-pressed={isPicked}
        aria-label={getLabel(wallet, isPicked)}
        className={cn(
          'flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl bg-card py-2 pr-16 pl-4 text-left transition-[box-shadow,background-color] duration-200 ease-out hover:bg-muted active:bg-muted focus-visible:outline-offset-2 motion-reduce:transition-none',
          isPicked && 'ring-2 ring-foreground ring-inset',
        )}
        onClick={() => onToggle(wallet.id)}
      >
        <span
          aria-hidden="true"
          className={cn('size-2.5 shrink-0 rounded-full', shareClass ?? 'border border-input')}
        />
        <CustomIcon name={wallet.icon} size={32} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span title={wallet.name} className="truncate text-base font-medium">
            {wallet.name}
          </span>
          {hasSaved ? (
            <span className="truncate text-sm text-muted-foreground tabular-nums">
              {formatPeso(wallet.saved)} savings
            </span>
          ) : null}
        </span>
        <span
          className={cn(
            'shrink-0 text-base font-semibold tabular-nums',
            isBelowZero && 'text-warning',
          )}
        >
          {formatPeso(wallet.balance)}
        </span>
      </button>
      <span className="absolute inset-y-0 right-1 flex items-center">
        <CustomWalletButton wallet={wallet} />
      </span>
    </li>
  );
};

export default CustomWalletTile;

'use client';

import type { CSSProperties } from 'react';

import CustomIcon from '@/components/custom/custom-icon';
import { compareMoney, formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

import CustomWalletButton from '../../components/custom-wallet-button';
import type { WalletHolding } from '../../schemas';
import CustomSavingsShare from './custom-savings-share';

const BALANCE_CLASSES = {
  lead: 'text-2xl font-semibold',
  roomy: 'text-base font-semibold',
  slim: 'text-base font-semibold',
  small: 'text-base font-medium',
} as const;

export type TileSize = keyof typeof BALANCE_CLASSES;

type CustomWalletTileProps = {
  wallet: WalletHolding;
  size: TileSize;
  isPicked: boolean;
  style?: CSSProperties;
  onToggle: (walletId: string) => void;
};

const getLabel = (wallet: WalletHolding, isPicked: boolean): string => {
  const saved =
    compareMoney(wallet.saved, '0') > 0 ? `, ${formatPeso(wallet.saved)} savings` : '';
  const action = isPicked ? 'Showing only this wallet in History' : 'Show only this wallet in History';
  return `${wallet.name}, ${formatPeso(wallet.balance)}${saved}. ${action}`;
};

const CustomWalletTile = ({ wallet, size, isPicked, style, onToggle }: CustomWalletTileProps) => {
  const isStacked = size === 'lead' || size === 'roomy';
  const isSmall = size === 'small';
  const isBelowZero = compareMoney(wallet.balance, '0') < 0;
  const hasSaved = compareMoney(wallet.saved, '0') > 0;

  return (
    <li style={style} className="relative flex min-h-14 min-w-0 basis-0">
      <button
        type="button"
        aria-pressed={isPicked}
        aria-label={getLabel(wallet, isPicked)}
        className={cn(
          'relative flex min-w-0 flex-1 cursor-pointer overflow-hidden rounded-xl text-left transition-[box-shadow,background-color] duration-200 ease-out hover:bg-muted active:bg-muted focus-visible:outline-offset-2 motion-reduce:transition-none',
          size === 'small' ? 'border border-input' : 'bg-card',
          isPicked && 'ring-2 ring-foreground ring-inset',
          isStacked
            ? 'flex-col items-start justify-between gap-1 py-3 pr-12 pl-4'
            : cn('items-center gap-3 pr-12 pl-4', isSmall ? 'py-3' : 'py-2'),
        )}
        onClick={() => onToggle(wallet.id)}
      >
        <span
          className={cn(
            'flex min-w-0 items-center gap-3',
            size === 'lead' && 'flex-col items-start gap-2',
            isSmall && 'flex-1',
          )}
        >
          <CustomIcon name={wallet.icon} size={size === 'lead' ? 32 : 24} />
          <span className="flex min-w-0 flex-col">
            <span
              title={isStacked ? undefined : wallet.name}
              className={cn(
                'min-w-0 text-base font-medium',
                isStacked ? 'line-clamp-2 wrap-anywhere' : 'truncate',
              )}
            >
              {wallet.name}
            </span>
            {isSmall ? (
              <span
                className={cn(
                  'text-sm text-muted-foreground tabular-nums',
                  isBelowZero && 'text-warning',
                )}
              >
                {formatPeso(wallet.balance)}
              </span>
            ) : null}
          </span>
        </span>
        <span
          className={cn(
            'flex min-w-0 flex-col',
            !isStacked && 'ml-auto items-end',
            isSmall && 'hidden',
          )}
        >
          <span className={cn('tabular-nums', BALANCE_CLASSES[size], isBelowZero && 'text-warning')}>
            {formatPeso(wallet.balance)}
          </span>
          {isStacked && hasSaved ? (
            <span className="text-sm text-muted-foreground tabular-nums">
              {formatPeso(wallet.saved)} savings
            </span>
          ) : null}
        </span>
        <CustomSavingsShare saved={wallet.saved} balance={wallet.balance} />
      </button>
      <span className={cn('absolute right-1', isStacked ? 'top-1' : 'inset-y-0 flex items-center')}>
        <CustomWalletButton wallet={wallet} />
      </span>
    </li>
  );
};

export default CustomWalletTile;

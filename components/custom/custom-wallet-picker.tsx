'use client';

import type { WalletIconName } from '@/lib/icon-names';
import { compareMoney, formatPeso } from '@/lib/money';
import { cn } from '@/lib/utils';

import CustomIcon from './custom-icon';
import CustomPickedMark from './custom-picked-mark';
import { getErrorId } from './field-ids';
import { PICKED_CLASSES } from './picked-classes';

export type PickerWallet = { id: string; name: string; icon?: WalletIconName; balance?: string };

type CustomWalletPickerProps = {
  id: string;
  legend: string;
  value: string;
  wallets: PickerWallet[];
  error?: string;
  onChange: (walletId: string) => void;
};

// The pick shows as the corner check the other choice cards use, not a radio circle,
// so the name keeps the tile's width and breaks only between words (consistency).
const CustomWalletPicker = ({
  id,
  legend,
  value,
  wallets,
  error,
  onChange,
}: CustomWalletPickerProps) => (
  <fieldset aria-describedby={error ? getErrorId(id) : undefined} className="min-w-0">
    <legend className="mb-2 text-base font-medium">{legend}</legend>
    <div
      className={cn(
        'grid grid-cols-2 gap-2',
        wallets.length === 3 || wallets.length > 4 ? 'sm:grid-cols-3' : 'sm:gap-x-4',
      )}
    >
      {wallets.map((wallet) => (
        <label
          key={wallet.id}
          className={cn(
            'group/pick relative flex min-h-14 min-w-0 cursor-pointer touch-manipulation items-center gap-2 rounded-xl border border-input px-3 py-2 text-base font-medium transition-colors hover:bg-muted active:bg-muted has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
            PICKED_CLASSES,
          )}
        >
          <input
            type="radio"
            name={id}
            value={wallet.id}
            checked={wallet.id === value}
            aria-invalid={Boolean(error)}
            className="sr-only"
            onChange={() => onChange(wallet.id)}
          />
          <CustomIcon name={wallet.icon ?? 'wallet'} size={24} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="line-clamp-2 leading-tight wrap-break-word">{wallet.name}</span>
            {wallet.balance === undefined ? null : (
              <span
                className={cn(
                  'text-sm font-normal tabular-nums',
                  compareMoney(wallet.balance, '0') < 0 ? 'text-warning' : 'text-muted-foreground',
                )}
              >
                {formatPeso(wallet.balance)}
              </span>
            )}
          </span>
          <CustomPickedMark />
        </label>
      ))}
    </div>
    {error ? (
      <p id={getErrorId(id)} role="alert" className="mt-2 text-sm text-destructive">
        {error}
      </p>
    ) : null}
  </fieldset>
);

export default CustomWalletPicker;

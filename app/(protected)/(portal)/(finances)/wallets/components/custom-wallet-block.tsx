import type { WalletBalance } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomIcon from '@/components/custom/custom-icon';
import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

import CustomWalletButton from './custom-wallet-button';

const AMOUNT_CLASSES = {
  biggest: 'text-total font-semibold tracking-tight',
  roomy: 'text-2xl font-semibold',
  slim: 'text-base font-semibold',
  hollow: 'text-base',
} as const;

type CustomWalletBlockProps = {
  wallet: WalletBalance;
  size: keyof typeof AMOUNT_CLASSES;
};

const getAmountText = (balance: string): string => {
  const sign = compareMoney(balance, '0');
  if (sign === 0) return 'Empty';
  return sign < 0 ? `${formatPeso(subtractMoney('0', balance))} below zero` : formatPeso(balance);
};

const CustomWalletBlock = ({ wallet, size }: CustomWalletBlockProps) => {
  const isStacked = size === 'biggest' || size === 'roomy';
  const isShort = compareMoney(wallet.balance, '0') < 0;
  const amount = (
    <p className={`${AMOUNT_CLASSES[size]} min-w-0 tabular-nums wrap-anywhere`}>
      <span className={isShort ? 'text-warning' : ''}>{getAmountText(wallet.balance)}</span>
    </p>
  );

  return (
    <div
      className={cn(
        'flex min-h-15 min-w-0 flex-1 flex-col px-4 py-1.5',
        isStacked ? 'justify-between gap-1 pb-4 md:px-5 md:pt-3' : 'justify-center md:px-5',
        size === 'hollow' && 'rounded-xl border border-input',
        size !== 'hollow' && (wallet.isSavings ? 'bg-brand-bright' : 'bg-card'),
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <CustomIcon name={wallet.icon} size={32} />
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3">
            <p className="min-w-0 text-base font-medium wrap-anywhere">{wallet.name}</p>
            {wallet.isSavings ? (
              <span className="flex items-center gap-1.5 rounded-full bg-foreground px-2.5 py-0.5 text-sm font-medium text-background">
                <CustomIcon name="piggy-bank" size={15} />
                Savings
              </span>
            ) : null}
          </div>
          {isStacked ? null : amount}
        </div>
        <CustomWalletButton wallet={wallet} />
      </div>
      {isStacked ? amount : null}
    </div>
  );
};

export default CustomWalletBlock;

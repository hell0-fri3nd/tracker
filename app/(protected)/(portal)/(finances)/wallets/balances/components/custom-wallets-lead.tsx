import { addMoney, compareMoney, formatPeso } from '@/lib/money';

import type { WalletHolding } from '../../schemas';

type CustomWalletsLeadProps = {
  wallets: WalletHolding[];
};

const CustomWalletsLead = ({ wallets }: CustomWalletsLeadProps) => {
  const total = addMoney(...wallets.map(({ balance }) => balance));
  const saved = addMoney(...wallets.map((wallet) => wallet.saved));
  const isBelowZero = compareMoney(total, '0') < 0;

  return (
    <div className="flex min-w-0 shrink-0 flex-col gap-1">
      <p className="flex min-w-0 flex-wrap items-baseline gap-x-3">
        <span className={isBelowZero ? 'min-w-0 text-warning' : 'min-w-0'}>
          <span className="text-total font-semibold tracking-tight tabular-nums">
            {formatPeso(total)}
          </span>
        </span>{' '}
        <span className="min-w-0 text-lg font-medium">
          {wallets.length === 1 ? 'in your wallet' : `in your ${wallets.length} wallets`}
        </span>
      </p>
      {compareMoney(saved, '0') > 0 ? (
        <p className="text-sm text-muted-foreground">
          <span className="tabular-nums">{formatPeso(saved)}</span> of it is savings
        </p>
      ) : null}
    </div>
  );
};

export default CustomWalletsLead;

import type { WalletBalance } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import { addMoney, compareMoney, formatPeso, percentOf } from '@/lib/money';

type CustomWalletsTotalProps = {
  wallets: WalletBalance[];
};

const getBiggestText = (wallets: WalletBalance[], total: string): string | null => {
  const [biggest, second] = wallets;
  if (!biggest || !second) return null;
  if (compareMoney(biggest.balance, second.balance) === 0) return null;
  return percentOf(biggest.balance, total) > 50
    ? `Most of your money is in ${biggest.name}`
    : `${biggest.name} has the most money`;
};

const CustomWalletsTotal = ({ wallets }: CustomWalletsTotalProps) => {
  const total = addMoney(...wallets.map(({ balance }) => balance));
  const isShort = compareMoney(total, '0') < 0;
  const biggestText = compareMoney(total, '0') > 0 ? getBiggestText(wallets, total) : null;

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <h1 className="flex min-w-0 flex-wrap items-baseline gap-x-3">
        <span className="min-w-0 text-display font-semibold tracking-tight tabular-nums wrap-anywhere">
          <span className={isShort ? 'text-warning' : ''}>{formatPeso(total)}</span>
        </span>{' '}
        <span className="text-lg font-medium md:text-2xl">
          {wallets.length === 1 ? 'in your wallet' : `in your ${wallets.length} wallets`}
        </span>
      </h1>
      {biggestText ? (
        <p className="text-base text-muted-foreground wrap-anywhere">{biggestText}</p>
      ) : null}
    </div>
  );
};

export default CustomWalletsTotal;

import Link from 'next/link';

import { compareMoney } from '@/lib/money';
import { getBudgetRoute } from '@/lib/routes';

import type { LastCutoff, WalletBalance } from '../cutoffs/schemas';
import CustomLeftoverButton from '../logs/components/custom-leftover-button';

type CustomLastCutoffProps = {
  last: LastCutoff;
  wallets: WalletBalance[];
  walletId: string;
  utangBudgets: Map<string, string>;
};

const CustomLastCutoff = ({ last, wallets, walletId, utangBudgets }: CustomLastCutoffProps) => {
  const hasLeft = compareMoney(last.left, '0') > 0;

  return (
    <div className="flex flex-col items-start gap-2 text-base [&>button]:min-h-12">
      {last.overspent.map(({ name }) => {
        const utangBudget = utangBudgets.get(name);

        return utangBudget ? (
          <Link
            key={name}
            href={getBudgetRoute(utangBudget)}
            className="flex min-h-12 items-center rounded-lg underline underline-offset-4"
          >
            Pay back {name} from {utangBudget}
          </Link>
        ) : null;
      })}
      {hasLeft ? (
        <p className="text-muted-foreground">
          Unspent money is not in your current budgets. You can keep it in Savings.
        </p>
      ) : null}
      {hasLeft && wallets.length > 1 ? (
        <CustomLeftoverButton
          incomeId={last.incomeId}
          left={last.left}
          wallets={wallets}
          fromWalletId={walletId}
          toWalletId={wallets.find(({ isSavings }) => isSavings)?.id ?? ''}
        />
      ) : null}
    </div>
  );
};

export default CustomLastCutoff;

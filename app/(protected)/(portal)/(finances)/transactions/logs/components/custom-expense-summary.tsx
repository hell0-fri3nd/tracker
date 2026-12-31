'use client';

import CustomProgressBar from '@/components/custom/custom-progress-bar';
import {
  addMoney,
  compareMoney,
  formatPeso,
  moneySchema,
  percentOf,
  subtractMoney,
} from '@/lib/money';
import { cn } from '@/lib/utils';

import CustomBelowZero from '../../components/custom-below-zero';
import { getBudgetAfter } from '../lib/budget-after';
import type { ExpenseDraft, ExpenseOptions } from '../lib/expense-options';

type CustomExpenseSummaryProps = {
  draft: ExpenseDraft;
  initial: ExpenseDraft;
  options: ExpenseOptions;
};

const readAmount = (value: string): string => {
  const typed = moneySchema.safeParse(value);
  return typed.success ? typed.data : '0.00';
};

const getWalletAfter = (balance: string, draft: ExpenseDraft, initial: ExpenseDraft): string => {
  const isSameWallet = initial.id !== '' && initial.walletId === draft.walletId;
  const before = isSameWallet ? addMoney(balance, readAmount(initial.amount)) : balance;
  return subtractMoney(before, readAmount(draft.amount));
};

const CustomExpenseSummary = ({ draft, initial, options }: CustomExpenseSummaryProps) => {
  const wallet = options.wallets.find(({ id }) => id === draft.walletId);
  const belowZero = (
    <CustomBelowZero
      walletName={wallet?.name}
      after={wallet ? getWalletAfter(wallet.balance, draft, initial) : '0'}
    />
  );
  const after = getBudgetAfter(options, draft, initial);
  const source = wallet ? (
    <p className="text-sm text-muted-foreground">From {wallet.name}</p>
  ) : null;
  if (!after) {
    return (
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {source}
        {belowZero}
      </div>
    );
  }

  const { name, allocated, left, hasAmount } = after;
  const isOver = compareMoney(left, '0') < 0;
  const amount = formatPeso(isOver ? subtractMoney('0', left) : left);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="min-w-0 text-base wrap-anywhere">
          {name}:{' '}
          <span className={cn('font-medium tabular-nums', isOver && 'text-warning')}>
            {amount} {isOver ? 'over budget' : 'left'}
            {hasAmount ? ' after this' : ''}
          </span>
        </p>
        {source}
      </div>
      <CustomProgressBar
        value={isOver ? 100 : percentOf(subtractMoney(allocated, left), allocated)}
        label={`${name} used`}
        tone={isOver ? 'warning' : 'brand'}
      />
      {belowZero}
      <p role="status" className="sr-only">
        {isOver ? `This expense is more than what is left in ${name}` : ''}
      </p>
    </div>
  );
};

export default CustomExpenseSummary;

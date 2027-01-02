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

import { getBudgetAfter } from '../lib/budget-after';
import { type ExpenseDraft, type ExpenseOptions, findItemWallet } from '../lib/expense-options';
import CustomBelowZero from './custom-below-zero';
import CustomExpenseWallet from './custom-expense-wallet';

type CustomExpenseSummaryProps = {
  draft: ExpenseDraft;
  initial: ExpenseDraft;
  options: ExpenseOptions;
};

const readAmount = (value: string): string => {
  const typed = moneySchema.safeParse(value);
  return typed.success ? typed.data : '0.00';
};

const CustomExpenseSummary = ({ draft, initial, options }: CustomExpenseSummaryProps) => {
  const wallet = findItemWallet(options, draft.categoryId);
  const isSameWallet =
    initial.id !== '' && findItemWallet(options, initial.categoryId)?.id === wallet?.id;
  const typedAmount = readAmount(draft.amount);
  // The wallet warning is about this expense, so it shows only while an amount
  // is entered; a wallet that is already negative is not this form's news.
  const walletBalance = wallet?.balance ?? '0';
  const before = isSameWallet
    ? addMoney(walletBalance, readAmount(initial.amount))
    : walletBalance;
  const isAmountTyped = compareMoney(typedAmount, '0') > 0;
  // Stays mounted so its live region announces the warning when it appears.
  const belowZero = (
    <CustomBelowZero
      walletName={wallet?.name}
      before={before}
      after={isAmountTyped ? subtractMoney(before, typedAmount) : '0'}
    />
  );
  const after = getBudgetAfter(options, draft, initial);
  const category = options.categories.find(({ id }) => id === draft.categoryId);
  const source =
    wallet && category ? (
      <CustomExpenseWallet
        categoryId={category.id}
        categoryName={category.name}
        wallet={wallet}
        wallets={options.wallets}
      />
    ) : null;
  if (!after) {
    return (
      <div className="flex min-w-0 flex-1 flex-col gap-2">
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
      <div className="flex items-center justify-between gap-x-4">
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

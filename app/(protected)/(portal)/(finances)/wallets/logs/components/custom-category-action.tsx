import type { CategoryUsage } from '@/app/(protected)/(portal)/(finances)/income/interface';
import CustomAddMoneyDialog from '@/components/custom/custom-add-money-dialog';
import CustomPayDialog from '@/components/custom/custom-pay-dialog';
import { compareMoney, formatPeso } from '@/lib/money';

import type { WalletHolding } from '../../schemas';
import { createExpense, createTransfer } from '../actions';

type CustomCategoryActionProps = {
  category: CategoryUsage;
  intent: 'pay' | 'give' | 'add-money';
  wallets: WalletHolding[];
  walletId: string;
  today: string;
};

const isAboveZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

const pickSavingsWallet = (wallets: WalletHolding[]): string => {
  const [top] = wallets.toSorted((a, b) => compareMoney(b.saved, a.saved));
  return top?.id ?? '';
};

const pickFromWallet = (wallets: WalletHolding[], walletId: string, toWalletId: string): string => {
  if (walletId !== toWalletId) return walletId;
  return wallets.find(({ id }) => id !== toWalletId)?.id ?? walletId;
};

const CustomCategoryAction = ({
  category,
  intent,
  wallets,
  walletId,
  today,
}: CustomCategoryActionProps) => {
  const due = category.missing;
  const chips = isAboveZero(due) ? [{ label: `Use ${formatPeso(due)}`, amount: due }] : [];

  if (intent === 'add-money') {
    const toWalletId = pickSavingsWallet(wallets);
    return (
      <CustomAddMoneyDialog
        itemName={category.name}
        saved={category.progress}
        target={category.totalAmount}
        chips={chips}
        action={createTransfer}
        fields={{
          fromWalletId: pickFromWallet(wallets, walletId, toWalletId),
          toWalletId,
          budgetId: '',
          categoryId: category.id,
          datedOn: today,
        }}
      />
    );
  }

  const max = category.remaining !== null && !isAboveZero(due) ? category.remaining : due;

  return (
    <CustomPayDialog
      kind={intent === 'give' ? 'give' : 'bill'}
      itemName={category.name}
      max={max}
      chips={chips}
      action={createExpense}
      fields={{
        budgetId: category.budgetId,
        categoryId: category.id,
        name: category.name,
        description: '',
        datedOn: today,
        walletId,
      }}
    />
  );
};

export default CustomCategoryAction;

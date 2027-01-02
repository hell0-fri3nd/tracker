import { isMoreThanZero } from '@/lib/item-status';
import { formatPeso, moneySchema, padAmount } from '@/lib/money';

import type { Category, CategoryKind } from '../schemas';

export type CategoryDraft = {
  id: string;
  budgetId: string;
  walletId: string;
  name: string;
  icon: Category['icon'];
  kind: CategoryKind;
  amount: string;
  totalAmount: string;
  isEveryPayday: boolean;
};

export const KIND_ICONS = {
  regular: 'shopping-bag',
  bill: 'receipt',
  debt: 'hand-coins',
  goal: 'target',
} as const satisfies Record<CategoryKind, Category['icon']>;

export const createCategoryDraft = (
  budgetId: string,
  walletId: string,
  kind: CategoryKind = 'regular',
): CategoryDraft => ({
  id: '',
  budgetId,
  walletId,
  name: '',
  icon: KIND_ICONS[kind],
  kind,
  amount: '',
  totalAmount: '',
  isEveryPayday: true,
});

export const toCategoryDraft = (category: Category): CategoryDraft => ({
  id: category.id,
  budgetId: category.budgetId,
  walletId: category.walletId,
  name: category.name,
  icon: category.icon,
  kind: category.kind,
  amount: padAmount(category.amount ?? ''),
  totalAmount: padAmount(category.totalAmount ?? ''),
  isEveryPayday: category.isEveryPayday,
});

export const CATEGORY_KIND_COPY = {
  regular: { label: 'Everyday', amountLabel: 'Amount per payday', total: null },
  bill: { label: 'Bill', amountLabel: 'Amount per payday', total: null },
  debt: { label: 'Debt', amountLabel: 'Payment per payday (optional)', total: 'Total debt' },
  goal: { label: 'Goal', amountLabel: 'Savings per payday (optional)', total: 'Target amount' },
} as const satisfies Record<
  CategoryKind,
  { label: string; amountLabel: string; total: string | null }
>;

export const describeKind = ({
  kind,
  amount,
}: Pick<CategoryDraft, 'kind' | 'amount'>): string => {
  const { label } = CATEGORY_KIND_COPY[kind];
  const set = moneySchema.safeParse(amount);
  return set.success && !hasRepeatChoice(kind)
    ? `${label}, ${formatPeso(set.data)} per payday`
    : label;
};

export const REPEAT_COPY = {
  every: { label: 'Every payday', hint: 'Copied to your next payday' },
  once: { label: 'This payday only', hint: 'Only for this payday' },
} as const;

export const hasRepeatChoice = (kind: CategoryKind): boolean =>
  kind === 'regular' || kind === 'bill';

export type BudgetShare = { name: string; allocated: string };

export const pickItemWallet = (
  categories: Pick<Category, 'budgetId' | 'walletId'>[],
  wallets: { id: string }[],
  budgetId: string,
): string => {
  const ownIds = new Set(wallets.map(({ id }) => id));
  const sibling = categories.find((row) => row.budgetId === budgetId && ownIds.has(row.walletId));
  return sibling?.walletId ?? wallets[0]?.id ?? '';
};

export const SET_AMOUNT_HINT = 'This amount is part of the budget, not extra money.';

export const describeShare = (share?: BudgetShare): string =>
  share && isMoreThanZero(share.allocated)
    ? `${share.name} has ${formatPeso(share.allocated)} this payday. This amount comes out of it.`
    : SET_AMOUNT_HINT;

import { formatPeso, moneySchema, trimAmount } from '@/lib/money';

import type { Category, CategoryKind } from '../schemas';

export type CategoryDraft = {
  id: string;
  budgetId: string;
  name: string;
  icon: Category['icon'];
  kind: CategoryKind;
  amount: string;
  totalAmount: string;
};

export const KIND_ICONS = {
  regular: 'shopping-bag',
  bill: 'receipt',
  debt: 'hand-coins',
  goal: 'target',
} as const satisfies Record<CategoryKind, Category['icon']>;

export const createCategoryDraft = (
  budgetId: string,
  kind: CategoryKind = 'regular',
): CategoryDraft => ({
  id: '',
  budgetId,
  name: '',
  icon: KIND_ICONS[kind],
  kind,
  amount: '',
  totalAmount: '',
});

export const toCategoryDraft = (category: Category): CategoryDraft => ({
  id: category.id,
  budgetId: category.budgetId,
  name: category.name,
  icon: category.icon,
  kind: category.kind,
  amount: trimAmount(category.amount ?? ''),
  totalAmount: trimAmount(category.totalAmount ?? ''),
});

export const CATEGORY_KIND_COPY = {
  regular: { label: 'Everyday', amountLabel: 'Amount per payday (optional)', total: null },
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
  return set.success && kind !== 'bill' ? `${label}, ${formatPeso(set.data)} per payday` : label;
};

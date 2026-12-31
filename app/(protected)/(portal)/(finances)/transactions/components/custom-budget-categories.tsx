import type { ReactNode } from 'react';

import { toCategoryDraft } from '@/app/(protected)/(portal)/(finances)/budgets/categories/lib/category-draft';
import CustomSection from '@/components/custom/custom-section';
import type { IconName } from '@/lib/icon-names';

import type { CategoryUsage, WalletBalance } from '../cutoffs/schemas';
import { isPaid, isToPay } from '../lib/category-status';
import CustomPayButton from '../logs/components/custom-pay-button';
import CustomTransferButton from '../logs/components/custom-transfer-button';
import CustomCategoryEditor from './custom-category-editor';
import CustomCategoryProgress from './custom-category-progress';
import CustomCategoryRow from './custom-category-row';
import CustomFold from './custom-fold';

type CustomBudgetCategoriesProps = {
  categories: CategoryUsage[];
  budgets: { id: string; name: string; icon?: IconName }[];
  wallets: WalletBalance[];
  walletId: string;
  today: string;
};

const CustomBudgetCategories = ({
  categories,
  budgets,
  wallets,
  walletId,
  today,
}: CustomBudgetCategoriesProps) => {
  const spendingWallets = wallets.filter(({ isSavings }) => !isSavings);
  const fromWalletId = spendingWallets.some(({ id }) => id === walletId)
    ? walletId
    : (spendingWallets[0]?.id ?? walletId);
  const savingsWalletId = wallets.find(({ isSavings }) => isSavings)?.id ?? '';
  const paid = categories.filter(isPaid);
  const groups = [
    { title: 'To pay', rows: categories.filter(isToPay) },
    { title: 'Goals', rows: categories.filter(({ kind }) => kind === 'goal') },
    { title: 'Categories', rows: categories.filter(({ kind }) => kind === 'regular') },
  ];

  const renderAction = (category: CategoryUsage): ReactNode => {
    if (isToPay(category)) {
      return (
        <CustomPayButton item={category} wallets={wallets} walletId={walletId} today={today} />
      );
    }
    if (category.kind !== 'goal') return null;
    return (
      <CustomTransferButton
        label="Add"
        title={`Add to ${category.name}`}
        hint="The money goes to your savings wallet."
        wallets={wallets}
        fromWalletId={fromWalletId}
        toWalletId={savingsWalletId}
        categoryId={category.id}
        today={today}
      />
    );
  };

  const renderRow = (category: CategoryUsage): ReactNode => (
    <CustomCategoryRow key={category.id} category={category}>
      {renderAction(category)}
      <CustomCategoryEditor
        initial={toCategoryDraft(category)}
        budgets={budgets}
        hasLogs={category.logCount > 0}
      >
        <CustomCategoryProgress category={category} />
      </CustomCategoryEditor>
    </CustomCategoryRow>
  );

  if (categories.length === 0) {
    return (
      <CustomSection title="Categories">
        <p className="rounded-2xl bg-card px-4 py-3 text-base text-muted-foreground">
          No categories in this budget yet.
        </p>
      </CustomSection>
    );
  }

  return (
    <>
      {groups
        .filter(({ rows }) => rows.length > 0)
        .map(({ title, rows }) => (
          <CustomSection key={title} title={title}>
            <ul className="overflow-hidden rounded-2xl bg-card">{rows.map(renderRow)}</ul>
          </CustomSection>
        ))}
      {paid.length > 0 ? (
        <CustomFold title={`${paid.length} paid`} note={paid.map(({ name }) => name).join(', ')}>
          <ul>{paid.map(renderRow)}</ul>
        </CustomFold>
      ) : null}
    </>
  );
};

export default CustomBudgetCategories;

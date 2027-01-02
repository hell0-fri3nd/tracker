import type { Budget } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';

import type { Category } from '../schemas';
import CustomNewCategoryChip from './custom-new-category-chip';

type CustomNewCategoryProps = {
  budgets: Promise<Budget[]>;
  wallets: Promise<PickerWallet[]>;
  categories: Promise<Category[]>;
};

const CustomNewCategory = async ({ budgets, wallets, categories }: CustomNewCategoryProps) => {
  const [list, walletList, categoryList] = await Promise.all([budgets, wallets, categories]);

  const daily = list.find(({ isDaily }) => isDaily) ?? list[0];

  return (
    <CustomNewCategoryChip
      budgets={list.map(({ id, name, icon }) => ({ id, name, icon }))}
      defaultBudgetId={daily?.id ?? ''}
      wallets={walletList}
      categories={categoryList}
    />
  );
};

export default CustomNewCategory;

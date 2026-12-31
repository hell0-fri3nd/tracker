import type { Budget } from '../../plan/schemas';
import CustomNewCategoryChip from './custom-new-category-chip';

type CustomNewCategoryProps = {
  budgets: Promise<Budget[]>;
};

const CustomNewCategory = async ({ budgets }: CustomNewCategoryProps) => {
  const list = await budgets;

  const daily = list.find(({ isDaily }) => isDaily) ?? list[0];

  return (
    <CustomNewCategoryChip
      budgets={list.map(({ id, name, icon }) => ({ id, name, icon }))}
      defaultBudgetId={daily?.id ?? ''}
    />
  );
};

export default CustomNewCategory;

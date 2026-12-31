import type { ReactNode } from 'react';

import { loadExpenseOptions } from '../lib/load-expense-options';
import CustomNewExpense from './custom-new-expense';

type CustomNewExpenseLoaderProps = {
  newCategory: ReactNode;
};

const CustomNewExpenseLoader = async ({ newCategory }: CustomNewExpenseLoaderProps) => (
  <CustomNewExpense options={await loadExpenseOptions()} newCategory={newCategory} />
);

export default CustomNewExpenseLoader;

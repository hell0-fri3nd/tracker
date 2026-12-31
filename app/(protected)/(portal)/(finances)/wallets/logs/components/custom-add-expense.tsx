import type { ReactNode } from 'react';

import { loadExpenseOptions } from '../lib/load-expense-options';
import CustomExpenseModal from './custom-expense-modal';

type CustomAddExpenseProps = {
  newCategory: ReactNode;
};

const CustomAddExpense = async ({ newCategory }: CustomAddExpenseProps) => (
  <CustomExpenseModal options={await loadExpenseOptions()} newCategory={newCategory} />
);

export default CustomAddExpense;

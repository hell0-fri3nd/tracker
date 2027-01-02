import { loadExpenseOptions } from '../lib/load-expense-options';
import CustomExpenseModal from './custom-expense-modal';

const CustomAddExpense = async () => <CustomExpenseModal options={await loadExpenseOptions()} />;

export default CustomAddExpense;

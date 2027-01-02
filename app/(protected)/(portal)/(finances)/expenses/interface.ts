import 'server-only';

import type { CreateExpenseItem, ExpenseItem, ItemWallet, UpdateExpenseItem } from './schemas';
import { expenseService, type Runner } from './service';

export type { CreateExpenseItem, ExpenseItem, ItemWallet, UpdateExpenseItem } from './schemas';

export const listExpenseItems = async (incomeId: string): Promise<ExpenseItem[]> =>
  expenseService.list(incomeId);

export const findExpenseItem = async (id: string): Promise<ExpenseItem | null> =>
  expenseService.find(id);

export const createExpenseItem = async (
  input: CreateExpenseItem,
  tx?: Runner,
): Promise<ExpenseItem> =>
  expenseService.create(input, tx);

export const updateExpenseItem = async (input: UpdateExpenseItem): Promise<void> =>
  expenseService.update(input);

export const removeExpenseItem = async (id: string): Promise<void> =>
  expenseService.remove(id);

export const deleteExpensesData = async (tx?: Runner): Promise<number> =>
  expenseService.removeAll(tx);

export const copyExpenseItems = async (
  fromIncomeId: string,
  toIncomeId: string,
  tx?: Runner,
): Promise<void> => expenseService.copy(fromIncomeId, toIncomeId, tx);

export const listExpenseWallets = async (): Promise<ItemWallet[]> => expenseService.listWallets();

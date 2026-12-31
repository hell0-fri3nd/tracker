import 'server-only';

import {
  getCurrentCutoff,
  listCategories,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { getToday } from '@/lib/today';

import { walletService } from '../../accounts/service';
import { balanceService } from '../../balances/service';
import type { LogEntry } from '../schemas';
import { logService } from '../service';
import type { ExpenseOptions, PastExpense } from './expense-options';

const NAMES_PER_TARGET = 6;

const listPastExpenses = (logs: LogEntry[]): PastExpense[] => {
  const spent = logs.filter(({ kind }) => kind !== 'transfer');
  const targets = Map.groupBy(spent, ({ budgetId, categoryId }) => `${budgetId} ${categoryId}`);

  return [...targets.values()]
    .flatMap((rows) => {
      const names = Map.groupBy(rows, ({ name }) => name);
      return [...names.values()].slice(0, NAMES_PER_TARGET).map(([latest]) => latest);
    })
    .toSorted((a, b) => b.datedOn.localeCompare(a.datedOn))
    .map(({ budgetId, categoryId, name, walletId }) => ({ budgetId, categoryId, name, walletId }));
};

export const loadExpenseOptions = async (): Promise<ExpenseOptions> => {
  const [{ cutoff, budgets }, categories, wallets, usualItems, logs] = await Promise.all([
    getCurrentCutoff(),
    listCategories(),
    walletService.list().then(balanceService.list),
    logService.listUsual(),
    logService.list(),
  ]);

  return {
    budgets: budgets.map(({ id, name, icon, isDaily, allocated, left }) => ({
      id,
      name,
      icon,
      isDaily,
      allocated,
      left,
    })),
    categories: categories.map(({ id, budgetId, name, icon }) => ({ id, budgetId, name, icon })),
    wallets: wallets.map(({ id, name, balance }) => ({ id, name, balance })),
    usualItems,
    pastExpenses: listPastExpenses(logs),
    cutoff: cutoff.incomeId === '' ? null : { start: cutoff.start, end: cutoff.end },
    walletId: logs.find(({ kind }) => kind === 'expense')?.walletId ?? wallets[0]?.id ?? '',
    today: getToday(),
  };
};

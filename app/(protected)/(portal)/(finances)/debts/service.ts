import 'server-only';

import {
  getCurrentCutoff,
  listCategories,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { payDebt } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { AppError } from '@/lib/errors';
import { compareMoney, formatPeso } from '@/lib/money';

import type { PayDebt } from './schemas';

export const debtService = {
  pay: async ({ categoryId, budgetId, amount }: PayDebt): Promise<void> => {
    const [categories, budgets, { budgets: usages }] = await Promise.all([
      listCategories(),
      listBudgets(),
      getCurrentCutoff(),
    ]);
    const debt = categories.find((row) => row.id === categoryId && row.kind === 'debt');
    if (!debt) throw new AppError('This debt no longer exists. Refresh the page.');

    if (!budgets.some((row) => row.id === budgetId)) {
      const message = 'Choose the budget the money comes from.';
      throw new AppError(message, { budgetId: message });
    }

    const usage = usages.flatMap((row) => row.categories).find((row) => row.id === categoryId);
    const left = usage?.remaining ?? null;
    if (left !== null && compareMoney(amount, left) > 0) {
      const message = `Enter ${formatPeso(left)} or less`;
      throw new AppError(message, { amount: message });
    }

    await payDebt({ categoryId: debt.id, budgetId, amount, walletId: null });
  },
};

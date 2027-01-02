import 'server-only';

import {
  replaceCategories,
  replaceIncomes,
  toStarterCategory,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { replaceWallets } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import {
  createPreference,
  hasPreference,
  previewBudgets,
} from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { AppError } from '@/lib/errors';
import { db } from '@/prisma/db';

import type { Setup } from './schemas';

export const saveSetup = async (setup: Setup): Promise<void> => {
  if (await hasPreference()) {
    throw new AppError('Your setup is already saved. Change it in Payday or Preferences.');
  }
  const walletKeys = new Set(setup.wallets.map(({ key }) => key));
  const budgets = previewBudgets(setup.plan);
  const budgetKeys = new Set<string>(budgets.keys());
  if (setup.incomes.some(({ walletId }) => !walletKeys.has(walletId))) {
    throw new AppError('Choose a wallet for each salary.');
  }
  if (setup.budgetWallets.some(({ budgetId }) => !budgetKeys.has(budgetId))) {
    throw new AppError('Keep the five budgets. Refresh the page.');
  }
  if (setup.budgetWallets.some(({ budgetId }) => budgetId === 'debts')) {
    throw new AppError('Add your debts after setup, with the whole amount owed.');
  }
  if (setup.budgetWallets.some(({ walletId }) => !walletKeys.has(walletId))) {
    throw new AppError('Choose a wallet for each budget.');
  }

  await db.transaction(async (tx) => {
    const wallets = await replaceWallets(
      setup.wallets.map(({ name, icon, isSavings }) => ({ name, icon, isSavings })),
      tx,
    );
    const walletIds = new Map(
      setup.wallets.map(({ key }, index) => [key, wallets[index]?.id ?? '']),
    );
    await replaceIncomes(
      setup.incomes.map((income) => ({ ...income, walletId: walletIds.get(income.walletId) ?? '' })),
      [...budgets.values()],
      tx,
    );
    // Each budget starts with one category named after it, holding its whole amount in the
    // wallet chosen for it. Money no category holds yet stays in the salary's wallet.
    await replaceCategories(
      setup.budgetWallets.map(({ budgetId, walletId, amount }) =>
        toStarterCategory({
          budgetId,
          walletId: walletIds.get(walletId) ?? '',
          name: budgets.get(budgetId)?.name ?? budgetId,
          amount,
        }),
      ),
      tx,
    );
    await createPreference(setup.plan, tx);
  });
};

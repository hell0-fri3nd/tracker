import 'server-only';

import {
  replaceCategories,
  replaceIncomes,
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
  if (setup.categories.some(({ budgetId }) => !budgetKeys.has(budgetId))) {
    throw new AppError('Choose a budget for each category.');
  }

  await db.transaction(async (tx) => {
    const wallets = await replaceWallets(
      setup.wallets.map(({ name, icon, openingBalance, isSavings }) => ({
        name,
        icon,
        openingBalance,
        isSavings,
      })),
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
    await replaceCategories(setup.categories, tx);
    await createPreference(setup.plan, tx);
  });
};

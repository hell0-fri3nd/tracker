import 'server-only';

import {
  replaceBudgets,
  replaceCategories,
} from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import { resetPreference } from '@/app/(protected)/(portal)/(finances)/settings/interface';
import {
  getCurrentCutoff,
  hasOwnIncomes,
  replaceIncomes,
} from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import {
  hasOwnWallets,
  openWalletsOn,
  replaceWallets,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { AppError } from '@/lib/errors';
import { compareMoney } from '@/lib/money';

import type { Setup } from './schemas';

export const saveSetup = async (setup: Setup): Promise<void> => {
  const [hasWallets, hasIncomes] = await Promise.all([hasOwnWallets(), hasOwnIncomes()]);
  if (hasWallets || hasIncomes) {
    throw new AppError('Your setup is already saved. Change it in Settings.');
  }
  const walletKeys = new Set(setup.wallets.map(({ key }) => key));
  const budgetKeys = new Set(setup.plan.budgets.map(({ id }) => id));
  if (setup.incomes.some(({ walletId }) => !walletKeys.has(walletId))) {
    throw new AppError('Choose a wallet for each salary.');
  }
  if (setup.categories.some(({ budgetId }) => !budgetKeys.has(budgetId))) {
    throw new AppError('Choose a budget for each category.');
  }

  const wallets = await replaceWallets(setup.wallets.map(({ name, icon, openingBalance, isSavings }) => ({
      name,
      icon,
      openingBalance,
      isSavings,
    })));
  const walletIds = new Map(setup.wallets.map(({ key }, index) => [key, wallets[index]?.id ?? '']));
  const budgets = await replaceBudgets(setup.plan);

  await replaceCategories(
    setup.categories.map((category) => ({
      ...category,
      budgetId: budgets.get(category.budgetId)?.id ?? '',
    })),
  );
  await replaceIncomes(
    setup.incomes.map((income) => ({ ...income, walletId: walletIds.get(income.walletId) ?? '' })),
    [...budgets.values()],
  );
  const { cutoff } = await getCurrentCutoff();
  const emptyIds = wallets
    .filter(({ openingBalance }) => compareMoney(openingBalance, '0') === 0)
    .map(({ id }) => id);
  await openWalletsOn(emptyIds, cutoff.start);
  resetPreference();
};

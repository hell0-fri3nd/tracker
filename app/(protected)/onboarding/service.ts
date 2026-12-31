import 'server-only';

import {
  findReceivedShares,
  type IncomeWriter,
  replaceCategories,
  replaceIncomes,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import {
  moveSetupShares,
  replaceWallets,
  type SetupMove,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import {
  createPreference,
  hasPreference,
  previewBudgets,
} from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { AppError } from '@/lib/errors';
import { compareMoney } from '@/lib/money';
import { db } from '@/prisma/db';

import type { Setup } from './schemas';

const toSetupMoves = async (
  setup: Setup,
  walletIds: Map<string, string>,
  tx: IncomeWriter,
): Promise<SetupMove[]> => {
  const received = await findReceivedShares(tx);
  if (!received) return [];
  const names = new Map(setup.plan.budgets.map(({ id, name }) => [id, name]));
  const walletNames = new Map(
    setup.wallets.map(({ key, name }) => [walletIds.get(key) ?? '', name]),
  );
  return received.shares.flatMap(({ budgetId, amount }) => {
    const key = setup.budgetWallets.find((row) => row.budgetId === budgetId)?.walletId;
    const toWalletId = key ? walletIds.get(key) : undefined;
    if (!toWalletId || toWalletId === received.walletId || compareMoney(amount, '0') <= 0) {
      return [];
    }
    const name = `${names.get(budgetId) ?? 'Budget'} to ${walletNames.get(toWalletId) ?? 'wallet'}`;
    return [{ fromWalletId: received.walletId, toWalletId, amount, name: name.slice(0, 60) }];
  });
};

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
  if (setup.budgetWallets.some(({ walletId }) => !walletKeys.has(walletId))) {
    throw new AppError('Choose a wallet for each budget.');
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
    await moveSetupShares(await toSetupMoves(setup, walletIds, tx), tx);
    await replaceCategories(setup.categories, tx);
    await createPreference(setup.plan, tx);
  });
};

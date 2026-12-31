import 'server-only';

import {
  listCategories,
  listPaydaySetups,
  resetCategories,
  resetPaydaySwitches,
  resetTransactions,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import {
  listLogs,
  listWallets,
  resetWallets,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import {
  resetBudgets,
  resetPreference,
} from '@/app/(protected)/(portal)/(settings)/preferences/interface';

import { SAMPLE_PROFILE } from './sample';
import type { DataCounts, DeleteAccount, Profile } from './schemas';

export const accountService = {
  getProfile: async (): Promise<Profile> => SAMPLE_PROFILE,

  countData: async (): Promise<DataCounts | null> => {
    try {
      const [wallets, paydays, categories, logs] = await Promise.all([
        listWallets(),
        listPaydaySetups(),
        listCategories(),
        listLogs(),
      ]);
      return {
        wallets: wallets.length,
        paydays: paydays.length,
        categories: categories.length,
        transactions: logs.length,
      };
    } catch {
      return null;
    }
  },

  remove: async (input: DeleteAccount): Promise<void> => {
    if (!input.isConfirmed) return;
    resetTransactions();
    resetPaydaySwitches();
    resetCategories();
    resetWallets();
    resetBudgets();
    resetPreference();
  },
};

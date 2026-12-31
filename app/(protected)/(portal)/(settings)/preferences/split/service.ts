import 'server-only';

import { AppError } from '@/lib/errors';
import { createId } from '@/lib/id';

import { budgetStore, splitModeStore } from './sample';
import type { Budget, SetupPlan, SplitMode, UpdateSplit } from './schemas';

type FixedBudget = Pick<Budget, 'name' | 'icon' | 'list' | 'isDaily'> & { percent: number };

const FIXED_BUDGETS = new Map<string, FixedBudget>([
  ['offering', { name: 'Offering', icon: 'hand-heart', list: 'deductions', isDaily: false, percent: 10 }],
  ['savings', { name: 'Savings', icon: 'piggy-bank', list: 'additions', isDaily: false, percent: 20 }],
  ['expenses', { name: 'Expenses', icon: 'receipt', list: 'deductions', isDaily: true, percent: 50 }],
  ['wants', { name: 'Wants', icon: 'smile', list: 'deductions', isDaily: false, percent: 20 }],
  ['debts', { name: 'Debts', icon: 'hand-coins', list: 'deductions', isDaily: false, percent: 0 }],
]);

const getMissingShare = (
  mode: SplitMode,
  percent: number,
): Pick<Budget, 'percent' | 'amount'> =>
  mode === 'manual' ? { percent: null, amount: '0.00' } : { percent, amount: null };

const CHANGED_MESSAGE = 'Your budgets have changed since you opened this page. Refresh the page.';

export const planService = {
  list: async (): Promise<Budget[]> => budgetStore.read(),

  getMode: async (): Promise<SplitMode> => splitModeStore.read(),

  update: async ({ mode, budgets }: UpdateSplit): Promise<void> => {
    const changes = new Map(budgets.map((budget) => [budget.id, budget]));
    const saved = await budgetStore.read();
    if (saved.length !== changes.size || saved.some(({ id }) => !changes.has(id))) {
      throw new AppError(CHANGED_MESSAGE);
    }
    await budgetStore.write((rows) =>
      rows.map((row) => {
        const change = changes.get(row.id);
        if (!change) return row;
        return { ...row, percent: change.percent, amount: change.amount };
      }),
    );
    await splitModeStore.write(() => mode);
  },

  replaceAll: async ({ splitMode, budgets }: SetupPlan): Promise<Map<string, Budget>> => {
    const shares = new Map(budgets.map((share) => [share.id, share]));
    const created = new Map(
      [...FIXED_BUDGETS].map(([key, { percent, ...fixed }]): [string, Budget] => {
        const share = shares.get(key) ?? getMissingShare(splitMode, percent);
        return [key, { ...fixed, id: createId(), percent: share.percent, amount: share.amount }];
      }),
    );
    await budgetStore.write(() => [...created.values()]);
    await splitModeStore.write(() => splitMode);
    return created;
  },

  reset: (): void => {
    budgetStore.reset();
    splitModeStore.reset();
  },
};

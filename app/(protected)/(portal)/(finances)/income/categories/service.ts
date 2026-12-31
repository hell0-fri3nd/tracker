import 'server-only';

import { openAudit, recordDenied } from '@/app/(protected)/(portal)/(finances)/audit/interface';
import {
  createDebtItem,
  findDebtItem,
  listDebtItems,
  deleteDebtsData,
  removeDebtItem,
  updateDebtItem,
} from '@/app/(protected)/(portal)/(finances)/debts/interface';
import {
  createExpenseItem,
  findExpenseItem,
  listExpenseItems,
  deleteExpensesData,
  removeExpenseItem,
  updateExpenseItem,
} from '@/app/(protected)/(portal)/(finances)/expenses/interface';
import {
  createOfferingItem,
  findOfferingItem,
  listOfferingItems,
  deleteOfferingData,
  removeOfferingItem,
  updateOfferingItem,
} from '@/app/(protected)/(portal)/(finances)/offering/interface';
import {
  createSavingItem,
  findSavingItem,
  listSavingItems,
  deleteSavingsData,
  removeSavingItem,
  updateSavingItem,
} from '@/app/(protected)/(portal)/(finances)/savings/interface';
import {
  createWantItem,
  findWantItem,
  listWantItems,
  deleteWantsData,
  removeWantItem,
  updateWantItem,
} from '@/app/(protected)/(portal)/(finances)/wants/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { AppError } from '@/lib/errors';
import { db } from '@/prisma/db';

import { incomeService, type Writer } from '../incomes/service';
import { type BudgetKey, type BudgetKeys, readBudgetKeys } from '../lib/budget-key';
import { isUniqueViolation } from '../lib/is-unique-violation';
import { KIND_ICONS } from './lib/category-draft';
import type { Category, CategoryKind, CreateCategory, UpdateCategory } from './schemas';

type Fields = Pick<Category, 'name' | 'amount' | 'totalAmount' | 'isEveryPayday'>;

const KINDS: Record<BudgetKey, CategoryKind[]> = {
  offering: ['regular'],
  savings: ['regular', 'goal'],
  expenses: ['regular', 'bill'],
  wants: ['regular', 'goal'],
  debts: ['debt'],
};

const KIND_MESSAGES: Record<BudgetKey, string> = {
  offering: 'Offering has categories only. Leave out the target.',
  savings: 'Savings has categories and goals only.',
  expenses: 'Expenses has categories and bills only.',
  wants: 'Wants has categories and goals only.',
  debts: 'Add a debt here, with the whole amount owed.',
};

const toCategory = (
  budgetId: BudgetKey,
  { id, name, amount, totalAmount, isEveryPayday }: Fields & { id: string },
  kind: CategoryKind,
): Category => ({
  id,
  budgetId,
  name,
  amount,
  totalAmount,
  isEveryPayday,
  kind,
  icon: KIND_ICONS[kind],
});

const findCurrentIncomeId = async (): Promise<string | null> => {
  const paydays = await incomeService.listPaydays();
  const started = paydays
    .filter(({ day, isUpcoming }) => day !== null && !isUpcoming)
    .toSorted((a, b) => a.receivedOn.localeCompare(b.receivedOn));
  return started.at(-1)?.id ?? null;
};

const requireIncomeId = async (): Promise<string> => {
  const incomeId = await findCurrentIncomeId();
  if (incomeId) return incomeId;
  throw new AppError('Add your sahod first. Each category is set from a payday.');
};

const requireIncomeIdWith = async (writer: Writer): Promise<string> => {
  const incomeId = await incomeService.findCurrentIdWith(writer);
  if (incomeId) return incomeId;
  throw new AppError('Add your sahod first. Each category is set from a payday.');
};

const listBudgetKeys = async (): Promise<BudgetKeys> => readBudgetKeys(await listBudgets());

const resolveKey = async (budgetId: string, kind: CategoryKind): Promise<BudgetKey> => {
  const key = (await listBudgetKeys()).keyOf(budgetId);
  if (!key) throw new AppError('Choose a budget', { budgetId: 'Choose a budget' });
  if (!KINDS[key].includes(kind)) {
    throw new AppError(KIND_MESSAGES[key], { kind: KIND_MESSAGES[key] });
  }
  return key;
};

const listAll = async (): Promise<Category[]> => {
  const [keys, incomeId, debts] = await Promise.all([
    listBudgetKeys(),
    findCurrentIncomeId(),
    listDebtItems(),
  ]);
  const [offering, savings, expenses, wants] = incomeId
    ? await Promise.all([
        listOfferingItems(incomeId),
        listSavingItems(incomeId),
        listExpenseItems(incomeId),
        listWantItems(incomeId),
      ])
    : [[], [], [], []];

  const build = <T extends Fields & { id: string }>(
    key: BudgetKey,
    rows: T[],
    kindOf: (row: T) => CategoryKind,
  ): Category[] => {
    return keys.idOf(key) ? rows.map((row) => toCategory(key, row, kindOf(row))) : [];
  };

  return [
    ...build(
      'offering',
      offering.map((row) => ({ ...row, totalAmount: null })),
      () => 'regular',
    ),
    ...build('savings', savings, (row) => (row.totalAmount === null ? 'regular' : 'goal')),
    ...build(
      'expenses',
      expenses.map((row) => ({ ...row, totalAmount: null })),
      (row) => (row.isBill ? 'bill' : 'regular'),
    ),
    ...build('wants', wants, (row) => (row.totalAmount === null ? 'regular' : 'goal')),
    ...build(
      'debts',
      debts.map((row) => ({ ...row, isEveryPayday: true })),
      () => 'debt',
    ),
  ];
};

const assertNameFree = async (input: CreateCategory, id?: string): Promise<void> => {
  const categories = await listAll();
  const isTaken = categories.some(
    (row) =>
      row.id !== id &&
      row.budgetId === input.budgetId &&
      row.name.toLowerCase() === input.name.toLowerCase(),
  );
  if (!isTaken) return;

  const budget = (await listBudgets()).find((row) => row.id === input.budgetId);
  const message = `${budget?.name ?? 'This budget'} already has a category named ${input.name}`;
  throw new AppError(message, { name: message });
};

const explainTaken = async (name: string, save: () => Promise<unknown>): Promise<void> => {
  try {
    await save();
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    const message = `This budget already has a category named ${name}`;
    throw new AppError(message, { name: message });
  }
};

const createIn = async (
  key: BudgetKey,
  incomeId: string,
  input: CreateCategory,
  writer?: Writer,
) => {
  const base = { incomeId, name: input.name, description: null, amount: input.amount };
  const repeat = { isEveryPayday: input.isEveryPayday };
  if (key === 'offering') return createOfferingItem({ ...base, ...repeat }, writer);
  if (key === 'savings') {
    return createSavingItem({ ...base, ...repeat, totalAmount: input.totalAmount }, writer);
  }
  if (key === 'expenses') {
    return createExpenseItem({ ...base, ...repeat, isBill: input.kind === 'bill' }, writer);
  }
  if (key === 'wants') {
    return createWantItem({ ...base, ...repeat, totalAmount: input.totalAmount }, writer);
  }
  return createDebtItem({ ...base, totalAmount: input.totalAmount ?? '' }, writer);
};

const findKeyOf = async (id: string): Promise<BudgetKey | null> => {
  const [offering, saving, expense, want, debt] = await Promise.all([
    findOfferingItem(id),
    findSavingItem(id),
    findExpenseItem(id),
    findWantItem(id),
    findDebtItem(id),
  ]);
  if (offering) return 'offering';
  if (saving) return 'savings';
  if (expense) return 'expenses';
  if (want) return 'wants';
  if (debt) return 'debts';
  return null;
};

const removeIn = async (key: BudgetKey, id: string): Promise<void> => {
  if (key === 'offering') return removeOfferingItem(id);
  if (key === 'savings') return removeSavingItem(id);
  if (key === 'expenses') return removeExpenseItem(id);
  if (key === 'wants') return removeWantItem(id);
  return removeDebtItem(id);
};

export const categoryService = {
  list: listAll,

  create: async (input: CreateCategory): Promise<void> => {
    const key = await resolveKey(input.budgetId, input.kind);
    if (key === 'debts' && input.totalAmount === null) {
      const message = 'Enter the whole amount owed';
      throw new AppError(message, { totalAmount: message });
    }
    await assertNameFree(input);
    const incomeId = await requireIncomeId();
    await explainTaken(input.name, () => createIn(key, incomeId, input));
  },

  update: async (input: UpdateCategory): Promise<void> => {
    const [key, current] = await Promise.all([
      resolveKey(input.budgetId, input.kind),
      findKeyOf(input.id),
    ]);
    if (!current) {
      await recordDenied({ targetType: null, targetId: input.id });
      throw new AppError('This category no longer exists. Refresh the page.');
    }
    if (current !== key) {
      const message = 'A category stays in its budget. Add a new one in the other budget.';
      throw new AppError(message, { budgetId: message });
    }
    await assertNameFree(input, input.id);

    const base = { id: input.id, name: input.name, description: null, amount: input.amount };
    const repeat = { ...base, isEveryPayday: input.isEveryPayday };
    await explainTaken(input.name, () => {
      if (key === 'offering') return updateOfferingItem(repeat);
      if (key === 'savings') return updateSavingItem({ ...repeat, totalAmount: input.totalAmount });
      if (key === 'expenses') {
        return updateExpenseItem({ ...repeat, isBill: input.kind === 'bill' });
      }
      if (key === 'wants') return updateWantItem({ ...repeat, totalAmount: input.totalAmount });
      return updateDebtItem({ ...base, totalAmount: input.totalAmount ?? '' });
    });
  },

  remove: async (id: string): Promise<void> => {
    const key = await findKeyOf(id);
    if (!key) {
      await recordDenied({ targetType: null, targetId: id });
      throw new AppError('This category no longer exists. Refresh the page.');
    }
    await removeIn(key, id);
  },

  replaceAll: async (inputs: CreateCategory[], client?: Writer): Promise<void> => {
    const keys = await Promise.all(
      inputs.map((input) => resolveKey(input.budgetId, input.kind)),
    );
    const audit = await openAudit();
    const save = async (writer: Writer): Promise<void> => {
      const incomeId = inputs.length > 0 ? await requireIncomeIdWith(writer) : '';
      const removed = [
        await deleteOfferingData(writer),
        await deleteSavingsData(writer),
        await deleteExpensesData(writer),
        await deleteWantsData(writer),
        await deleteDebtsData(writer),
      ].reduce((total, count) => total + count, 0);
      if (removed > 0) {
        await audit(
          {
            action: 'category.replace',
            category: 'deleted',
            description: `Removed ${removed} categories to save new ones`,
            targetType: null,
          },
          writer,
        );
      }
      for (const [index, input] of inputs.entries()) {
        await createIn(keys[index], incomeId, input, writer);
      }
    };
    if (client) {
      await save(client);
      return;
    }
    await db.transaction(save);
  },
};

import 'server-only';

import {
  type Budget,
  listBudgets,
} from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import { listWallets } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { divideTakeHome } from '@/lib/divide-take-home';
import { AppError } from '@/lib/errors';
import { createId } from '@/lib/id';
import { addMoney, subtractMoney } from '@/lib/money';
import { canShareDate, getPaydayAfter, getPaydayOnOrBefore } from '@/lib/paydays';
import { getToday } from '@/lib/today';

import { ledgerStore } from '../sample';
import type { AllocationRow, DeductionRow, IncomeRow, Ledger } from '../schemas';
import {
  type AllocateIncome,
  type CreateIncome,
  type Payday,
  type PaydayShare,
  SAME_DATE_MESSAGE,
  type SetupIncome,
  type UpdateIncome,
} from './schemas';

type Mandatory = { name: string; amount: string };

const buildMandatory = (income: IncomeRow, deductions: Mandatory[]): DeductionRow[] =>
  deductions.map(({ name, amount }) => ({
    id: createId(),
    walletId: income.walletId,
    incomeId: income.id,
    budgetId: null,
    categoryId: null,
    name,
    description: null,
    targetAmount: '0.00',
    amount,
    datedOn: income.receivedOn,
    schedule: income.schedule,
  }));

const getTakeHome = (income: IncomeRow, deductions: Mandatory[]): string =>
  subtractMoney(income.amount, addMoney(...deductions.map(({ amount }) => amount)));

const buildAllocations = (
  incomeId: string,
  takeHome: string,
  shares: Pick<Budget, 'id' | 'percent' | 'amount'>[],
): AllocationRow[] => {
  const amounts = divideTakeHome(takeHome, shares);
  return shares.map(({ id, percent }) => ({
    id: createId(),
    incomeId,
    budgetId: id,
    percent,
    amount: amounts.get(id) ?? '0.00',
  }));
};

const assertWallet = async (walletId: string): Promise<void> => {
  const wallets = await listWallets();
  if (wallets.some(({ id }) => id === walletId)) return;
  throw new AppError('Choose a wallet', { walletId: 'Choose a wallet' });
};

const redivide = (rows: AllocationRow[], incomeId: string, takeHome: string): AllocationRow[] => {
  const own = rows.filter((row) => row.incomeId === incomeId);
  const amounts = divideTakeHome(
    takeHome,
    own.map(({ id, percent, amount }) => ({ id, percent, amount })),
  );
  return rows.map((row) =>
    row.incomeId === incomeId ? { ...row, amount: amounts.get(row.id) ?? row.amount } : row,
  );
};

const getShares = (
  { allocations }: Ledger,
  income: IncomeRow,
  takeHome: string,
  budgets: Budget[],
): PaydayShare[] => {
  const isFromPlan = income.receivedOn > getToday() && income.dayOfMonth !== null;
  const rows = isFromPlan
    ? buildAllocations(income.id, takeHome, budgets)
    : allocations.filter((row) => row.incomeId === income.id);

  return budgets.flatMap((budget) => {
    const row = rows.find(({ budgetId }) => budgetId === budget.id);
    return row
      ? [{ budgetId: budget.id, name: budget.name, percent: row.percent, amount: row.amount }]
      : [];
  });
};

export const incomeService = {
  listPaydays: async (): Promise<Payday[]> => {
    const [ledger, budgets, wallets] = await Promise.all([
      ledgerStore.read(),
      listBudgets(),
      listWallets(),
    ]);
    const walletNames = new Map(wallets.map(({ id, name }) => [id, name]));

    return ledger.incomes
      .map((income): Payday => {
        const deductions = ledger.deductions
          .filter(({ incomeId }) => incomeId === income.id)
          .map(({ id, name, amount }) => ({ id, name, amount }));
        const takeHome = getTakeHome(income, deductions);
        const shares = getShares(ledger, income, takeHome, budgets);

        return {
          id: income.id,
          name: income.name,
          amount: income.amount,
          receivedOn: income.receivedOn,
          day: income.dayOfMonth,
          walletId: income.walletId,
          walletName: walletNames.get(income.walletId) ?? 'Wallet',
          deductions,
          takeHome,
          shares,
          unassigned: subtractMoney(takeHome, addMoney(...shares.map(({ amount }) => amount))),
          isDefault: income.schedule === 'monthly',
          isUpcoming: income.receivedOn > getToday(),
        };
      })
      .toSorted((a, b) => b.receivedOn.localeCompare(a.receivedOn));
  },

  create: async (input: CreateIncome): Promise<void> => {
    await assertWallet(input.walletId);
    await ledgerStore.write((ledger) => ({
      ...ledger,
      incomes: [...ledger.incomes, { ...input, id: createId(), schedule: 'once', dayOfMonth: null }],
    }));
  },

  update: async ({ id, day, amount, walletId, deductions }: UpdateIncome): Promise<void> => {
    const { incomes } = await ledgerStore.read();
    const current = incomes.find((income) => income.id === id);
    if (!current) throw new AppError('This payday no longer exists. Refresh the page.');
    await assertWallet(walletId);

    const isUpcoming = current.receivedOn > getToday();
    const next = day === null ? null : getPaydayAfter(getToday(), [day]);
    const income: IncomeRow = {
      ...current,
      amount,
      walletId,
      dayOfMonth: current.dayOfMonth === null ? null : (day ?? current.dayOfMonth),
      receivedOn: isUpcoming && next ? next.date : current.receivedOn,
    };
    const isTaken = incomes.some(
      (row) =>
        row.id !== id &&
        row.dayOfMonth !== null &&
        income.dayOfMonth !== null &&
        (row.receivedOn === income.receivedOn ||
          (row.schedule === 'monthly' &&
            income.schedule === 'monthly' &&
            row.dayOfMonth === income.dayOfMonth)),
    );
    if (isTaken) {
      throw new AppError('You already have a payday on that day. Choose another day', {
        day: 'You already have a payday on that day. Choose another day',
      });
    }
    const isSharingDate = incomes.some(
      (row) =>
        row.id !== id &&
        row.schedule === 'monthly' &&
        income.schedule === 'monthly' &&
        row.dayOfMonth !== null &&
        income.dayOfMonth !== null &&
        canShareDate(row.dayOfMonth, income.dayOfMonth),
    );
    if (isSharingDate) throw new AppError(SAME_DATE_MESSAGE, { day: SAME_DATE_MESSAGE });

    await ledgerStore.write((ledger) => ({
      ...ledger,
      incomes: ledger.incomes.map((row) => (row.id === id ? income : row)),
      deductions: [
        ...ledger.deductions.filter((row) => row.incomeId !== id),
        ...buildMandatory(income, deductions),
      ],
      allocations: redivide(ledger.allocations, id, getTakeHome(income, deductions)),
    }));
  },

  allocate: async ({ incomeId, allocations }: AllocateIncome): Promise<void> => {
    const [{ incomes }, budgets] = await Promise.all([ledgerStore.read(), listBudgets()]);
    if (!incomes.some(({ id }) => id === incomeId)) {
      throw new AppError('This payday no longer exists. Refresh the page.');
    }
    if (allocations.some(({ budgetId }) => !budgets.some(({ id }) => id === budgetId))) {
      throw new AppError('One of these budgets no longer exists. Refresh the page.');
    }
    await ledgerStore.write((ledger) => ({
      ...ledger,
      allocations: [
        ...ledger.allocations.filter((row) => row.incomeId !== incomeId),
        ...allocations.map((row) => {
          const previous = ledger.allocations.find(
            (old) => old.incomeId === incomeId && old.budgetId === row.budgetId,
          );
          const isSame = previous?.amount === row.amount;
          return {
            ...row,
            id: previous?.id ?? createId(),
            incomeId,
            percent: isSame ? previous.percent : null,
          };
        }),
      ],
    }));
  },

  hasOwn: async (): Promise<boolean> =>
    ledgerStore.isSaved() && (await ledgerStore.read()).incomes.length > 0,

  replaceAll: async (inputs: SetupIncome[], budgets: Budget[]): Promise<void> => {
    const today = getToday();
    const days = inputs.map(({ day }) => day);
    const payDates = [getPaydayOnOrBefore(today, days), getPaydayAfter(today, days)];

    const paydays = payDates.flatMap((payday) => {
      const input = inputs.find(({ day }) => day === payday?.day);
      if (!payday || !input) return [];
      const income: IncomeRow = {
        id: createId(),
        walletId: input.walletId,
        name: 'Salary',
        amount: input.amount,
        receivedOn: payday.date,
        schedule: payday.date > today || inputs.length > 1 ? 'monthly' : 'once',
        dayOfMonth: payday.day,
      };
      return [{ income, deductions: input.deductions }];
    });

    await ledgerStore.write(() => ({
      incomes: paydays.map(({ income }) => income),
      deductions: paydays.flatMap(({ income, deductions }) => buildMandatory(income, deductions)),
      additions: [],
      allocations: paydays
        .filter(({ income }) => income.receivedOn <= today)
        .flatMap(({ income, deductions }) =>
          buildAllocations(income.id, getTakeHome(income, deductions), budgets),
        ),
    }));
  },
};

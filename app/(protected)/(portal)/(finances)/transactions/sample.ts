import 'server-only';

import { isoWeekdayOf, listDates } from '@/lib/dates';
import { addMoney, multiplyPercent } from '@/lib/money';
import { createSampleStore } from '@/lib/sample-store';

import {
  type AdditionRow,
  type AllocationRow,
  type DeductionRow,
  type IncomeRow,
  type Ledger,
  ledgerSchema,
} from './schemas';

const buildId = (prefix: string, number: number): string =>
  `${prefix}-0000-4000-8000-${String(number).padStart(12, '0')}`;

const WALLETS = {
  bdo: buildId('10000000', 1),
  gotyme: buildId('10000000', 2),
  cash: buildId('10000000', 3),
  maya: buildId('10000000', 4),
} as const;

const BUDGETS = { offering: 1, savings: 2, expenses: 3, wants: 4 } as const;

const CATEGORIES = {
  food: [1, '2500.00'],
  transport: [2, '1300.00'],
  groceries: [3, '0.00'],
  rent: [4, '2750.00'],
  internet: [5, '850.00'],
  phone: [6, '300.00'],
  fun: [7, '0.00'],
  shopping: [8, '0.00'],
  homeCredit: [9, '750.00'],
  emergency: [10, '1500.00'],
  laptop: [11, '1500.00'],
} as const;

type WalletKey = keyof typeof WALLETS;

type CategoryKey = keyof typeof CATEGORIES;

const MANDATORY = [
  ['SSS', '1000.00'],
  ['PhilHealth', '550.00'],
  ['Pag-IBIG', '200.00'],
  ['Tax', '1500.00'],
] as const;

const TAKE_HOME = '18750.00';

const SHARES = [
  [BUDGETS.offering, 10],
  [BUDGETS.savings, 20],
  [BUDGETS.expenses, 50],
  [BUDGETS.wants, 20],
] as const;

const SAHOD_DATES = [
  ['2026-11-15', 15],
  ['2026-11-30', 30],
  ['2026-12-15', 15],
  ['2026-12-30', 30],
] as const;

const incomes: IncomeRow[] = SAHOD_DATES.map(([receivedOn, dayOfMonth], index) => ({
  id: buildId('40000000', index + 1),
  walletId: WALLETS.bdo,
  name: 'Salary',
  amount: '22000.00',
  receivedOn,
  schedule: index >= 2 ? 'monthly' : 'once',
  dayOfMonth,
}));

const BONUS_ID = buildId('40000000', 9);

const bonus: IncomeRow = {
  id: BONUS_ID,
  walletId: WALLETS.bdo,
  name: '13th month',
  amount: '22000.00',
  receivedOn: '2026-12-10',
  schedule: 'once',
  dayOfMonth: null,
};

const allocations: AllocationRow[] = [
  ...incomes.slice(0, 3).flatMap((income, incomeIndex) =>
    SHARES.map(([budget, percent], index) => ({
      id: buildId('41000000', incomeIndex * 10 + index),
      incomeId: income.id,
      budgetId: buildId('20000000', budget),
      percent,
      amount: multiplyPercent(TAKE_HOME, percent),
    })),
  ),
  {
    id: buildId('41000000', 99),
    incomeId: BONUS_ID,
    budgetId: buildId('20000000', BUDGETS.savings),
    percent: null,
    amount: '12000.00',
  },
];

const mandatory: DeductionRow[] = incomes.flatMap((income, incomeIndex) =>
  MANDATORY.map(([name, amount], index) => ({
    id: buildId('42000000', incomeIndex * 10 + index),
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
  })),
);

type ExpenseSeed = [
  datedOn: string,
  amount: string,
  name: string,
  target: CategoryKey | 'offering',
  wallet: WalletKey,
];

const LUNCHES = ['120.00', '135.00', '125.00', '110.00', '140.00', '130.00', '115.00'];
const RIDES = ['90.00', '110.00', '100.00', '90.00', '120.00'];
const DINNERS = ['95.00', '130.00', '85.00', '110.00'];

const REST_DAYS_LOGGED = ['2026-11-08', '2026-11-14', '2026-11-22', '2026-12-05', '2026-12-13'];

const buildEverydaySeeds = (): ExpenseSeed[] =>
  listDates('2026-11-02', '2026-12-16').flatMap((date, index): ExpenseSeed[] => {
    if (isoWeekdayOf(date) > 5) {
      return REST_DAYS_LOGGED.includes(date) ? [[date, '165.00', 'Merienda', 'food', 'cash']] : [];
    }
    const workday: ExpenseSeed[] = [
      [date, RIDES[index % RIDES.length], 'Ride to the office', 'transport', 'cash'],
      [date, LUNCHES[index % LUNCHES.length], 'Lunch', 'food', 'cash'],
    ];
    if (index % 3 !== 0) return workday;
    return [...workday, [date, DINNERS[index % DINNERS.length], 'Dinner', 'food', 'maya']];
  });

const OTHER_SEEDS: ExpenseSeed[] = [
  ['2026-11-03', '2750.00', 'Rent', 'rent', 'bdo'],
  ['2026-11-07', '1180.00', 'SM groceries', 'groceries', 'maya'],
  ['2026-11-13', '640.00', 'Videoke night', 'fun', 'maya'],
  ['2026-11-15', '1875.00', 'Offering', 'offering', 'cash'],
  ['2026-11-16', '2750.00', 'Rent', 'rent', 'bdo'],
  ['2026-11-16', '300.00', 'Phone plan', 'phone', 'maya'],
  ['2026-11-18', '850.00', 'Internet', 'internet', 'maya'],
  ['2026-11-16', '750.00', 'Home Credit', 'homeCredit', 'bdo'],
  ['2026-11-21', '1340.00', 'SM groceries', 'groceries', 'maya'],
  ['2026-11-21', '990.00', 'Rubber shoes', 'shopping', 'maya'],
  ['2026-11-27', '520.00', 'Movie night', 'fun', 'maya'],
  ['2026-11-30', '1875.00', 'Offering', 'offering', 'cash'],
  ['2026-12-01', '2750.00', 'Rent', 'rent', 'bdo'],
  ['2026-12-01', '750.00', 'Home Credit', 'homeCredit', 'bdo'],
  ['2026-12-02', '300.00', 'Phone plan', 'phone', 'maya'],
  ['2026-12-03', '850.00', 'Internet', 'internet', 'maya'],
  ['2026-12-05', '1460.00', 'SM groceries', 'groceries', 'maya'],
  ['2026-12-06', '1890.00', 'Christmas gifts', 'shopping', 'bdo'],
  ['2026-12-11', '1530.00', 'Office Christmas party', 'fun', 'bdo'],
  ['2026-12-15', '1875.00', 'Offering', 'offering', 'cash'],
  ['2026-12-15', '2750.00', 'Rent', 'rent', 'bdo'],
  ['2026-12-16', '300.00', 'Phone plan', 'phone', 'maya'],
  ['2026-12-16', '500.00', 'Home Credit', 'homeCredit', 'bdo'],
  ['2026-12-16', '389.00', 'Milk tea with the team', 'fun', 'maya'],
  ['2026-12-18', '65.00', 'Breakfast', 'food', 'cash'],
  ['2026-12-18', '110.00', 'Ride to the office', 'transport', 'cash'],
  ['2026-12-18', '185.00', 'Lunch', 'food', 'cash'],
];

const expenses = [...buildEverydaySeeds(), ...OTHER_SEEDS]
  .toSorted((a, b) => a[0].localeCompare(b[0]))
  .map(([datedOn, amount, name, target, wallet], index): DeductionRow => {
    const [number, targetAmount] = target === 'offering' ? [null, '0.00'] : CATEGORIES[target];
    return {
      id: buildId('43000000', index + 1),
      walletId: WALLETS[wallet],
      incomeId: null,
      budgetId: number === null ? buildId('20000000', BUDGETS.offering) : null,
      categoryId: number === null ? null : buildId('30000000', number),
      name,
      description: null,
      targetAmount,
      amount,
      datedOn,
      schedule: 'once',
    };
  });

type TransferSeed = [
  datedOn: string,
  amount: string,
  name: string,
  to: WalletKey,
  category?: 'emergency' | 'laptop',
];

const TRANSFER_SEEDS: TransferSeed[] = [
  ['2026-11-01', '3000.00', 'Cash for the week', 'cash'],
  ['2026-11-15', '1500.00', 'Emergency fund', 'gotyme', 'emergency'],
  ['2026-11-15', '1500.00', 'New laptop', 'gotyme', 'laptop'],
  ['2026-11-15', '4500.00', 'Cash withdrawal', 'cash'],
  ['2026-11-15', '4000.00', 'Maya cash in', 'maya'],
  ['2026-11-30', '1500.00', 'Emergency fund', 'gotyme', 'emergency'],
  ['2026-11-30', '1500.00', 'New laptop', 'gotyme', 'laptop'],
  ['2026-11-30', '4500.00', 'Cash withdrawal', 'cash'],
  ['2026-11-30', '4000.00', 'Maya cash in', 'maya'],
  ['2026-12-10', '12000.00', 'Emergency fund', 'gotyme', 'emergency'],
  ['2026-12-15', '1500.00', 'Emergency fund', 'gotyme', 'emergency'],
  ['2026-12-15', '1000.00', 'New laptop', 'gotyme', 'laptop'],
  ['2026-12-15', '4500.00', 'Cash withdrawal', 'cash'],
  ['2026-12-15', '3000.00', 'Maya cash in', 'maya'],
];

const transfers = TRANSFER_SEEDS.map(([datedOn, amount, name, to, category], index) => {
  const [number, targetAmount] = category ? CATEGORIES[category] : [null, '0.00'];
  const shared = { incomeId: null, budgetId: null, name, description: null, amount, datedOn };
  const deduction: DeductionRow = {
    ...shared,
    id: buildId('44000000', index + 1),
    walletId: WALLETS.bdo,
    categoryId: null,
    targetAmount: '0.00',
    schedule: 'once',
  };
  const addition: AdditionRow = {
    ...shared,
    id: buildId('45000000', index + 1),
    deductionId: deduction.id,
    walletId: WALLETS[to],
    categoryId: number === null ? null : buildId('30000000', number),
    targetAmount,
    schedule: 'once',
  };
  return { deduction, addition };
});

const BEFORE_TRACKER = [
  ['Emergency fund', 'emergency', '14600.00'],
  ['New laptop', 'laptop', '8000.00'],
] as const;

const savedBefore: AdditionRow[] = BEFORE_TRACKER.map(([name, category, amount], index) => ({
  id: buildId('46000000', index + 1),
  walletId: WALLETS.gotyme,
  deductionId: null,
  incomeId: null,
  budgetId: null,
  categoryId: buildId('30000000', CATEGORIES[category][0]),
  name,
  description: 'Saved before Tracker',
  targetAmount: '0.00',
  amount: addMoney(amount),
  datedOn: '2026-10-30',
  schedule: 'once',
}));

const SAMPLE_LEDGER: Ledger = {
  incomes: [...incomes, bonus],
  allocations,
  deductions: [...mandatory, ...expenses, ...transfers.map(({ deduction }) => deduction)],
  additions: [...savedBefore, ...transfers.map(({ addition }) => addition)],
};

export const ledgerStore = createSampleStore('ledger', ledgerSchema, SAMPLE_LEDGER);

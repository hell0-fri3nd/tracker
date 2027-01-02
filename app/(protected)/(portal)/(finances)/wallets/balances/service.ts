import 'server-only';

import {
  type BudgetUsage,
  type CategoryUsage,
  getCurrentCutoff,
  listCategories,
  listPaydays,
  type Payday,
  readPaydayLedger,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import type { Ledger } from '@/lib/ledger';
import { addMoney, compareMoney, subtractMoney } from '@/lib/money';
import { getToday } from '@/lib/today';

import { logService } from '../logs/service';
import type { Wallet, WalletBalance, WalletHolding } from '../schemas';

const SAVINGS_KEY = 'savings';

const readLedger = async (): Promise<Ledger> => {
  const [paydays, logs] = await Promise.all([readPaydayLedger(), logService.readRows()]);
  return {
    incomes: paydays.incomes,
    allocations: paydays.allocations,
    deductions: [...paydays.taxes, ...logs.deductions],
    additions: logs.additions,
  };
};

type Row = { walletId: string | null; amount: string };

type TargetRow = Row & { budgetId: string | null; categoryId: string | null; datedOn: string };

const sum = (rows: { amount: string }[]): string => addMoney(...rows.map(({ amount }) => amount));

const isCounted = (wallet: Wallet, row: Row, date: string, today: string): boolean =>
  row.walletId === wallet.id && date <= today;

type Holdings = {
  items: CategoryUsage[];
  /** Salary no budget or item holds yet. It stays in the wallet the salary came into. */
  unassigned: { walletId: string; amount: string } | null;
};

const getUnassigned = ({ allocated, categories }: BudgetUsage): string => {
  const set = addMoney(...categories.flatMap(({ amount }) => (amount === null ? [] : [amount])));
  const rest = subtractMoney(allocated, set);
  return compareMoney(rest, '0') > 0 ? rest : '0.00';
};

const listHoldings = async (paydays: Payday[]): Promise<Holdings> => {
  const { cutoff, budgets } = await getCurrentCutoff();
  const items = budgets.flatMap(({ categories }) => categories);
  const payday = paydays.find(({ id }) => id === cutoff.incomeId);
  const unsplit = payday && compareMoney(payday.unassigned, '0') > 0 ? payday.unassigned : '0.00';
  const unassigned = payday
    ? { walletId: payday.walletId, amount: addMoney(unsplit, ...budgets.map(getUnassigned)) }
    : null;
  return { items, unassigned };
};

const getBalance = (wallet: Wallet, { items, unassigned }: Holdings): string =>
  addMoney(
    ...items.filter(({ walletId }) => walletId === wallet.id).map(({ left }) => left),
    unassigned?.walletId === wallet.id ? unassigned.amount : '0.00',
  );

const listSavingsTargets = async (): Promise<Set<string>> => {
  const [budgets, categories] = await Promise.all([listBudgets(), listCategories()]);
  const savings = budgets.find(({ id }) => id === SAVINGS_KEY);
  if (!savings) return new Set();
  const categoryIds = categories
    .filter(({ budgetId }) => budgetId === savings.id)
    .map(({ id }) => id);
  return new Set([savings.id, ...categoryIds]);
};

const getSaved = (
  wallet: Wallet,
  ledger: Ledger,
  targets: Set<string>,
  today: string,
): string => {
  const isSavings = (row: TargetRow) =>
    isCounted(wallet, row, row.datedOn, today) &&
    [row.budgetId, row.categoryId].some((id) => id !== null && targets.has(id));
  return subtractMoney(
    sum(ledger.additions.filter(isSavings)),
    sum(ledger.deductions.filter(isSavings)),
  );
};

export const balanceService = {
  list: async (wallets: Wallet[]): Promise<WalletBalance[]> => {
    const holdings = await listHoldings(await listPaydays());

    return wallets.map((wallet) => ({ ...wallet, balance: getBalance(wallet, holdings) }));
  },

  listHoldings: async (wallets: Wallet[]): Promise<WalletHolding[]> => {
    const [ledger, targets, paydays] = await Promise.all([
      readLedger(),
      listSavingsTargets(),
      listPaydays(),
    ]);
    const holdings = await listHoldings(paydays);
    const today = getToday();
    const upcoming = paydays
      .filter(({ isUpcoming, receivedOn }) => isUpcoming && receivedOn > today)
      .toSorted((a, b) => a.receivedOn.localeCompare(b.receivedOn));

    return wallets.map((wallet) => {
      const next = upcoming.find(({ walletId }) => walletId === wallet.id);
      return {
        ...wallet,
        balance: getBalance(wallet, holdings),
        saved: getSaved(wallet, ledger, targets, today),
        upcoming: next ? { amount: next.takeHome, receivedOn: next.receivedOn } : null,
      };
    });
  },
};

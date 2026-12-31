import 'server-only';

import {
  listCategories,
  listPaydays,
  readPaydayLedger,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import type { Ledger } from '@/lib/ledger';
import { addMoney, subtractMoney } from '@/lib/money';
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

type Row = { walletId: string; amount: string };

type TargetRow = Row & { budgetId: string | null; categoryId: string | null; datedOn: string };

const sum = (rows: { amount: string }[]): string => addMoney(...rows.map(({ amount }) => amount));

const isCounted = (wallet: Wallet, row: Row, date: string, today: string): boolean =>
  row.walletId === wallet.id && date >= wallet.openedOn && date <= today;

const getBalance = (wallet: Wallet, ledger: Ledger, today: string): string => {
  const incomes = ledger.incomes.filter((row) => isCounted(wallet, row, row.receivedOn, today));
  const additions = ledger.additions.filter((row) => isCounted(wallet, row, row.datedOn, today));
  const deductions = ledger.deductions.filter((row) => isCounted(wallet, row, row.datedOn, today));
  return subtractMoney(
    addMoney(wallet.openingBalance, sum(incomes), sum(additions)),
    sum(deductions),
  );
};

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
    const ledger = await readLedger();
    const today = getToday();

    return wallets.map((wallet) => ({ ...wallet, balance: getBalance(wallet, ledger, today) }));
  },

  listHoldings: async (wallets: Wallet[]): Promise<WalletHolding[]> => {
    const [ledger, targets, paydays] = await Promise.all([
      readLedger(),
      listSavingsTargets(),
      listPaydays(),
    ]);
    const today = getToday();
    const upcoming = paydays
      .filter(({ isUpcoming, receivedOn }) => isUpcoming && receivedOn > today)
      .toSorted((a, b) => a.receivedOn.localeCompare(b.receivedOn));

    return wallets.map((wallet) => {
      const next = upcoming.find(({ walletId }) => walletId === wallet.id);
      return {
        ...wallet,
        balance: getBalance(wallet, ledger, today),
        saved: getSaved(wallet, ledger, targets, today),
        upcoming: next ? { amount: next.takeHome, receivedOn: next.receivedOn } : null,
      };
    });
  },
};

import { divideTakeHome } from '@/lib/divide-take-home';
import {
  addMoney,
  compareMoney,
  moneyOrZeroSchema,
  percentOf,
  subtractMoney,
  trimAmount,
} from '@/lib/money';

export type PlanDraftRow = {
  id: string;
  name: string;
  percent: string;
  amount: string;
  isTyped: boolean;
};

const parseAmount = (amount: string): string => {
  const parsed = moneyOrZeroSchema.safeParse(amount);
  return parsed.success ? parsed.data : '0.00';
};

const parsePercent = (percent: string): number => {
  const value = Number(percent);
  return Number.isFinite(value) ? Math.min(Math.max(value, 0), 999) : 0;
};

export const toPlanDraft = (
  budgets: { id: string; name: string; percent: number | null; amount: string | null }[],
): PlanDraftRow[] =>
  budgets.map(({ id, name, percent, amount }) => ({
    id,
    name,
    percent: percent === null ? '' : String(percent),
    amount: amount === null ? '' : trimAmount(amount),
    isTyped: percent === null,
  }));

export const syncPlanDraft = (
  draft: PlanDraftRow[],
  budgets: Parameters<typeof toPlanDraft>[0],
): PlanDraftRow[] =>
  toPlanDraft(budgets).map((row) => draft.find(({ id }) => id === row.id) ?? row);

export type PlanRow = PlanDraftRow & { pesos: string; share: number };

export type PlanTotals = { rows: PlanRow[]; left: string; isOver: boolean };

const getShare = (row: PlanDraftRow, pesos: string, takeHome: string): number => {
  if (!row.isTyped) return parsePercent(row.percent);
  if (compareMoney(takeHome, '0') <= 0) return 0;
  return percentOf(pesos, takeHome, 1);
};

export const getPlanTotals = (draft: PlanDraftRow[], takeHome: string): PlanTotals => {
  const amounts = divideTakeHome(
    takeHome,
    draft.map((row) => ({
      id: row.id,
      percent: row.isTyped ? null : parsePercent(row.percent),
      amount: row.isTyped ? parseAmount(row.amount) : null,
    })),
  );
  const rows = draft.map((row) => {
    const pesos = amounts.get(row.id) ?? '0.00';
    return { ...row, pesos, share: getShare(row, pesos, takeHome) };
  });
  const left = subtractMoney(takeHome, addMoney(...rows.map(({ pesos }) => pesos)));

  return { rows, left, isOver: compareMoney(left, '0') < 0 };
};

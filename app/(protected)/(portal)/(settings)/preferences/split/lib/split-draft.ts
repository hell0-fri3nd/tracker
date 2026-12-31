import { compareMoney, percentOf, padAmount } from '@/lib/money';

import type { SplitMode } from '../schemas';
import { changePlan } from './balance-plan';
import { getPlanTotals, type PlanDraftRow, type PlanRow, toPlanDraft } from './plan-draft';

type SplitInput = {
  mode: SplitMode;
  budgets: { id: string; value: string }[];
};

const hasTakeHome = (takeHome: string): boolean => compareMoney(takeHome, '0') > 0;

const toPercentText = (pesos: string, takeHome: string): string =>
  hasTakeHome(takeHome) ? String(percentOf(pesos, takeHome, 2)) : '0';

export const toSplitDraft = (
  budgets: Parameters<typeof toPlanDraft>[0],
  mode: SplitMode,
  takeHome: string,
): PlanDraftRow[] => switchSplitMode(toPlanDraft(budgets), mode, takeHome);

export const switchSplitMode = (
  rows: PlanDraftRow[],
  mode: SplitMode,
  takeHome: string,
): PlanDraftRow[] => {
  const totals = getPlanTotals(rows, takeHome).rows;
  if (mode === 'manual') {
    return totals.map(({ id, name, percent, pesos }) => ({
      id,
      name,
      percent,
      amount: padAmount(pesos),
      isTyped: true,
    }));
  }
  return totals.map(({ id, name, percent, amount, pesos, isTyped }) => ({
    id,
    name,
    percent: isTyped ? toPercentText(pesos, takeHome) : percent,
    amount,
    isTyped: false,
  }));
};

export const toSplitInput = (
  rows: PlanDraftRow[],
  mode: SplitMode,
  takeHome: string,
): SplitInput => ({
  mode,
  budgets: getPlanTotals(rows, takeHome).rows.map((row) => {
    if (mode === 'manual') {
      return { id: row.id, value: row.isTyped ? row.amount : padAmount(row.pesos) };
    }
    return { id: row.id, value: row.isTyped ? toPercentText(row.pesos, takeHome) : row.percent };
  }),
});

type BarShape = {
  parts: { key: string; name: string; share: number }[];
  rest: number;
  over: number;
};

export const toBarShape = (rows: PlanRow[]): BarShape => {
  const assigned = Math.round(rows.reduce((total, { share }) => total + share, 0) * 100) / 100;
  return {
    parts: rows.map(({ id, name, share }) => ({ key: id, name, share })),
    rest: Math.max(100 - assigned, 0),
    over: Math.max(assigned - 100, 0),
  };
};

export const changeSplitRow = (
  rows: PlanDraftRow[],
  mode: SplitMode,
  change: { id: string; changes: Partial<PlanDraftRow> },
  takeHome: string,
  mainId: string | undefined,
): { mode: SplitMode; budgets: PlanDraftRow[] } => {
  const nextMode: SplitMode = change.changes.amount === undefined ? mode : 'manual';
  const base = nextMode === mode ? rows : switchSplitMode(rows, nextMode, takeHome);
  return { mode: nextMode, budgets: changePlan(base, change, takeHome, mainId, nextMode) };
};

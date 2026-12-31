import { addMoney, compareMoney, percentOf, subtractMoney, padAmount } from '@/lib/money';

import type { SplitMode } from '../schemas';
import { getPlanTotals, type PlanDraftRow } from './plan-draft';

type Named = { id: string };

type PlanChange = {
  id: string;
  changes: Partial<PlanDraftRow>;
};

export const getBalancingId = (
  rows: Named[],
  changedId: string,
  mainId: string | undefined,
): string | undefined => {
  const mainPosition = rows.findIndex(({ id }) => id === mainId);
  if (mainPosition < 0) return undefined;
  if (changedId !== mainId) return mainId;
  return rows[mainPosition + 1]?.id;
};

const getOthersPesos = (draft: PlanDraftRow[], takeHome: string, balancingId: string): string => {
  const others = getPlanTotals(
    draft.map((row) => (row.id === balancingId ? { ...row, percent: '0', isTyped: false } : row)),
    takeHome,
  ).rows.filter(({ id }) => id !== balancingId);
  return addMoney(...others.map(({ pesos }) => pesos));
};

const getRestPercent = (draft: PlanDraftRow[], takeHome: string, balancingId: string): number => {
  const others = draft.filter(({ id }) => id !== balancingId);
  if (others.every(({ isTyped }) => !isTyped)) {
    const shares = getPlanTotals(others, takeHome).rows;
    return 100 - shares.reduce((total, { share }) => total + share, 0);
  }
  if (compareMoney(takeHome, '0') <= 0) return 0;
  return percentOf(subtractMoney(takeHome, getOthersPesos(draft, takeHome, balancingId)), takeHome, 2);
};

const balanceByPercent = (
  changed: PlanDraftRow[],
  takeHome: string,
  balancingId: string,
): PlanDraftRow[] => {
  const percent = Math.max(Math.round(getRestPercent(changed, takeHome, balancingId) * 100) / 100, 0);
  return changed.map((row) =>
    row.id === balancingId ? { ...row, percent: String(percent), isTyped: false } : row,
  );
};

const balanceByPesos = (
  changed: PlanDraftRow[],
  takeHome: string,
  balancingId: string,
): PlanDraftRow[] => {
  if (compareMoney(takeHome, '0') <= 0) return changed;
  const rest = subtractMoney(takeHome, getOthersPesos(changed, takeHome, balancingId));
  const amount = compareMoney(rest, '0') < 0 ? '0' : padAmount(rest);
  return changed.map((row) => (row.id === balancingId ? { ...row, amount, isTyped: true } : row));
};

export const changePlan = (
  draft: PlanDraftRow[],
  { id, changes }: PlanChange,
  takeHome: string,
  mainId: string | undefined,
  mode: SplitMode = 'percent',
): PlanDraftRow[] => {
  const changed = draft.map((row) => (row.id === id ? { ...row, ...changes } : row));
  const isShareChange = changes.percent !== undefined || changes.amount !== undefined;
  const balancingId = isShareChange ? getBalancingId(draft, id, mainId) : undefined;
  if (!balancingId) return changed;
  if (mode === 'manual') return balanceByPesos(changed, takeHome, balancingId);
  return balanceByPercent(changed, takeHome, balancingId);
};

const MANUAL_TIP = 'Typing a peso amount switches the split to Manual.';

export const describeBalancing = (
  rows: { id: string; name: string }[],
  mainId: string | undefined,
  mode: SplitMode,
): string | null => {
  const main = rows.find(({ id }) => id === mainId);
  const next = main && rows.find(({ id }) => id === getBalancingId(rows, main.id, main.id));
  if (!main?.name || !next?.name) return null;
  const balancing = `${main.name} adjusts so everything adds up. If you change ${main.name}, ${next.name} adjusts instead.`;
  return mode === 'percent' ? `${balancing} ${MANUAL_TIP}` : balancing;
};

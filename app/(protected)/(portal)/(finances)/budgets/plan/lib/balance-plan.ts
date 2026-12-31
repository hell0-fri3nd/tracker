import { addMoney, compareMoney, percentOf, subtractMoney } from '@/lib/money';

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
  return (rows[mainPosition + 1] ?? rows.findLast(({ id }) => id !== mainId))?.id;
};

const getRestPercent = (draft: PlanDraftRow[], takeHome: string, balancingId: string): number => {
  const others = getPlanTotals(
    draft.map((row) => (row.id === balancingId ? { ...row, percent: '0', isTyped: false } : row)),
    takeHome,
  ).rows.filter(({ id }) => id !== balancingId);

  if (others.every(({ isTyped }) => !isTyped)) {
    return 100 - others.reduce((total, { share }) => total + share, 0);
  }
  if (compareMoney(takeHome, '0') <= 0) return 0;
  const rest = subtractMoney(takeHome, addMoney(...others.map(({ pesos }) => pesos)));
  return percentOf(rest, takeHome, 2);
};

export const changePlan = (
  draft: PlanDraftRow[],
  { id, changes }: PlanChange,
  takeHome: string,
  mainId: string | undefined,
): PlanDraftRow[] => {
  const changed = draft.map((row) => (row.id === id ? { ...row, ...changes } : row));
  const isShareChange = changes.percent !== undefined || changes.amount !== undefined;
  const balancingId = isShareChange ? getBalancingId(draft, id, mainId) : undefined;
  if (!balancingId) return changed;

  const percent = Math.max(Math.round(getRestPercent(changed, takeHome, balancingId) * 100) / 100, 0);
  return changed.map((row) =>
    row.id === balancingId ? { ...row, percent: String(percent), isTyped: false } : row,
  );
};

export const describeBalancing = (
  rows: { id: string; name: string }[],
  mainId: string | undefined,
): string | null => {
  const main = rows.find(({ id }) => id === mainId);
  const next = main && rows.find(({ id }) => id === getBalancingId(rows, main.id, main.id));
  if (!main?.name || !next?.name) return null;
  return `${main.name} adjusts when you change another budget. ${next.name} adjusts when you change ${main.name}.`;
};

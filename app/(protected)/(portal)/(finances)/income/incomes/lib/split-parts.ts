import type { Payday } from '../schemas';

type SplitParts = { parts: { key: string; share: number }[]; rest: number };

export const toSplitParts = (payday: Payday, budgets: { id: string }[]): SplitParts => ({
  parts: budgets.map(({ id }) => ({
    key: id,
    share: Math.max(0, Number(payday.shares.find(({ budgetId }) => budgetId === id)?.amount ?? 0)),
  })),
  rest: Math.max(0, Number(payday.unassigned)),
});

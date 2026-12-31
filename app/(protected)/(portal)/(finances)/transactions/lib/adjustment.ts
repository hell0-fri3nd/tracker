import type { AdditionRow, DeductionRow } from '../schemas';

export const ADJUSTMENT_NAME = 'Balance correction';

export const listTransferIds = (additions: AdditionRow[]): Set<string> =>
  new Set(additions.flatMap(({ deductionId }) => deductionId ?? []));

export const isLog = (row: DeductionRow, transferIds: Set<string>): boolean =>
  row.incomeId === null &&
  (row.budgetId !== null || row.categoryId !== null || transferIds.has(row.id));

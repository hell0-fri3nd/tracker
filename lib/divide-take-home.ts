import { addMoney, compareMoney, divideMoney, multiplyPercent, subtractMoney } from './money';

export type BudgetShare = { id: string; percent: number | null; amount: string | null };

const PERCENT_STEP = 0.01;

const ONE_CENTAVO = '0.01';

export const divideTakeHome = (
  takeHome: string,
  shares: BudgetShare[],
): Map<string, string> => {
  const base = compareMoney(takeHome, '0') > 0 ? takeHome : '0.00';
  const amounts = new Map(
    shares.map(({ id, percent, amount }) => [
      id,
      percent === null ? (amount ?? '0.00') : multiplyPercent(base, percent),
    ]),
  );
  const byPercent = shares.filter(({ percent }) => percent !== null);
  const largest = byPercent.toSorted((a, b) => (b.percent ?? 0) - (a.percent ?? 0))[0];
  if (!largest) return amounts;

  const totalPercent = byPercent.reduce((total, { percent }) => total + (percent ?? 0), 0);
  const divided = addMoney(...byPercent.map(({ id }) => amounts.get(id) ?? '0'));
  const rounding = subtractMoney(multiplyPercent(base, totalPercent), divided);
  amounts.set(largest.id, addMoney(amounts.get(largest.id) ?? '0', rounding));

  if (byPercent.length === shares.length) return amounts;
  const left = subtractMoney(base, addMoney(...amounts.values()));
  const limit = addMoney(divideMoney(multiplyPercent(base, PERCENT_STEP), 2), ONE_CENTAVO);
  const isRounding =
    compareMoney(left, limit) <= 0 && compareMoney(left, subtractMoney('0', limit)) >= 0;
  if (isRounding) amounts.set(largest.id, addMoney(amounts.get(largest.id) ?? '0', left));

  return amounts;
};

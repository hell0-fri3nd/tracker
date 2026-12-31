import type {
  BudgetUsage,
  CategoryUsage,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import type { IconName } from '@/lib/icon-names';
import { addMoney, compareMoney, formatPeso, percentOf, subtractMoney } from '@/lib/money';
import { BUDGET_ROUTES, ROUTES } from '@/lib/routes';
import { toSlug } from '@/lib/slug';

export type HomeBudgetRow = {
  id: string;
  name: string;
  icon: IconName;
  href: string;
  text: string;
  percent: number | null;
  isOver: boolean;
};

const BUDGET_ORDER: string[] = Object.keys(BUDGET_ROUTES);

const BUDGET_HREFS = new Map<string, string>(Object.entries(BUDGET_ROUTES));

const DEBTS_SLUG = 'debts';

const isMoreThanZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

const getOrder = ({ name }: BudgetUsage): number => {
  const position = BUDGET_ORDER.indexOf(toSlug(name));
  return position === -1 ? BUDGET_ORDER.length : position;
};

const sumDebtsLeft = (budgets: BudgetUsage[]): string =>
  addMoney(
    ...budgets
      .flatMap(({ categories }) => categories)
      .filter(({ kind }) => kind === 'debt')
      .map(({ remaining }: CategoryUsage) => remaining ?? '0'),
  );

const getText = ({ list, left, isOver }: BudgetUsage): string => {
  if (isOver) return `${formatPeso(subtractMoney('0', left))} over budget`;
  if (list !== 'additions') return `${formatPeso(left)} left`;
  return isMoreThanZero(left) ? `${formatPeso(left)} to save` : 'Saved';
};

const toRow = (budget: BudgetUsage, debtsLeft: string): HomeBudgetRow => {
  const { id, name, icon, list, allocated, used, left, isOver } = budget;
  const base = { id, name, icon, isOver, href: BUDGET_HREFS.get(toSlug(name)) ?? ROUTES.home };

  if (toSlug(name) === DEBTS_SLUG && isMoreThanZero(debtsLeft) && !isOver) {
    return { ...base, text: `${formatPeso(debtsLeft)} left to pay`, percent: null };
  }

  return {
    ...base,
    text: getText(budget),
    percent: isOver ? 100 : percentOf(list === 'additions' ? used : left, allocated),
  };
};

const isShown = (budget: BudgetUsage, debtsLeft: string): boolean =>
  isMoreThanZero(budget.allocated) ||
  budget.logCount > 0 ||
  (toSlug(budget.name) === DEBTS_SLUG && isMoreThanZero(debtsLeft));

export const listBudgetRows = (budgets: BudgetUsage[]): HomeBudgetRow[] => {
  const debtsLeft = sumDebtsLeft(budgets);

  return budgets
    .filter((budget) => isShown(budget, debtsLeft))
    .toSorted((a, b) => getOrder(a) - getOrder(b))
    .map((budget) => toRow(budget, debtsLeft));
};

import type { BudgetUsage } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { getDebtLead } from '@/lib/budget-headline';
import type { IconName } from '@/lib/icon-names';
import { isPaidOff } from '@/lib/item-status';
import { addMoney, compareMoney, formatPeso, percentOf, subtractMoney } from '@/lib/money';
import { BUDGET_ROUTES, ROUTES } from '@/lib/routes';
import { toSlug } from '@/lib/slug';

export type HomeBudgetRow = {
  id: string;
  name: string;
  icon: IconName;
  href: string;
  text: string;
  percent: number;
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

const getText = ({ list, left, isOver }: BudgetUsage): string => {
  if (isOver) return `${formatPeso(subtractMoney('0', left))} over budget`;
  if (list !== 'additions') return `${formatPeso(left)} left`;
  return isMoreThanZero(left) ? `${formatPeso(left)} to save` : 'Saved';
};

// Same totals and words as the Debts page lead, so Home and Debts never disagree.
const toDebtsStatus = (budget: BudgetUsage): Pick<HomeBudgetRow, 'text' | 'percent'> => {
  const open = budget.categories.filter((item) => item.kind === 'debt' && !isPaidOff(item));
  const lead = getDebtLead(
    budget,
    {
      left: addMoney(...open.map(({ remaining }) => remaining ?? '0')),
      paid: addMoney(...open.map(({ progress }) => progress)),
      total: addMoney(...open.map(({ totalAmount }) => totalAmount ?? '0')),
    },
    budget.name,
  );
  return { text: lead.headerText, percent: lead.percent ?? 0 };
};

const toStatus = (budget: BudgetUsage): Pick<HomeBudgetRow, 'text' | 'percent'> => {
  const { list, allocated, used, left, isOver, name } = budget;
  if (isOver) return { text: getText(budget), percent: 100 };
  if (toSlug(name) === DEBTS_SLUG) return toDebtsStatus(budget);
  return { text: getText(budget), percent: percentOf(list === 'additions' ? used : left, allocated) };
};

const toRow = (budget: BudgetUsage): HomeBudgetRow => {
  const { id, name, icon, isOver } = budget;
  return {
    id,
    name,
    icon,
    isOver,
    href: BUDGET_HREFS.get(toSlug(name)) ?? ROUTES.home,
    ...toStatus(budget),
  };
};

// Debts is always listed, even at ₱0 with no debts, so all five budgets stay in view.
const isShown = (budget: BudgetUsage): boolean =>
  toSlug(budget.name) === DEBTS_SLUG ||
  isMoreThanZero(budget.allocated) ||
  budget.logCount > 0;

export const listBudgetRows = (budgets: BudgetUsage[]): HomeBudgetRow[] =>
  budgets
    .filter(isShown)
    .toSorted((a, b) => getOrder(a) - getOrder(b))
    .map(toRow);

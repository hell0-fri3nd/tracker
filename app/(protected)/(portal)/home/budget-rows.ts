import type {
  BudgetUsage,
  CategoryUsage,
} from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import type { IconName } from '@/lib/icon-names';
import { compareMoney, formatPeso, percentOf, subtractMoney } from '@/lib/money';
import { getBudgetRoute } from '@/lib/routes';

type StatusText = { text: string; isOver: boolean };

export type HomeBudgetItem = StatusText & { id: string; name: string };

export type HomeBudgetRow = HomeBudgetItem & {
  icon: IconName;
  href: string;
  percent: number;
  items: HomeBudgetItem[];
};

const isMoreThanZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

const getRegularText = ({ amount, used, missing }: CategoryUsage): string => {
  if (amount !== null) return `${formatPeso(missing)} left`;
  return isMoreThanZero(used) ? `${formatPeso(used)} spent` : 'None spent';
};

const getGoalText = ({ used, missing, remaining }: CategoryUsage): string => {
  if (remaining !== null && !isMoreThanZero(remaining)) return 'Goal reached';
  if (isMoreThanZero(missing)) return `${formatPeso(missing)} to save`;
  return isMoreThanZero(used) ? 'Saved' : 'None saved';
};

const getPayText = ({ kind, amount, used, missing, remaining }: CategoryUsage): string => {
  if (remaining !== null && !isMoreThanZero(remaining)) return 'Paid off';
  if (isMoreThanZero(missing)) return `${formatPeso(missing)} to pay`;
  if (kind === 'debt' && amount === null && remaining !== null) {
    return `${formatPeso(remaining)} to pay`;
  }
  return isMoreThanZero(used) ? 'Paid' : 'Not paid yet';
};

const TEXT_BY_KIND = {
  regular: getRegularText,
  goal: getGoalText,
  bill: getPayText,
  debt: getPayText,
} as const satisfies Record<CategoryUsage['kind'], (category: CategoryUsage) => string>;

const toItem = (category: CategoryUsage): HomeBudgetItem => {
  const { id, name, kind, extra } = category;
  const isOver = kind === 'regular' && isMoreThanZero(extra);
  const text = isOver ? `${formatPeso(extra)} over` : TEXT_BY_KIND[kind](category);
  return { id, name, text, isOver };
};

const getBudgetText = ({ list, left, isOver }: BudgetUsage): string => {
  if (isOver) return `${formatPeso(subtractMoney('0', left))} over`;
  if (list !== 'additions') return `${formatPeso(left)} left`;
  return isMoreThanZero(left) ? `${formatPeso(left)} to save` : 'Saved';
};

export const toBudgetRow = (budget: BudgetUsage): HomeBudgetRow => {
  const { id, name, icon, list, allocated, used, left, isOver, categories } = budget;

  return {
    id,
    name,
    icon,
    isOver,
    href: getBudgetRoute(name),
    text: getBudgetText(budget),
    percent: isOver ? 0 : percentOf(list === 'additions' ? used : left, allocated),
    items: categories.map(toItem),
  };
};

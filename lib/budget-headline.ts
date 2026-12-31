import { formatDay } from './dates';
import { compareMoney, formatPeso, formatWholePeso, percentOf, subtractMoney } from './money';

export type BudgetAmounts = {
  allocated: string;
  used: string;
  left: string;
  isOver: boolean;
  percent: number | null;
};

export type LeadLine =
  | { kind: 'share'; amount: string; percent: number; words: string }
  | { kind: 'hand'; amount: string; words: string }
  | { kind: 'over'; amount: string }
  | { kind: 'zero' }
  | { kind: 'no-salary' }
  | { kind: 'done'; text: string }
  | { kind: 'plain'; text: string };

export type BudgetLead = {
  value: string;
  words: string;
  headerText: string;
  percent: number | null;
  isOver: boolean;
  line: LeadLine;
};

type LeadOptions = {
  name: string;
  end: string;
  hasSalary: boolean;
};

const buildShareLine = (
  { allocated, percent }: BudgetAmounts,
  words: string,
): LeadLine =>
  percent === null
    ? { kind: 'hand', amount: formatPeso(allocated), words }
    : { kind: 'share', amount: formatPeso(allocated), percent, words };

export const getBudgetLead = (amounts: BudgetAmounts, { name, end, hasSalary }: LeadOptions): BudgetLead => {
  const { allocated, left, isOver } = amounts;

  if (!hasSalary) {
    return {
      value: formatPeso('0'),
      words: 'left',
      headerText: `${formatWholePeso('0')} left`,
      percent: 0,
      isOver: false,
      line: { kind: 'no-salary' },
    };
  }
  if (isOver) {
    const over = subtractMoney('0', left);
    return {
      value: formatPeso(over),
      words: 'over budget',
      headerText: `${formatWholePeso(over)} over`,
      percent: 100,
      isOver,
      line: { kind: 'over', amount: formatPeso(allocated) },
    };
  }
  if (compareMoney(allocated, '0') <= 0) {
    return {
      value: formatPeso('0'),
      words: `Nothing assigned to ${name}`,
      headerText: `${formatWholePeso('0')} left`,
      percent: null,
      isOver: false,
      line: { kind: 'zero' },
    };
  }
  return {
    value: formatPeso(left),
    words: `left until ${formatDay(end)}`,
    headerText: `${formatWholePeso(left)} left`,
    percent: percentOf(left, allocated),
    isOver,
    line: buildShareLine(amounts, 'this pay period'),
  };
};

export const getSavedLead = (
  amounts: BudgetAmounts,
  saved: string,
  options: LeadOptions,
): BudgetLead => {
  if (amounts.isOver || !options.hasSalary) return getBudgetLead(amounts, options);
  const isZero = compareMoney(amounts.allocated, '0') <= 0;
  return {
    value: formatPeso(saved),
    words: 'saved',
    headerText: `${formatWholePeso(saved)} saved`,
    percent: isZero ? null : percentOf(amounts.used, amounts.allocated),
    isOver: false,
    line: isZero ? { kind: 'zero' } : buildShareLine(amounts, 'assigned this pay period'),
  };
};

export const getDebtLead = (
  amounts: BudgetAmounts,
  totals: { left: string; paid: string; total: string },
  name: string,
): BudgetLead => {
  const hasDebts = compareMoney(totals.left, '0') > 0;
  if (!hasDebts) {
    return {
      value: 'No debts',
      words: '',
      headerText: 'No debts',
      percent: null,
      isOver: false,
      line: { kind: 'plain', text: `${formatPeso(amounts.allocated)} assigned to ${name} this pay period` },
    };
  }
  return {
    value: formatPeso(totals.left),
    words: 'left to pay',
    headerText: `${formatWholePeso(totals.left)} left to pay`,
    percent: percentOf(totals.paid, totals.total),
    isOver: false,
    line: { kind: 'plain', text: `${formatPeso(amounts.allocated)} assigned to ${name} this pay period` },
  };
};

import type { BudgetUsage, Payday } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { addMoney, subtractMoney } from '@/lib/money';

export const getSalaryLeft = (paydays: Payday[], budgets: BudgetUsage[]): string => {
  const setAside = addMoney(...budgets.map(({ added }) => added));
  const spent = addMoney(...budgets.map((budget) => budget.spent));
  const takeHome = addMoney(...paydays.map((payday) => payday.takeHome));
  return subtractMoney(subtractMoney(takeHome, setAside), spent);
};

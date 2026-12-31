import type { BudgetUsage, Payday } from '@/app/(protected)/(portal)/(finances)/income/interface';
import { addMoney, compareMoney, formatPeso, subtractMoney } from '@/lib/money';

import CustomWhereItWent from './custom-where-it-went';

type CustomHomeDetailsProps = {
  paydays: Payday[];
  budgets: BudgetUsage[];
};

const toMinus = (amount: string): string => subtractMoney('0', amount);

const CustomHomeDetails = ({ paydays, budgets }: CustomHomeDetailsProps) => {
  const salary = addMoney(...paydays.map(({ amount }) => amount));
  const takeHome = addMoney(...paydays.map((payday) => payday.takeHome));
  const details = [
    { label: 'Salary', value: salary },
    { label: 'Deductions', value: toMinus(subtractMoney(salary, takeHome)) },
    { label: 'Set aside', value: toMinus(addMoney(...budgets.map(({ added }) => added))) },
    { label: 'Spent', value: toMinus(addMoney(...budgets.map(({ spent }) => spent))) },
  ].map(({ label, value }) => ({
    label,
    value: formatPeso(value),
    isMinus: compareMoney(value, '0') < 0,
  }));

  return <CustomWhereItWent details={details} />;
};

export default CustomHomeDetails;

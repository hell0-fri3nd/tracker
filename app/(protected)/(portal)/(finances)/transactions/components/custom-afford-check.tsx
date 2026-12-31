'use client';

import { useId, useState } from 'react';

import CustomMoneyField from '@/components/custom/custom-money-field';
import { formatDay } from '@/lib/dates';
import { compareMoney, countPaydays, formatPeso, moneySchema, subtractMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

type CustomAffordCheckProps = {
  budgetName: string;
  free: string;
  perPayday: string;
  nextPayday: string;
};

const getAnswer = (
  price: string,
  { budgetName, free, perPayday, nextPayday }: CustomAffordCheckProps,
): string => {
  if (compareMoney(price, free) <= 0) {
    return `Yes. ${formatPeso(subtractMoney(free, price))} will be left in ${budgetName} until ${formatDay(nextPayday)}.`;
  }
  const usable = compareMoney(free, '0') > 0 ? free : '0.00';
  const short = subtractMoney(price, usable);
  if (compareMoney(perPayday, '0') <= 0) return `Not yet. You are ${formatPeso(short)} short.`;

  const paydays = countPaydays(short, perPayday);
  return `Not yet. You are ${formatPeso(short)} short. ${budgetName} can cover this price in ${paydays} ${paydays === 1 ? 'payday' : 'paydays'} if nothing else is spent from ${budgetName}.`;
};

const CustomAffordCheck = (props: CustomAffordCheckProps) => {
  const id = useId();
  const [price, setPrice] = useState('');
  const parsed = moneySchema.safeParse(price);
  const isShort = parsed.success && compareMoney(parsed.data, props.free) > 0;

  return (
    <div className="flex flex-col gap-3">
      <CustomMoneyField
        id={id}
        label="Price"
        hint={`Compared with what is left in ${props.budgetName} after unpaid bills and debts.`}
        value={price}
        error={
          price.trim() === '' || parsed.success ? undefined : parsed.error.issues[0].message
        }
        onChange={setPrice}
      />
      <p
        aria-live="polite"
        className={cn('text-base', isShort && 'font-medium text-warning', !parsed.success && 'sr-only')}
      >
        {parsed.success ? getAnswer(parsed.data, props) : null}
      </p>
    </div>
  );
};

export default CustomAffordCheck;

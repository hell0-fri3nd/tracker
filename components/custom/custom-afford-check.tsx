'use client';

import { useId, useState } from 'react';
import Link from 'next/link';

import { formatDay } from '@/lib/dates';
import { compareMoney, countPaydays, formatPeso, moneySchema, subtractMoney } from '@/lib/money';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils';

import CustomAmountInput from './custom-amount-input';
import CustomMoneyField from './custom-money-field';

type CustomAffordCheckProps = {
  budgetName: string;
  free: string;
  perPayday: string;
  nextPayday: string;
  size?: 'default' | 'large';
  initialPrice?: string;
};

type Answer = { isShort: boolean; text: string; note: string };

const getAnswer = (
  price: string,
  { budgetName, free, perPayday, nextPayday }: CustomAffordCheckProps,
): Answer => {
  if (compareMoney(price, free) <= 0) {
    return {
      isShort: false,
      text: `Yes. ${formatPeso(subtractMoney(free, price))} will be left in ${budgetName} until ${formatDay(nextPayday)}.`,
      note: '',
    };
  }
  const usable = compareMoney(free, '0') > 0 ? free : '0.00';
  const text = `Not yet. You are ${formatPeso(subtractMoney(price, usable))} short.`;
  if (compareMoney(perPayday, '0') <= 0) return { isShort: true, text, note: '' };

  const paydays = countPaydays(subtractMoney(price, usable), perPayday);
  return {
    isShort: true,
    text,
    note: `${budgetName} can cover this price in ${paydays} ${paydays === 1 ? 'payday' : 'paydays'} if nothing else is spent from ${budgetName}.`,
  };
};

const CustomAffordCheck = (props: CustomAffordCheckProps) => {
  const { budgetName, perPayday, size = 'default', initialPrice = '' } = props;
  const id = useId();
  const [price, setPrice] = useState(initialPrice);
  const [isTouched, setIsTouched] = useState(false);
  const parsed = moneySchema.safeParse(price);
  const answer = parsed.success ? getAnswer(parsed.data, props) : null;
  const isLarge = size === 'large';
  const error =
    price.trim() === '' || parsed.success || (isLarge && !isTouched)
      ? undefined
      : parsed.error.issues[0].message;
  const hint = `Compared with what is left in ${budgetName}.`;
  const hasNoShare = compareMoney(perPayday, '0') <= 0 && answer?.isShort;

  return (
    <div className="flex flex-col gap-3" onBlur={() => setIsTouched(true)}>
      {isLarge ? (
        <CustomAmountInput id={id} label="Price" hint={hint} value={price} error={error} onChange={setPrice} />
      ) : (
        <CustomMoneyField id={id} label="Price" hint={hint} value={price} error={error} onChange={setPrice} />
      )}
      <div aria-live="polite" className="flex flex-col gap-1">
        {answer ? (
          <>
            <p
              className={cn(
                'tabular-nums',
                isLarge ? 'text-lg font-medium' : 'text-base',
                answer.isShort && 'font-medium text-warning',
              )}
            >
              {answer.text}
            </p>
            {answer.note ? <p className="text-sm text-muted-foreground">{answer.note}</p> : null}
            {hasNoShare ? (
              <p className="text-sm text-muted-foreground">
                {budgetName} has no money assigned.{' '}
                <Link href={ROUTES.preferences} className="underline underline-offset-4">
                  Change percentages
                </Link>
              </p>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
};

export default CustomAffordCheck;

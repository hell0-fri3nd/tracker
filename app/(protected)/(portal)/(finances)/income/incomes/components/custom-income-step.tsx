'use client';

import { type ReactNode, useId, useState } from 'react';

import CustomDayField from '@/components/custom/custom-day-field';
import { formatOrdinal } from '@/lib/paydays';
import { useStepForm } from '@/lib/use-step-form';
import { useOnboardingStore } from '@/stores/onboarding-store';

import type { IncomeFieldsDraft } from '../lib/income-draft';
import {
  hasDifferentSahods,
  listDays,
  type PaydayDrafts,
  type SahodDraft,
  tapPayday,
} from '../lib/payday-drafts';
import { setupIncomesSchema } from '../schemas';
import CustomIncomeFields from './custom-income-fields';
import CustomSameSalary from './custom-same-salary';

type CustomIncomeStepProps = {
  serverErrors?: Record<string, string>;
  onComplete: () => void;
  children: ReactNode;
};

const pickErrors = (errors: Record<string, string>, position: string): Record<string, string> =>
  Object.fromEntries(
    Object.entries(errors).flatMap(([path, message]) =>
      path.startsWith(`${position}.`) ? [[path.slice(position.length + 1), message]] : [],
    ),
  );

const CustomIncomeStep = ({ serverErrors, onComplete, children }: CustomIncomeStepProps) => {
  const id = useId();
  const incomes = useOnboardingStore((state) => state.incomes);
  const hasSecond = useOnboardingStore((state) => state.hasSecond);
  const setupWallets = useOnboardingStore((state) => state.wallets);
  const updateDraft = useOnboardingStore((state) => state.updateDraft);
  const wallets = setupWallets
    .filter(({ isPicked }) => isPicked)
    .map(({ key, name, icon }) => ({ id: key, name: name || 'My own', icon }));

  const withWallet = (income: SahodDraft): SahodDraft => ({
    ...income,
    walletId: wallets.some((wallet) => wallet.id === income.walletId)
      ? income.walletId
      : (wallets[0]?.id ?? ''),
  });
  const paydays = {
    first: withWallet(incomes.first),
    second: withWallet(incomes.second),
    hasSecond,
  };
  const { first, second } = paydays;
  const [isSplit, setIsSplit] = useState(() => hasDifferentSahods(paydays));
  const isDifferent = isSplit && hasSecond;

  const save = ({ hasSecond: isTwice, ...drafts }: PaydayDrafts) =>
    updateDraft({ incomes: drafts, hasSecond: isTwice });

  const { errors, handleSubmit } = useStepForm({
    schema: setupIncomesSchema,
    value: hasSecond ? [first, second] : [first],
    serverErrors,
    onComplete: () => {
      save(paydays);
      onComplete();
    },
  });

  const handleFirstChange = (changes: Partial<IncomeFieldsDraft>) =>
    save({
      first: { ...first, ...changes },
      second: isDifferent ? second : { ...second, ...changes },
      hasSecond,
    });

  const handleSameChange = (isSame: boolean) => {
    if (isSame) save({ first, second: { ...first, day: second.day }, hasSecond });
    setIsSplit(!isSame);
  };

  const firstErrors = isDifferent
    ? pickErrors(errors, '0')
    : { ...pickErrors(errors, '1'), ...pickErrors(errors, '0') };

  const getEveryLabel = ({ day }: SahodDraft) => `Salary every ${formatOrdinal(Number(day))}`;
  const sharedLabel = hasSecond ? 'Salary each payday' : 'Your salary';

  return (
    <form
      noValidate
      className="flex flex-1 flex-col gap-5 [&_input]:scroll-mb-28"
      onSubmit={handleSubmit}
    >
      <CustomIncomeFields
        id={`${id}-first`}
        draft={first}
        errors={firstErrors}
        wallets={wallets}
        amountLabel={isDifferent ? getEveryLabel(first) : sharedLabel}
        dayField={
          <CustomDayField
            id={`${id}-days`}
            label={hasSecond ? 'Your paydays' : 'Your payday'}
            days={listDays(paydays)}
            error={errors['0.day'] ?? errors['1.day']}
            isPair
            onSelect={(day) => save(tapPayday(paydays, day))}
          />
        }
        sameSalary={
          hasSecond ? (
            <CustomSameSalary id={`${id}-same`} isSame={!isDifferent} onChange={handleSameChange} />
          ) : null
        }
        onChange={handleFirstChange}
      />
      {isDifferent ? (
        <div className="border-t border-input pt-5">
          <CustomIncomeFields
            id={`${id}-second`}
            draft={second}
            errors={pickErrors(errors, '1')}
            wallets={wallets}
            amountLabel={getEveryLabel(second)}
            hasAutoFocus
            onChange={(changes) => save({ ...paydays, second: { ...second, ...changes } })}
          />
        </div>
      ) : null}
      {children}
    </form>
  );
};

export default CustomIncomeStep;

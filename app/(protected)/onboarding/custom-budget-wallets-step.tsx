'use client';

import { type FormEvent, type ReactNode, useId } from 'react';

import CustomWalletPicker from '@/components/custom/custom-wallet-picker';
import { useOnboardingStore } from '@/stores/onboarding-store';

import { getBudgetWalletKey } from './setup-budget-wallets';

type CustomBudgetWalletsStepProps = {
  serverErrors?: Record<string, string>;
  onComplete: () => void;
  children: ReactNode;
};

const CustomBudgetWalletsStep = ({
  serverErrors = {},
  onComplete,
  children,
}: CustomBudgetWalletsStepProps) => {
  const id = useId();
  const wallets = useOnboardingStore((state) => state.wallets);
  const budgets = useOnboardingStore((state) => state.budgets);
  const budgetWallets = useOnboardingStore((state) => state.budgetWallets);
  const salaryWalletKey = useOnboardingStore((state) => state.incomes.first.walletId);
  const updateDraft = useOnboardingStore((state) => state.updateDraft);
  const picked = wallets
    .filter(({ isPicked }) => isPicked)
    .map(({ key, name, icon }) => ({ id: key, name, icon }));

  const handleChange = (budgetId: string, walletKey: string) =>
    updateDraft({ budgetWallets: { ...budgetWallets, [budgetId]: walletKey } });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onComplete();
  };

  return (
    <form noValidate className="flex flex-1 flex-col gap-6" onSubmit={handleSubmit}>
      {budgets.map((budget, position) => (
        <CustomWalletPicker
          key={budget.id}
          id={`${id}-${budget.id}`}
          legend={budget.name}
          value={getBudgetWalletKey(budgetWallets, budget.id, picked, salaryWalletKey)}
          wallets={picked}
          error={serverErrors[`budgetWallets.${position}.walletId`]}
          onChange={(walletKey) => handleChange(budget.id, walletKey)}
        />
      ))}
      {children}
    </form>
  );
};

export default CustomBudgetWalletsStep;

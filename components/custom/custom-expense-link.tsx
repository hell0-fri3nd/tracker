'use client';

import type { ComponentProps } from 'react';
import Link from 'next/link';

import { ROUTES } from '@/lib/routes';
import { type ExpenseTarget, useAddExpenseStore } from '@/stores/add-expense-store';

type CustomExpenseLinkProps = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  target?: ExpenseTarget;
};

const CustomExpenseLink = ({ target, ...props }: CustomExpenseLinkProps) => {
  const openAddExpense = useAddExpenseStore((state) => state.open);

  const handleNavigate = (event: { preventDefault: () => void }) => {
    if (window.location.pathname === ROUTES.newExpense) return;
    event.preventDefault();
    window.history.pushState(null, '');
    openAddExpense(target ?? null);
  };

  return <Link {...props} href={ROUTES.newExpense} onNavigate={handleNavigate} />;
};

export default CustomExpenseLink;

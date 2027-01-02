'use client';

import type { ComponentProps } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { type ExpenseTarget, useAddExpenseStore } from '@/stores/add-expense-store';

type CustomExpenseLinkProps = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate' | 'target'> & {
  target?: ExpenseTarget;
};

const CustomExpenseLink = ({ target, ...props }: CustomExpenseLinkProps) => {
  const pathname = usePathname();
  const openAddExpense = useAddExpenseStore((state) => state.open);

  const handleNavigate = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    window.history.pushState(null, '');
    openAddExpense(target ?? null);
  };

  return <Link {...props} href={pathname} onNavigate={handleNavigate} />;
};

export default CustomExpenseLink;

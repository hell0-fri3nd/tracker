import { Suspense } from 'react';
import type { Metadata } from 'next';

import CustomNewCategory from '@/app/(protected)/(portal)/(finances)/budgets/categories/components/custom-new-category';
import { listBudgets } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import CustomPageSkeleton from '@/components/custom/custom-page-skeleton';

import CustomNewExpenseLoader from '../logs/components/custom-new-expense-loader';

export const metadata: Metadata = { title: 'Add expense' };

const NewExpensePage = () => (
  <div className="mx-auto flex max-w-3xl flex-col gap-6">
    <Suspense fallback={<CustomPageSkeleton />}>
      <CustomNewExpenseLoader newCategory={<CustomNewCategory budgets={listBudgets()} />} />
    </Suspense>
  </div>
);

export default NewExpensePage;

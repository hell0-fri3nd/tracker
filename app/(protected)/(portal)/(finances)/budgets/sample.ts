import 'server-only';

import { z } from 'zod';

import { createSampleStore } from '@/lib/sample-store';

import { type Category, categorySchema } from './categories/schemas';
import { type Budget, budgetSchema } from './plan/schemas';

const budgetId = (number: number): string => `20000000-0000-4000-8000-00000000000${number}`;

const categoryId = (number: number): string =>
  `30000000-0000-4000-8000-${String(number).padStart(12, '0')}`;

const SAMPLE_BUDGETS: Budget[] = [
  { id: budgetId(1), name: 'Offering', icon: 'hand-heart', list: 'deductions', percent: 10, amount: null, isDaily: false },
  { id: budgetId(2), name: 'Savings', icon: 'piggy-bank', list: 'additions', percent: 20, amount: null, isDaily: false },
  { id: budgetId(3), name: 'Expenses', icon: 'receipt', list: 'deductions', percent: 50, amount: null, isDaily: true },
  { id: budgetId(4), name: 'Wants', icon: 'smile', list: 'deductions', percent: 20, amount: null, isDaily: false },
];

const category = (
  number: number,
  budget: number,
  name: string,
  icon: Category['icon'],
  kind: Category['kind'],
  amount: string | null = null,
  totalAmount: string | null = null,
): Category => ({
  id: categoryId(number),
  budgetId: budgetId(budget),
  name,
  icon,
  kind,
  amount,
  totalAmount,
});

const SAMPLE_CATEGORIES: Category[] = [
  category(1, 3, 'Food', 'utensils', 'regular', '2500.00'),
  category(2, 3, 'Transport', 'car', 'regular', '1300.00'),
  category(3, 3, 'Groceries', 'shopping-bag', 'regular'),
  category(4, 3, 'Rent', 'house', 'bill', '2750.00'),
  category(5, 3, 'Internet', 'wifi', 'bill', '850.00'),
  category(6, 3, 'Phone plan', 'smartphone', 'bill', '300.00'),
  category(7, 4, 'Fun', 'music', 'regular'),
  category(8, 4, 'Shopping', 'shirt', 'regular'),
  category(9, 4, 'Home Credit', 'hand-coins', 'debt', '750.00', '9000.00'),
  category(10, 2, 'Emergency fund', 'heart', 'goal', '1500.00', '60000.00'),
  category(11, 2, 'New laptop', 'target', 'goal', '1500.00', '55000.00'),
  category(12, 2, 'Overspent in Wants', 'hand-coins', 'debt', null, '420.00'),
];

export const budgetStore = createSampleStore('budgets', z.array(budgetSchema), SAMPLE_BUDGETS);

export const categoryStore = createSampleStore(
  'categories',
  z.array(categorySchema),
  SAMPLE_CATEGORIES,
);

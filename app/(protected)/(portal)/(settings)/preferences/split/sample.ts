import 'server-only';

import { z } from 'zod';

import { createSampleStore } from '@/lib/sample-store';

import { type Budget, budgetSchema, type SplitMode, splitModeSchema } from './schemas';

const budgetId = (number: number): string => `20000000-0000-4000-8000-00000000000${number}`;

const SAMPLE_BUDGETS: Budget[] = [
  { id: budgetId(1), name: 'Offering', icon: 'hand-heart', list: 'deductions', percent: 10, amount: null, isDaily: false },
  { id: budgetId(2), name: 'Savings', icon: 'piggy-bank', list: 'additions', percent: 20, amount: null, isDaily: false },
  { id: budgetId(3), name: 'Expenses', icon: 'receipt', list: 'deductions', percent: 50, amount: null, isDaily: true },
  { id: budgetId(4), name: 'Wants', icon: 'smile', list: 'deductions', percent: 20, amount: null, isDaily: false },
  { id: budgetId(5), name: 'Debts', icon: 'hand-coins', list: 'deductions', percent: 0, amount: null, isDaily: false },
];

const SAMPLE_SPLIT_MODE: SplitMode = 'percent';

export const budgetStore = createSampleStore('budgets', z.array(budgetSchema), SAMPLE_BUDGETS);

export const splitModeStore = createSampleStore('split-mode', splitModeSchema, SAMPLE_SPLIT_MODE);

import { z } from 'zod';

import type { Category } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import type { Wallet } from '@/app/(protected)/(portal)/(finances)/wallets/interface';

export const removeByIdSchema = z.object({ id: z.uuid() });

export type WalletBalance = Wallet & { balance: string };

export type Cutoff = { incomeId: string; start: string; end: string; nextPayday: string };

export type CategoryUsage = Category & {
  budgetName: string;
  used: string;
  progress: string;
  remaining: string | null;
  missing: string;
  extra: string;
  logCount: number;
};

export type BudgetUsage = {
  id: string;
  name: string;
  icon: Category['icon'];
  list: 'additions' | 'deductions';
  isDaily: boolean;
  percent: number | null;
  allocated: string;
  added: string;
  spent: string;
  used: string;
  left: string;
  isOver: boolean;
  logCount: number;
  categories: CategoryUsage[];
};

export type CutoffSummary = {
  cutoff: Cutoff;
  budgets: BudgetUsage[];
  leftToPay: string;
  dues: CategoryUsage[];
};

export type DailyDay = {
  date: string;
  spent: string | null;
  isToday: boolean;
  isFuture: boolean;
};

export type DailyPlan = {
  perDay: string;
  free: string;
  setAside: string;
  daysLeft: number;
  days: DailyDay[];
  budgetNames: string[];
};

export type LastCutoff = Cutoff & { left: string; overspent: { name: string; amount: string }[] };

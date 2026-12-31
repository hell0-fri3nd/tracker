import {
  Banknote,
  Bot,
  ChartLine,
  HandCoins,
  HandHeart,
  House,
  Layers,
  PiggyBank,
  Receipt,
  Smile,
  type LucideIcon,
  Wallet,
} from 'lucide-react';

import { ROUTES } from '@/lib/routes';

const HOME = { href: ROUTES.home, label: 'Home', Icon: House };
const INCOME = { href: ROUTES.income, label: 'Income', Icon: Banknote };
const WALLETS = { href: ROUTES.wallets, label: 'Wallets', Icon: Wallet };
const INSIGHTS = { href: ROUTES.insights, label: 'Analytics', Icon: ChartLine };
const CHAT = { href: ROUTES.chat, label: 'K.A.L.L.E.N', Icon: Bot };

export type NavItem = { href: string; label: string; Icon: LucideIcon };

export const BUDGETS_GROUP = { label: 'Budgets', Icon: Layers } as const;

export const BUDGET_ITEMS: NavItem[] = [
  { href: ROUTES.offering, label: 'Offering', Icon: HandHeart },
  { href: ROUTES.savings, label: 'Savings', Icon: PiggyBank },
  { href: ROUTES.expenses, label: 'Expenses', Icon: Receipt },
  { href: ROUTES.wants, label: 'Wants', Icon: Smile },
  { href: ROUTES.debts, label: 'Debts', Icon: HandCoins },
];

export const SIDE_START_ITEMS: NavItem[] = [HOME];

export const SIDE_END_ITEMS: NavItem[] = [INCOME, WALLETS, INSIGHTS, CHAT];

export const BAR_START_ITEMS: NavItem[] = [HOME, INSIGHTS];

export const BAR_END_ITEMS: NavItem[] = [WALLETS, CHAT];

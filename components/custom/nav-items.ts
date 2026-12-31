import { ArrowLeftRight, ChartLine, House, Settings } from 'lucide-react';

import { ROUTES } from '@/lib/routes';

const HOME = { href: ROUTES.home, label: 'Home', Icon: House };
const TRANSACTIONS = { href: ROUTES.transactions, label: 'Transactions', Icon: ArrowLeftRight };
const INSIGHTS = { href: ROUTES.insights, label: 'Analytics', Icon: ChartLine };
const SETTINGS = { href: ROUTES.settings, label: 'Settings', Icon: Settings };

export const SIDE_ITEMS = [HOME, TRANSACTIONS, INSIGHTS, SETTINGS];

export const BAR_START_ITEMS = [HOME, INSIGHTS];

export const BAR_END_ITEMS = [TRANSACTIONS, SETTINGS];

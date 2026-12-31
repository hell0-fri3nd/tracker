import type { Payday } from '../schemas';
import type { WalletOption } from './wallet-option';

export type PayPeriod = {
  isCurrent: boolean;
  start: string;
  end: string;
  left: string;
  used: string;
  transferred: string;
  percent: number;
  over: { name: string; amount: string }[];
  extras: { id: string; name: string; amount: string }[];
};

export type PaydayRow = { payday: Payday; period: PayPeriod | null };

export type PaydayOptions = {
  wallets: WalletOption[];
  budgets: { id: string; name: string; percent: number | null; amount: string | null }[];
};

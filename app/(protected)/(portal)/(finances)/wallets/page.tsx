import type { Metadata } from 'next';

import { Wallet } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { monthOf } from '@/lib/dates';
import { compareMoney } from '@/lib/money';
import { readToday } from '@/lib/today';

import CustomWalletButton from './components/custom-wallet-button';
import CustomWalletsView from './components/custom-wallets-view';
import { listWalletHoldings } from './interface';
import { logFiltersSchema } from './logs/schemas';

export const metadata: Metadata = { title: 'Wallets' };

const WalletsPage = async ({ searchParams }: PageProps<'/wallets'>) => {
  const parsed = logFiltersSchema.parse(await searchParams);
  const today = await readToday();
  const filters = { ...parsed, month: parsed.month ?? monthOf(today) };
  const holdings = await listWalletHoldings();
  const wallets = holdings.toSorted((a, b) => compareMoney(b.balance, a.balance));

  if (wallets.length === 0) {
    return (
      <CustomEmptyState
        icon={<Wallet />}
        title="No wallets yet"
        hint="Add each place you keep money, such as a bank, an e-wallet or cash."
        action={<CustomWalletButton isPrimary />}
      />
    );
  }

  return <CustomWalletsView wallets={wallets} filters={filters} today={today} />;
};

export default WalletsPage;

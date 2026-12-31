import type { Metadata } from 'next';

import { Wallet } from 'lucide-react';

import {
  listLogs,
  listWalletBalances,
} from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLead from '@/components/custom/custom-lead';
import CustomSection from '@/components/custom/custom-section';
import { addMoney, compareMoney, formatPeso } from '@/lib/money';
import { getToday } from '@/lib/today';

import CustomMoveMoney from './components/custom-move-money';
import CustomRecentTransfers from './components/custom-recent-transfers';
import CustomWalletButton from './components/custom-wallet-button';
import CustomWalletList from './components/custom-wallet-list';

export const metadata: Metadata = { title: 'Wallets' };

const TRANSFERS_SHOWN = 5;

const WalletsPage = async () => {
  const [balances, logs] = await Promise.all([listWalletBalances(), listLogs()]);
  const wallets = balances.toSorted((a, b) => compareMoney(b.balance, a.balance));
  const savings = wallets.filter(({ isSavings }) => isSavings);
  const everyday = wallets.find(({ isSavings }) => !isSavings);
  const transfers = logs.filter(({ kind }) => kind === 'transfer').slice(0, TRANSFERS_SHOWN);
  const total = addMoney(...wallets.map(({ balance }) => balance));
  const saved = addMoney(...savings.map(({ balance }) => balance));

  if (wallets.length === 0) {
    return (
      <CustomEmptyState
        icon={<Wallet />}
        title="No wallets yet"
        hint="Add each place you keep money, such as a bank, an e-wallet or cash."
        action={<CustomWalletButton />}
      />
    );
  }

  return (
    <div className="@container">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <CustomLead
            value={formatPeso(total)}
            words={wallets.length === 1 ? 'in your wallet' : `in your ${wallets.length} wallets`}
            isWarning={compareMoney(total, '0') < 0}
          >
            {compareMoney(saved, '0') > 0 ? (
              <p className="text-muted-foreground tabular-nums">{formatPeso(saved)} is savings</p>
            ) : null}
          </CustomLead>
          <div className="flex w-full gap-3 *:flex-1 md:w-auto md:*:flex-none">
            {wallets.length > 1 ? (
              <CustomMoveMoney
                wallets={wallets}
                fromWalletId={everyday?.id ?? ''}
                toWalletId={savings[0]?.id ?? ''}
                today={getToday()}
              />
            ) : null}
            <CustomWalletButton />
          </div>
        </div>
        <div className="grid grid-cols-1 items-start gap-6 @4xl:grid-cols-2">
          <CustomSection title="Wallets">
            <CustomWalletList wallets={wallets} />
          </CustomSection>
          {transfers.length > 0 ? <CustomRecentTransfers transfers={transfers} /> : null}
        </div>
      </div>
    </div>
  );
};

export default WalletsPage;

import { compareMoney } from '@/lib/money';

import CustomWalletMap from '../balances/components/custom-wallet-map';
import CustomWalletsLead from '../balances/components/custom-wallets-lead';
import CustomHistoryPanel from '../logs/components/custom-history-panel';
import type { LogFilters } from '../logs/schemas';
import type { WalletHolding } from '../schemas';
import CustomMoveMoney from './custom-move-money';
import CustomWalletButton from './custom-wallet-button';

type CustomWalletsViewProps = {
  wallets: WalletHolding[];
  filters: LogFilters & { month: string };
  today: string;
};

const getMostSaved = (wallets: WalletHolding[], fromId: string): string => {
  const others = wallets.filter(({ id }) => id !== fromId);
  const [most] = others.toSorted((a, b) => compareMoney(b.saved, a.saved));
  return most?.id ?? '';
};

const CustomWalletsView = ({ wallets, filters, today }: CustomWalletsViewProps) => {
  const picked = wallets.find(({ id }) => id === filters.wallet) ?? null;
  const fromWalletId = wallets[0]?.id ?? '';
  const canTransfer = wallets.length > 1;

  return (
    <div className="@container/page">
      <div className="grid grid-cols-1 gap-6 @4xl/page:h-[calc(100dvh-var(--spacing-header)-3rem)] @4xl/page:min-h-120 @4xl/page:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl/page:grid-rows-[minmax(0,1fr)]">
        <div className="flex min-h-0 min-w-0 flex-col gap-4">
          <CustomWalletsLead wallets={wallets} />
          <CustomWalletMap wallets={wallets} pickedId={picked?.id ?? null} />
          <div className="flex shrink-0 flex-col gap-2 pt-1 sm:flex-row sm:*:flex-1 @4xl/page:*:flex-none">
            {canTransfer ? (
              <CustomMoveMoney
                wallets={wallets}
                fromWalletId={fromWalletId}
                toWalletId={getMostSaved(wallets, fromWalletId)}
                today={today}
              />
            ) : null}
            <CustomWalletButton isPrimary={!canTransfer} />
          </div>
        </div>
        <CustomHistoryPanel
          filters={{ ...filters, wallet: picked?.id }}
          pickedWallet={picked ? { name: picked.name, icon: picked.icon } : null}
        />
      </div>
    </div>
  );
};

export default CustomWalletsView;

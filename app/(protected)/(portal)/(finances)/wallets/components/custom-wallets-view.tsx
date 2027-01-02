import CustomWalletMap from '../balances/components/custom-wallet-map';
import CustomWalletsLead from '../balances/components/custom-wallets-lead';
import CustomHistoryPanel from '../logs/components/custom-history-panel';
import type { LogFilters } from '../logs/schemas';
import type { WalletHolding } from '../schemas';
import CustomWalletButton from './custom-wallet-button';

type CustomWalletsViewProps = {
  wallets: WalletHolding[];
  filters: LogFilters & { month: string };
};

const CustomWalletsView = ({ wallets, filters }: CustomWalletsViewProps) => {
  const picked = wallets.find(({ id }) => id === filters.wallet) ?? null;

  return (
    <div className="@container/page">
      <div className="grid grid-cols-1 gap-6 @4xl/page:h-[calc(100dvh-var(--spacing-header)-3rem)] @4xl/page:min-h-120 @4xl/page:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl/page:grid-rows-[minmax(0,1fr)]">
        <div className="flex min-h-0 min-w-0 flex-col gap-4">
          <CustomWalletsLead wallets={wallets} />
          <CustomWalletMap wallets={wallets} pickedId={picked?.id ?? null} />
          <div className="flex shrink-0 flex-col gap-2 pt-1 sm:flex-row sm:*:flex-1 @4xl/page:*:flex-none">
            <CustomWalletButton isPrimary />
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

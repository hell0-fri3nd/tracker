import { listBudgets } from '@/app/(protected)/(portal)/(settings)/preferences/interface';

import type { WalletIcon } from '../../schemas';
import type { LogFilters } from '../schemas';
import CustomLogFilters from './custom-log-filters';
import CustomWalletFilterChip from './custom-wallet-filter-chip';

type CustomLogSearchProps = {
  filters: LogFilters & { month: string };
  pickedWallet: { name: string; icon: WalletIcon } | null;
};

const CustomLogSearch = async ({ filters, pickedWallet }: CustomLogSearchProps) => {
  const budgets = await listBudgets();

  return (
    <CustomLogFilters
      key={filters.q}
      search={filters.q}
      month={filters.month}
      budgetId={filters.budget ?? ''}
      walletId={pickedWallet ? (filters.wallet ?? '') : ''}
      budgets={budgets.map(({ id, name }) => ({ id, name }))}
    >
      {pickedWallet ? <CustomWalletFilterChip filters={filters} wallet={pickedWallet} /> : null}
    </CustomLogFilters>
  );
};

export default CustomLogSearch;

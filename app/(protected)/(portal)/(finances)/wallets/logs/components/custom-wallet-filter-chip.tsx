import Link from 'next/link';

import { X } from 'lucide-react';

import CustomIcon from '@/components/custom/custom-icon';
import { ROUTES } from '@/lib/routes';

import type { WalletIcon } from '../../schemas';
import type { LogFilters } from '../schemas';

type CustomWalletFilterChipProps = {
  filters: LogFilters & { month: string };
  wallet: { name: string; icon: WalletIcon };
};

const getClearedHref = ({ q, month, budget }: CustomWalletFilterChipProps['filters']): string => {
  const params = new URLSearchParams({ month });
  if (q) params.set('q', q);
  if (budget) params.set('budget', budget);
  return `${ROUTES.wallets}?${params.toString()}`;
};

const CustomWalletFilterChip = ({ filters, wallet }: CustomWalletFilterChipProps) => (
  <div className="flex">
    <Link
      href={getClearedHref(filters)}
      scroll={false}
      aria-label={`${wallet.name} only. Show all wallets`}
      className="flex min-h-12 items-center gap-2 rounded-xl border border-foreground pr-2 pl-3 text-base font-medium transition-colors hover:bg-muted motion-reduce:transition-none"
    >
      <CustomIcon name={wallet.icon} size={20} />
      {wallet.name} only
      <X aria-hidden="true" className="size-5 text-muted-foreground" />
    </Link>
  </div>
);

export default CustomWalletFilterChip;

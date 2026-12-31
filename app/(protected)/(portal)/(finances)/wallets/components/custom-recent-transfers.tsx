import type { LogEntry } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomCardList from '@/components/custom/custom-card-list';
import CustomSection from '@/components/custom/custom-section';
import { formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';

type CustomRecentTransfersProps = {
  transfers: LogEntry[];
};

const CustomRecentTransfers = ({ transfers }: CustomRecentTransfersProps) => (
  <CustomSection title="Recent transfers">
    <CustomCardList>
      {transfers.map(({ id, amount, datedOn, walletName, toWalletName }) => (
        <li key={id} className="flex min-h-14 items-center justify-between gap-4 px-4 py-1.5">
          <p className="flex min-w-0 flex-wrap items-baseline gap-x-3 text-base">
            <span className="min-w-0 wrap-anywhere">
              {walletName} to {toWalletName}
            </span>
            <span className="text-sm text-muted-foreground">{formatDay(datedOn)}</span>
          </p>
          <p className="shrink-0 text-base tabular-nums">{formatPeso(amount)}</p>
        </li>
      ))}
    </CustomCardList>
  </CustomSection>
);

export default CustomRecentTransfers;

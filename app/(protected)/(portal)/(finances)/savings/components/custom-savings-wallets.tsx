import Link from 'next/link';

import type { WalletHolding } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomIcon from '@/components/custom/custom-icon';
import CustomRow from '@/components/custom/custom-row';
import CustomSection from '@/components/custom/custom-section';
import { addMoney, formatPeso } from '@/lib/money';
import { ROUTES } from '@/lib/routes';

import CustomAllWallets from './custom-all-wallets';
import CustomWalletSplit from './custom-wallet-split';

type CustomSavingsWalletsProps = {
  wallets: WalletHolding[];
  shown?: number;
};

const renderRows = (wallets: WalletHolding[]) => (
  <ul className="[&>li:last-child]:border-b-0">
    {wallets.map(({ id, name, icon, saved }) => (
      <CustomRow
        key={id}
        icon={<CustomIcon name={icon} size={24} />}
        title={name}
        trailing={<span className="tabular-nums">{formatPeso(saved)}</span>}
        href={ROUTES.wallets}
      />
    ))}
  </ul>
);

const CustomSavingsWallets = ({ wallets, shown = 4 }: CustomSavingsWalletsProps) => {
  const total = addMoney(...wallets.map(({ saved }) => saved));
  const visible = wallets.slice(0, shown);

  return (
    <CustomSection
      title="Where it is kept"
      action={
        <Link
          href={ROUTES.wallets}
          className="flex min-h-12 items-center text-base underline underline-offset-4"
        >
          Add wallet
        </Link>
      }
    >
      {wallets.length === 0 ? (
        <div className="flex flex-col gap-1 rounded-2xl bg-card px-4 py-4">
          <p className="text-base font-medium">No savings wallet yet</p>
          <p className="text-sm text-muted-foreground">
            Add money to a goal, or transfer to Savings, and the wallet it goes to shows here.
          </p>
          <Link
            href={ROUTES.wallets}
            className="flex min-h-12 w-fit items-center text-base underline underline-offset-4"
          >
            Go to Wallets
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-1 rounded-2xl bg-card px-4 pt-4 pb-3">
          <CustomWalletSplit
            wallets={wallets.map(({ id, saved }) => ({ id, amount: saved }))}
            total={total}
          />
          {renderRows(visible)}
          {wallets.length > shown ? (
            <CustomAllWallets count={wallets.length}>{renderRows(wallets)}</CustomAllWallets>
          ) : null}
          <p className="text-sm text-muted-foreground">
            Wallets are labels you keep yourself. Nothing is connected.
          </p>
        </div>
      )}
    </CustomSection>
  );
};

export default CustomSavingsWallets;

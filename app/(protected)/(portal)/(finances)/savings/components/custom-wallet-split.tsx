import { compareMoney, percentOf } from '@/lib/money';

type CustomWalletSplitProps = {
  wallets: { id: string; amount: string }[];
  total: string;
};

const CustomWalletSplit = ({ wallets, total }: CustomWalletSplitProps) => {
  const parts = wallets.filter(({ amount }) => compareMoney(amount, '0') > 0);
  if (parts.length === 0) return null;

  return (
    <div aria-hidden="true" className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full">
      {parts.map(({ id, amount }) => (
        <span
          key={id}
          style={{ flexGrow: percentOf(amount, total, 2) }}
          className="block h-full min-w-1 basis-0 bg-brand first:rounded-l-full last:rounded-r-full"
        />
      ))}
    </div>
  );
};

export default CustomWalletSplit;

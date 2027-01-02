import { getShareClass } from '../../lib/share-class';
import type { WalletHolding } from '../../schemas';

type CustomWalletShareBarProps = {
  wallets: WalletHolding[];
};

const CustomWalletShareBar = ({ wallets }: CustomWalletShareBarProps) => {
  if (wallets.length < 2) return null;

  return (
    <div aria-hidden="true" className="flex h-2 shrink-0 gap-0.5 overflow-hidden rounded-full">
      {wallets.map((wallet, index) => (
        <span
          key={wallet.id}
          title={wallet.name}
          style={{ flexGrow: Number(wallet.balance) }}
          className={`basis-0 ${getShareClass(index)}`}
        />
      ))}
    </div>
  );
};

export default CustomWalletShareBar;

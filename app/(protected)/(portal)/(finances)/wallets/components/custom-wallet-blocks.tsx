import type { WalletBalance } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import { addMoney, compareMoney, percentOf } from '@/lib/money';
import { cn } from '@/lib/utils';

import CustomWalletBlock from './custom-wallet-block';

type CustomWalletBlocksProps = {
  wallets: WalletBalance[];
};

const ROOMY_PERCENT = 20;

const getGrow = (wallets: WalletBalance[]): number =>
  Math.round(wallets.reduce((sum, { balance }) => sum + Number(balance) * 100, 0));

const CustomWalletBlocks = ({ wallets }: CustomWalletBlocksProps) => {
  const filled = wallets.filter(({ balance }) => compareMoney(balance, '0') > 0);
  const hollow = wallets.filter(({ balance }) => compareMoney(balance, '0') <= 0);
  const total = addMoney(...filled.map(({ balance }) => balance));
  const [biggest, ...others] = filled;

  return (
    <div role="list" aria-label="Wallets, most money first" className="flex flex-col gap-3">
      {biggest ? (
        <div
          className={cn(
            'flex flex-col gap-1 overflow-hidden rounded-2xl md:flex-row',
            others.length > 0 ? 'min-h-104 md:min-h-96' : 'min-h-48',
          )}
        >
          <div
            role="listitem"
            style={{ flexGrow: getGrow([biggest]) }}
            className="flex min-w-0 basis-0 md:min-w-64"
          >
            <CustomWalletBlock wallet={biggest} size="biggest" />
          </div>
          {others.length > 0 ? (
            <div
              style={{ flexGrow: getGrow(others) }}
              className="flex min-w-0 basis-0 flex-col gap-1 md:min-w-64"
            >
              {others.map((wallet) => (
                <div
                  key={wallet.id}
                  role="listitem"
                  style={{ flexGrow: getGrow([wallet]) }}
                  className="flex min-w-0 basis-0"
                >
                  <CustomWalletBlock
                    wallet={wallet}
                    size={percentOf(wallet.balance, total) >= ROOMY_PERCENT ? 'roomy' : 'slim'}
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      {hollow.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {hollow.map((wallet) => (
            <div key={wallet.id} role="listitem" className="flex min-w-0">
              <CustomWalletBlock wallet={wallet} size="hollow" />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default CustomWalletBlocks;

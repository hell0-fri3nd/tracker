import type { WalletBalance } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import { addMoney, compareMoney, formatPeso } from '@/lib/money';

import CustomWalletButton from './custom-wallet-button';

type CustomIponNoteProps = {
  savings: WalletBalance[];
};

const getReason = (savings: WalletBalance[]): string => {
  const names = new Intl.ListFormat('en').format(savings.map(({ name }) => name));
  const isOne = savings.length === 1;
  const total = addMoney(...savings.map(({ balance }) => balance));
  const marked = `${names} ${isOne ? 'is a savings wallet' : 'are savings wallets'}`;
  const place = isOne ? 'it' : 'them';
  return compareMoney(total, '0') > 0
    ? `${marked}, so all ${formatPeso(total)} in ${place} counts as savings.`
    : `${marked}, so any money you put in ${place} counts as savings.`;
};

const CustomIponNote = ({ savings }: CustomIponNoteProps) => {
  if (savings.length === 0) {
    return (
      <p className="text-base text-muted-foreground">
        Do you keep savings in one of these wallets? Edit that wallet and turn on “Savings wallet”.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4">
      <p className="min-w-0 text-base wrap-anywhere">{getReason(savings)}</p>
      {savings.map((wallet) => (
        <CustomWalletButton key={wallet.id} wallet={wallet} isText />
      ))}
    </div>
  );
};

export default CustomIponNote;

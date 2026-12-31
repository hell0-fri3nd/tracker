'use client';

import { useState } from 'react';

import type { WalletBalance } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomCardList from '@/components/custom/custom-card-list';
import CustomCardRow from '@/components/custom/custom-card-row';
import CustomIcon from '@/components/custom/custom-icon';
import { compareMoney, formatPeso } from '@/lib/money';

import CustomSavingsMark from './custom-savings-mark';
import CustomWalletDialog from './custom-wallet-dialog';

type CustomWalletListProps = {
  wallets: WalletBalance[];
};

const CustomWalletList = ({ wallets }: CustomWalletListProps) => {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <CustomCardList>
      {wallets.map((wallet) => {
        const { id, name, icon, isSavings, balance } = wallet;
        const amount = formatPeso(balance);

        return (
          <li key={id}>
            <CustomCardRow
              label={`Edit ${name}${isSavings ? ', savings wallet' : ''}, ${amount}`}
              icon={<CustomIcon name={icon} size={24} />}
              name={name}
              detail={isSavings ? <CustomSavingsMark /> : null}
              trailing={
                <span
                  className={compareMoney(balance, '0') < 0 ? 'font-medium text-warning' : undefined}
                >
                  {amount}
                </span>
              }
              onClick={() => setOpenId(id)}
            />
            <CustomWalletDialog
              wallet={wallet}
              isOpen={openId === id}
              onOpenChange={(isOpen) => setOpenId(isOpen ? id : null)}
            />
          </li>
        );
      })}
    </CustomCardList>
  );
};

export default CustomWalletList;

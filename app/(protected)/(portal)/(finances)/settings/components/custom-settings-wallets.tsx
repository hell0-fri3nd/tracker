'use client';

import CustomSavingsMark from '@/app/(protected)/(portal)/(finances)/wallets/components/custom-savings-mark';
import CustomWalletDialog from '@/app/(protected)/(portal)/(finances)/wallets/components/custom-wallet-dialog';
import type { WalletBalance } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomCardList from '@/components/custom/custom-card-list';
import CustomCardRow from '@/components/custom/custom-card-row';
import CustomIcon from '@/components/custom/custom-icon';

import { useSettingsEdit } from '../lib/use-settings-edit';

type CustomSettingsWalletsProps = {
  wallets: WalletBalance[];
};

const CustomSettingsWallets = ({ wallets }: CustomSettingsWalletsProps) => {
  const { isEditing, itemId, open, close } = useSettingsEdit('wallet');

  return (
    <CustomCardList>
      {wallets.map((wallet) => (
        <li key={wallet.id}>
          <CustomCardRow
            label={`Edit ${wallet.name}${wallet.isSavings ? ', savings wallet' : ''}`}
            icon={<CustomIcon name={wallet.icon} size={24} />}
            name={wallet.name}
            detail={wallet.isSavings ? <CustomSavingsMark /> : null}
            onClick={() => open(wallet.id)}
          />
          <CustomWalletDialog
            wallet={wallet}
            isOpen={isEditing && itemId === wallet.id}
            onOpenChange={close}
          />
        </li>
      ))}
    </CustomCardList>
  );
};

export default CustomSettingsWallets;

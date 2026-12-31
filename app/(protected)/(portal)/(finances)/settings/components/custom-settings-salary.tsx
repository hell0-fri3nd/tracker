'use client';

import CustomIncomeForm from '@/app/(protected)/(portal)/(finances)/transactions/incomes/components/custom-income-form';
import type { Payday } from '@/app/(protected)/(portal)/(finances)/transactions/interface';
import CustomCardList from '@/components/custom/custom-card-list';
import CustomCardRow from '@/components/custom/custom-card-row';
import CustomDialog from '@/components/custom/custom-dialog';
import CustomIcon from '@/components/custom/custom-icon';
import type { WalletIconName } from '@/lib/icon-names';
import { formatPeso } from '@/lib/money';
import { formatOrdinal } from '@/lib/paydays';

import { useSettingsEdit } from '../lib/use-settings-edit';

type CustomSettingsSalaryProps = {
  paydays: Payday[];
  wallets: { id: string; name: string; icon: WalletIconName }[];
};

const CustomSettingsSalary = ({ paydays, wallets }: CustomSettingsSalaryProps) => {
  const { isEditing, itemId, open, close } = useSettingsEdit('salary');
  const editedId = itemId ?? paydays[0]?.id;

  return (
    <CustomCardList>
      {paydays.map((payday) => {
        const { id, day, takeHome, walletId, walletName } = payday;
        const ordinal = formatOrdinal(day ?? 1);

        return (
          <li key={id}>
            <CustomCardRow
              label={`Edit salary, every ${ordinal}, ${formatPeso(takeHome)} into ${walletName}`}
              icon={
                <CustomIcon
                  name={wallets.find((wallet) => wallet.id === walletId)?.icon ?? 'wallet'}
                  size={24}
                />
              }
              name={`Every ${ordinal}`}
              detail={`Into ${walletName}`}
              trailing={formatPeso(takeHome)}
              onClick={() => open(id)}
            />
            <CustomDialog
              open={isEditing && editedId === id}
              onOpenChange={close}
              title={`Salary every ${ordinal}`}
            >
              <CustomIncomeForm payday={payday} wallets={wallets} onDone={close} />
            </CustomDialog>
          </li>
        );
      })}
    </CustomCardList>
  );
};

export default CustomSettingsSalary;

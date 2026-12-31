'use client';

import type { PaydaySetup } from '@/app/(protected)/(portal)/(finances)/income/interface';
import CustomDialog from '@/components/custom/custom-dialog';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import { formatOrdinal } from '@/lib/paydays';
import { useSettingsEdit } from '@/lib/use-settings-edit';

import { NEW_PAYDAY_ID } from '../lib/new-payday';
import CustomPaydayForm from './custom-payday-form';

type CustomPaydayEditorProps = {
  setups: PaydaySetup[];
  wallets: PickerWallet[];
  today: string;
};

const CustomPaydayEditor = ({ setups, wallets, today }: CustomPaydayEditorProps) => {
  const { isEditing, itemId, close } = useSettingsEdit('salary');
  const isNew = itemId === NEW_PAYDAY_ID && setups.length <= 1;
  const setup = isNew ? undefined : (setups.find(({ id }) => id === itemId) ?? setups[0]);
  const isOpen = isEditing && (isNew || setup !== undefined);
  const title = setup ? `Payday every ${formatOrdinal(setup.day)}` : 'New payday';

  return (
    <CustomDialog
      open={isOpen}
      onOpenChange={(isNextOpen) => {
        if (!isNextOpen) close();
      }}
      title={title}
    >
      <CustomPaydayForm
        key={setup?.id ?? NEW_PAYDAY_ID}
        setup={setup}
        wallets={wallets}
        walletId={setups[0]?.walletId ?? wallets[0]?.id ?? ''}
        today={today}
        onDone={close}
      />
    </CustomDialog>
  );
};

export default CustomPaydayEditor;

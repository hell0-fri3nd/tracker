'use client';

import { toast } from 'sonner';

import CustomDialog from '@/components/custom/custom-dialog';
import { formatDay } from '@/lib/dates';
import { compareMoney, formatPeso } from '@/lib/money';

import type { WalletHolding } from '../schemas';
import CustomWalletForm, { type WalletDraft } from './custom-wallet-form';

const BLANK_WALLET: WalletDraft = {
  id: '',
  name: '',
  icon: 'landmark',
  openingBalance: '',
  note: '',
};

type CustomWalletDialogProps = {
  wallet?: WalletHolding;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

const toDraft = (wallet: WalletHolding): WalletDraft => ({
  id: wallet.id,
  name: wallet.name,
  icon: wallet.icon,
  openingBalance: '',
  note: wallet.note ?? '',
});

const CustomWalletDialog = ({ wallet, isOpen, onOpenChange }: CustomWalletDialogProps) => {
  const hasSaved = wallet ? compareMoney(wallet.saved, '0') > 0 : false;

  return (
    <CustomDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      title={wallet ? `Edit ${wallet.name}` : 'Add wallet'}
    >
      <div className="flex flex-col gap-6">
        {wallet && (hasSaved || wallet.upcoming) ? (
          <div className="flex flex-col gap-1 rounded-xl bg-muted px-4 py-3 text-base">
            {hasSaved ? (
              <p>
                Savings kept here:{' '}
                <span className="font-medium tabular-nums">{formatPeso(wallet.saved)}</span>
              </p>
            ) : null}
            {wallet.upcoming ? (
              <p className="text-muted-foreground">
                <span className="tabular-nums">{formatPeso(wallet.upcoming.amount)}</span> coming
                on {formatDay(wallet.upcoming.receivedOn)}
              </p>
            ) : null}
          </div>
        ) : null}
        <CustomWalletForm
          initial={wallet ? toDraft(wallet) : BLANK_WALLET}
          onSaved={({ name }) => {
            toast.success(wallet ? 'Wallet saved' : 'Wallet added', { description: name });
            onOpenChange(false);
          }}
        />
      </div>
    </CustomDialog>
  );
};

export default CustomWalletDialog;

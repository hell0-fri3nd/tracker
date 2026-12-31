'use client';

import { toast } from 'sonner';

import CustomDialog from '@/components/custom/custom-dialog';
import { compareMoney, trimAmount } from '@/lib/money';

import type { Wallet } from '../schemas';
import CustomWalletForm, { type WalletDraft } from './custom-wallet-form';

const BLANK_WALLET: WalletDraft = {
  id: '',
  name: '',
  icon: 'landmark',
  openingBalance: '',
  balance: '',
  isSavings: false,
};

type CustomWalletDialogProps = {
  wallet?: Pick<Wallet, 'id' | 'name' | 'icon' | 'isSavings'> & { balance: string };
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

const isBelowZero = (balance: string): boolean => compareMoney(balance, '0') < 0;

const CustomWalletDialog = ({ wallet, isOpen, onOpenChange }: CustomWalletDialogProps) => (
  <CustomDialog
    open={isOpen}
    onOpenChange={onOpenChange}
    title={wallet ? `Edit ${wallet.name}` : 'New wallet'}
  >
    <CustomWalletForm
      initial={
        wallet
          ? {
              id: wallet.id,
              name: wallet.name,
              icon: wallet.icon,
              isSavings: wallet.isSavings,
              openingBalance: '',
              balance: isBelowZero(wallet.balance) ? '' : trimAmount(wallet.balance),
            }
          : BLANK_WALLET
      }
      balanceHint={
        wallet && isBelowZero(wallet.balance)
          ? `${wallet.name} is below zero. Enter what is in ${wallet.name} now.`
          : undefined
      }
      onSaved={({ name }) => {
        toast.success(wallet ? `${name} updated` : `${name} added`);
        onOpenChange(false);
      }}
    />
  </CustomDialog>
);

export default CustomWalletDialog;

'use client';

import { useId, useState } from 'react';

import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomIcon from '@/components/custom/custom-icon';
import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextField from '@/components/custom/custom-text-field';
import { useDraftForm } from '@/lib/use-draft-form';

import { createWallet, editWallet } from '../actions';
import { findLogo, getKindIcon } from '../lib/find-logo';
import { getPlainIcon, type PlainWalletIcon } from '../lib/plain-icon';
import { createWalletSchema, editWalletSchema, type WalletIcon } from '../schemas';
import CustomIponSwitch from './custom-ipon-switch';

const KINDS = [
  { value: 'landmark', label: 'Bank' },
  { value: 'wallet', label: 'E-wallet' },
  { value: 'banknote', label: 'Cash' },
] as const satisfies { value: PlainWalletIcon; label: string }[];

export type WalletDraft = {
  id: string;
  name: string;
  icon: WalletIcon;
  openingBalance: string;
  balance: string;
  isSavings: boolean;
};

type CustomWalletFormProps = {
  initial: WalletDraft;
  balanceHint?: string;
  onSaved: (draft: WalletDraft) => void;
};

const CustomWalletForm = ({ initial, balanceHint, onSaved }: CustomWalletFormProps) => {
  const id = useId();
  const isNew = initial.id === '';
  const [chosenKind, setChosenKind] = useState(getPlainIcon(initial.icon));
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial,
    schema: isNew ? createWalletSchema : editWalletSchema,
    action: isNew ? createWallet : editWallet,
    onSaved,
  });
  const ownIcon = isNew ? findLogo(draft.name) : initial.icon;

  const handleName = (name: string) => {
    const logo = findLogo(name);
    const keepsIcon = !isNew || logo === ownIcon;
    change(keepsIcon ? { name } : { name, icon: logo ?? chosenKind });
  };

  const handleKind = (kind: PlainWalletIcon) => {
    setChosenKind(kind);
    change({ icon: getKindIcon(kind, ownIcon) });
  };

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomTextField
        id={`${id}-name`}
        label="Name"
        value={draft.name}
        error={errors.name}
        maxLength={60}
        placeholder="BPI, GCash, Piggy bank"
        onChange={handleName}
      />
      <CustomChoiceChips
        id={`${id}-kind`}
        legend="Wallet type"
        value={getPlainIcon(draft.icon)}
        options={KINDS.map((kind) => ({
          ...kind,
          icon: <CustomIcon name={getKindIcon(kind.value, ownIcon)} size={24} />,
        }))}
        error={errors.icon}
        onChange={handleKind}
      />
      {isNew ? (
        <CustomMoneyField
          id={`${id}-balance`}
          label="Current balance"
          value={draft.openingBalance}
          error={errors.openingBalance}
          onChange={(openingBalance) => change({ openingBalance })}
        />
      ) : (
        <CustomMoneyField
          id={`${id}-balance`}
          label="Current balance"
          value={draft.balance}
          error={errors.balance}
          hint={balanceHint}
          onChange={(balance) => change({ balance })}
        />
      )}
      <CustomIponSwitch
        id={`${id}-savings`}
        value={draft.isSavings}
        onChange={(isSavings) => change({ isSavings })}
      />
      <CustomSubmitButton label={isNew ? 'Add wallet' : 'Save changes'} isPending={isPending} />
    </form>
  );
};

export default CustomWalletForm;

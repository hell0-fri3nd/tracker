'use client';

import { useId, useState } from 'react';

import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomIcon from '@/components/custom/custom-icon';
import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomMoreDetails from '@/components/custom/custom-more-details';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextField from '@/components/custom/custom-text-field';
import { useDraftForm } from '@/lib/use-draft-form';

import { createWallet, updateWallet } from '../accounts/actions';
import { findLogo, getKindIcon } from '../lib/find-logo';
import { getPlainIcon, type PlainWalletIcon } from '../lib/plain-icon';
import { OTHER_PICK, type QuickPick } from '../lib/quick-picks';
import { addWalletSchema, updateWalletSchema, type WalletIcon } from '../schemas';
import CustomQuickPicks from './custom-quick-picks';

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
  note: string;
};

type CustomWalletFormProps = {
  initial: WalletDraft;
  onSaved: (draft: WalletDraft) => void;
};

const CustomWalletForm = ({ initial, onSaved }: CustomWalletFormProps) => {
  const id = useId();
  const isNew = initial.id === '';
  const [pickKey, setPickKey] = useState('');
  const [chosenKind, setChosenKind] = useState(getPlainIcon(initial.icon));
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial,
    schema: isNew ? addWalletSchema : updateWalletSchema,
    action: isNew ? createWallet : updateWallet,
    onSaved,
  });
  const ownIcon = isNew ? findLogo(draft.name) : initial.icon;

  const handlePick = (pick: QuickPick) => {
    setPickKey(pick.key);
    setChosenKind(getPlainIcon(pick.icon));
    change({ name: pick.key === OTHER_PICK ? '' : pick.name, icon: pick.icon });
  };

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
      {isNew ? <CustomQuickPicks id={`${id}-pick`} value={pickKey} onChange={handlePick} /> : null}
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
      ) : null}
      <CustomMoreDetails label="Note" preview={draft.note} hasError={Boolean(errors.note)}>
        <CustomTextField
          id={`${id}-note`}
          label="Note (optional)"
          value={draft.note}
          error={errors.note}
          maxLength={200}
          placeholder="Joint account, for bills"
          onChange={(note) => change({ note })}
        />
      </CustomMoreDetails>
      <CustomSubmitButton label={isNew ? 'Add wallet' : 'Save wallet'} isPending={isPending} />
    </form>
  );
};

export default CustomWalletForm;

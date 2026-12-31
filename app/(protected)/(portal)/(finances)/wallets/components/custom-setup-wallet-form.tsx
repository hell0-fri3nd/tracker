'use client';

import { useId, useState } from 'react';

import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomIcon from '@/components/custom/custom-icon';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextField from '@/components/custom/custom-text-field';
import { useStepForm } from '@/lib/use-step-form';

import { createWalletSchema, type WalletIcon } from '../schemas';

const KINDS = [
  { value: 'landmark', label: 'Bank' },
  { value: 'wallet', label: 'E-wallet' },
  { value: 'banknote', label: 'Cash' },
] as const satisfies { value: WalletIcon; label: string }[];

const createOwnWalletSchema = (takenNames: string[]) =>
  createWalletSchema.pick({ name: true, icon: true }).refine(
    ({ name }) => !takenNames.some((taken) => taken.toLowerCase() === name.toLowerCase()),
    { path: ['name'], message: 'This wallet is already in the list' },
  );

type OwnWallet = { name: string; icon: WalletIcon };

type CustomSetupWalletFormProps = {
  takenNames: string[];
  onAdd: (wallet: OwnWallet) => void;
};

const CustomSetupWalletForm = ({ takenNames, onAdd }: CustomSetupWalletFormProps) => {
  const id = useId();
  const [draft, setDraft] = useState<OwnWallet>({ name: '', icon: 'landmark' });
  const { errors, handleSubmit } = useStepForm({
    schema: createOwnWalletSchema(takenNames),
    value: draft,
    onComplete: () => onAdd({ ...draft, name: draft.name.trim() }),
  });

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomTextField
        id={`${id}-name`}
        label="Name"
        value={draft.name}
        error={errors.name}
        maxLength={60}
        placeholder="UnionBank, Piggy bank"
        onChange={(name) => setDraft({ ...draft, name })}
      />
      <CustomChoiceChips
        id={`${id}-kind`}
        legend="Wallet type"
        value={draft.icon}
        options={KINDS.map((kind) => ({ ...kind, icon: <CustomIcon name={kind.value} size={20} /> }))}
        error={errors.icon}
        onChange={(icon) => setDraft({ ...draft, icon })}
      />
      <CustomSubmitButton label="Add wallet" isPending={false} />
    </form>
  );
};

export default CustomSetupWalletForm;

'use client';

import { type ReactNode, useId, useRef, useState } from 'react';

import { Plus } from 'lucide-react';
import { toast } from 'sonner';

import CustomDialog from '@/components/custom/custom-dialog';
import { createId } from '@/lib/id';
import { useStepForm } from '@/lib/use-step-form';
import { cn } from '@/lib/utils';
import { type SetupWalletDraft, useOnboardingStore } from '@/stores/onboarding-store';

import { setupWalletsSchema } from '../schemas';
import CustomSetupWalletForm from './custom-setup-wallet-form';
import CustomSetupWalletTile from './custom-setup-wallet-tile';
import { SETUP_TILE_CLASSES } from './setup-tile-classes';

type CustomWalletsStepProps = {
  serverErrors?: Record<string, string>;
  onComplete: () => void;
  children: ReactNode;
};

const CustomWalletsStep = ({ serverErrors, onComplete, children }: CustomWalletsStepProps) => {
  const errorId = useId();
  const addRef = useRef<HTMLButtonElement>(null);
  const [isAdding, setIsAdding] = useState(false);
  const wallets = useOnboardingStore((state) => state.wallets);
  const updateDraft = useOnboardingStore((state) => state.updateDraft);
  const picked = wallets.filter(({ isPicked }) => isPicked);
  const { errors, handleSubmit } = useStepForm({
    schema: setupWalletsSchema,
    value: picked,
    serverErrors,
    onComplete,
  });
  const error = errors[''] ?? Object.values(errors)[0];
  const hasWalletError = (wallet: SetupWalletDraft) => {
    const position = picked.indexOf(wallet);
    return Object.keys(errors).some((path) => path === '' || path.startsWith(`${position}.`));
  };
  const hasOwn = wallets.some(({ isOwn }) => isOwn);

  const addWallet = (wallet: SetupWalletDraft) =>
    updateDraft({ wallets: [...useOnboardingStore.getState().wallets, wallet] });

  const handleAdd = ({ name, icon }: Pick<SetupWalletDraft, 'name' | 'icon'>) => {
    addWallet({
      key: createId(),
      name,
      icon,
      openingBalance: '0',
      isSavings: false,
      isPicked: true,
      isOwn: true,
    });
    setIsAdding(false);
  };

  const handleToggle = (wallet: SetupWalletDraft) => {
    if (!wallet.isOwn) {
      updateDraft({
        wallets: wallets.map((other) =>
          other.key === wallet.key ? { ...other, isPicked: !other.isPicked } : other,
        ),
      });
      return;
    }
    updateDraft({ wallets: wallets.filter(({ key }) => key !== wallet.key) });
    addRef.current?.focus();
    toast.info(`${wallet.name} removed`, {
      action: { label: 'Undo', onClick: () => addWallet(wallet) },
    });
  };

  return (
    <>
      <form noValidate className="flex flex-1 flex-col gap-3" onSubmit={handleSubmit}>
        <fieldset className={cn(
            'grid grid-cols-3 gap-2 md:grid-cols-4 md:gap-3',
            hasOwn ? 'md:auto-rows-[minmax(7rem,auto)]' : 'md:auto-rows-[minmax(8rem,auto)]',
          )}
        >
          <legend className="sr-only">Wallets you use</legend>
          {wallets.map((wallet) => (
            <CustomSetupWalletTile
              key={wallet.key}
              wallet={wallet}
              errorId={hasWalletError(wallet) ? errorId : undefined}
              onToggle={() => handleToggle(wallet)}
            />
          ))}
          <button
            ref={addRef}
            type="button"
            aria-haspopup="dialog"
            className={cn(SETUP_TILE_CLASSES, 'border-dashed border-input hover:bg-muted')}
            onClick={() => setIsAdding(true)}
          >
            <span aria-hidden="true" className="flex h-13 items-center">
              <Plus className="size-9" />
            </span>
            Add your own
          </button>
        </fieldset>
        {error ? (
          <p id={errorId} role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {children}
      </form>
      <CustomDialog open={isAdding} onOpenChange={setIsAdding} title="Add your own wallet">
        <CustomSetupWalletForm takenNames={wallets.map(({ name }) => name)} onAdd={handleAdd} />
      </CustomDialog>
    </>
  );
};

export default CustomWalletsStep;

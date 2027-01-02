'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomNewItemButton from '@/components/custom/custom-new-item-button';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';

import { createCategory } from '../actions';
import { type BudgetShare, createCategoryDraft } from '../lib/category-draft';
import type { CategoryKind } from '../schemas';
import CustomItemForm, { type ItemFormMode } from './custom-item-form';

type CustomNewItemProps = {
  budgetId: string;
  mode: ItemFormMode;
  kind?: CategoryKind;
  label: string;
  title: string;
  share?: BudgetShare;
  wallets: PickerWallet[];
  walletId: string;
};

const CustomNewItem = ({
  budgetId,
  mode,
  kind = 'regular',
  label,
  title,
  share,
  wallets,
  walletId,
}: CustomNewItemProps) => {
  const fieldId = useId();

  return (
    <CustomNewItemButton
      label={label}
      title={title}
      initialFocusId={`${fieldId}-name`}
      renderForm={(close) => (
        <CustomItemForm
          fieldId={fieldId}
          mode={mode}
          initial={createCategoryDraft(budgetId, walletId, kind)}
          wallets={wallets}
          action={createCategory}
          submitLabel={`Save ${mode === 'debt' ? 'debt' : 'category'}`}
          share={share}
          onSaved={({ name }) => {
            toast.success(`${name} added`);
            close();
          }}
        />
      )}
    />
  );
};

export default CustomNewItem;

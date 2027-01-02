'use client';

import { type ReactNode, useId, useState } from 'react';

import CustomItemDialog from '@/components/custom/custom-item-dialog';
import CustomItemProgress from '@/components/custom/custom-item-progress';
import CustomItemRow from '@/components/custom/custom-item-row';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import type { ItemView } from '@/lib/budget-items';

import CustomItemForm, { type ItemFormMode } from '../categories/components/custom-item-form';
import { type BudgetShare, REPEAT_COPY, toCategoryDraft } from '../categories/lib/category-draft';
import { removeCategory, updateCategory } from '../pay-periods/actions';
import type { CategoryUsage } from '../pay-periods/schemas';

type CustomCategoryItemProps = {
  category: CategoryUsage;
  mode: ItemFormMode;
  view: ItemView;
  leading?: ReactNode;
  action?: ReactNode;
  extra?: ReactNode;
  share?: BudgetShare;
  wallets: PickerWallet[];
};

const CustomCategoryItem = ({
  category,
  mode,
  view,
  leading,
  action,
  extra,
  share,
  wallets,
}: CustomCategoryItemProps) => {
  const fieldId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const noun = mode === 'debt' ? 'debt' : 'category';

  return (
    <>
      <CustomItemRow
        name={category.name}
        openLabel={`Edit ${category.name}`}
        leading={leading}
        action={action}
        onOpen={() => setIsOpen(true)}
        {...view}
        detail={view.detail ?? (category.isEveryPayday ? undefined : REPEAT_COPY.once.label)}
      />
      <CustomItemDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        id={category.id}
        name={category.name}
        noun={noun}
        hasLogs={category.logCount > 0}
        progress={
          <>
            <CustomItemProgress item={category} />
            {extra}
          </>
        }
        updateAction={updateCategory}
        removeAction={removeCategory}
        renderForm={({ action: saveAction, secondaryAction, onSaved }) => (
          <CustomItemForm
            fieldId={fieldId}
            mode={mode}
            initial={toCategoryDraft(category)}
            wallets={wallets}
            action={saveAction}
            submitLabel="Save changes"
            share={share}
            secondaryAction={secondaryAction}
            onSaved={({ name }) => onSaved(name)}
          />
        )}
      />
    </>
  );
};

export default CustomCategoryItem;

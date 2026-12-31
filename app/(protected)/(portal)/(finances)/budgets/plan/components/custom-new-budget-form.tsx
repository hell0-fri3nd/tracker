'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomTextField from '@/components/custom/custom-text-field';
import { useDraftForm } from '@/lib/use-draft-form';

import CustomIconPicker from '../../components/custom-icon-picker';
import { createBudget } from '../actions';
import { type CreateBudget, createBudgetSchema } from '../schemas';

const BLANK_BUDGET: CreateBudget = { name: '', icon: 'gift' };

type CustomNewBudgetFormProps = {
  onDone: () => void;
};

const CustomNewBudgetForm = ({ onDone }: CustomNewBudgetFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: BLANK_BUDGET,
    schema: createBudgetSchema,
    action: createBudget,
    onSaved: ({ name }) => {
      toast.success(`${name} added at 0%`, { description: 'Enter a percentage, then save.' });
      onDone();
    },
  });

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomTextField
        id={`${id}-name`}
        label="Name"
        value={draft.name}
        error={errors.name}
        maxLength={60}
        onChange={(name) => change({ name })}
      />
      <CustomIconPicker
        id={`${id}-icon`}
        value={draft.icon}
        onChange={(icon) => change({ icon })}
      />
      <CustomSubmitButton label="Add budget" isPending={isPending} />
    </form>
  );
};

export default CustomNewBudgetForm;

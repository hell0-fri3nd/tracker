'use client';

import { type FormEvent, useState } from 'react';

import CustomChoiceChips from '@/components/custom/custom-choice-chips';
import CustomMoneyField from '@/components/custom/custom-money-field';
import CustomTextField from '@/components/custom/custom-text-field';
import { Button } from '@/components/ui/button';
import { focusFirstInvalid, getFieldErrors } from '@/lib/form';
import { moneySchema, trimAmount } from '@/lib/money';

import { BUDGET_CHOICES, BUDGET_LABELS, PROPOSAL_LABELS } from '../lib/proposal-labels';
import { type Budget, type Proposal, readyProposalSchema } from '../schemas';
import { useChatStore } from '../store';

type CustomProposalEditorProps = {
  proposal: Proposal;
  onDone: () => void;
};

const CustomProposalEditor = ({ proposal, onDone }: CustomProposalEditorProps) => {
  const editProposal = useChatStore((state) => state.editProposal);
  const [name, setName] = useState(proposal.name);
  const [amount, setAmount] = useState(proposal.amount === null ? '' : trimAmount(proposal.amount));
  const [budget, setBudget] = useState<Budget | ''>(
    proposal.kind === 'debt' ? '' : (proposal.budget ?? ''),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const labels = PROPOSAL_LABELS[proposal.kind];
  const choices: readonly Budget[] = BUDGET_CHOICES[proposal.kind];
  const idPrefix = `edit-${proposal.id}`;

  const clearError = (field: string) =>
    setErrors((current) => (field in current ? { ...current, [field]: '' } : current));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const money = moneySchema.safeParse(amount);
    const candidate = {
      ...proposal,
      name,
      amount: money.success ? money.data : null,
      budget: budget === '' ? null : budget,
    };
    const ready = readyProposalSchema.safeParse(candidate);
    const nextErrors: Record<string, string> = ready.success ? {} : getFieldErrors(ready.error);
    if (!money.success) nextErrors.amount = money.error.issues[0]?.message ?? 'Enter an amount';

    if (!ready.success || !money.success) {
      setErrors(nextErrors);
      focusFirstInvalid(form);
      return;
    }
    editProposal(ready.data);
    onDone();
  };

  return (
    <form
      aria-label={`Edit ${labels.draft.toLowerCase()} draft`}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-2xl border border-foreground bg-card p-4"
    >
      <p className="text-sm text-muted-foreground">Editing the draft. Nothing is saved yet.</p>
      <CustomTextField
        id={`${idPrefix}-name`}
        label="Name"
        value={name}
        maxLength={60}
        error={errors.name}
        onChange={(value) => {
          setName(value);
          clearError('name');
        }}
      />
      <CustomMoneyField
        id={`${idPrefix}-amount`}
        label={labels.amount}
        value={amount}
        error={errors.amount}
        onChange={(value) => {
          setAmount(value);
          clearError('amount');
        }}
      />
      {choices.length > 0 ? (
        <CustomChoiceChips
          id={`${idPrefix}-budget`}
          legend="Budget"
          value={budget}
          error={errors.budget}
          options={choices.map((choice) => ({ value: choice, label: BUDGET_LABELS[choice] }))}
          onChange={(value) => {
            setBudget(value);
            clearError('budget');
          }}
        />
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        <Button type="submit" className="min-h-12 px-4 text-base">
          Use these details
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-12 border-input px-4 text-base"
          onClick={onDone}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default CustomProposalEditor;

'use client';

import { CircleDashed } from 'lucide-react';

import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/money';

import { BUDGET_LABELS, PROPOSAL_LABELS } from '../lib/proposal-labels';
import { type Proposal, readyProposalSchema } from '../schemas';

type CustomProposalDraftProps = {
  proposal: Proposal;
  wallet: PickerWallet | null;
  needsWallet: boolean;
  isSaving: boolean;
  onSave: () => void;
  onEdit: () => void;
  onDismiss: () => void;
};

const getBudgetLine = (proposal: Proposal): string | null => {
  if (proposal.kind === 'debt') return null;
  if (proposal.budget === null) return 'No budget yet';
  return `From ${BUDGET_LABELS[proposal.budget]}`;
};

const getMissing = (proposal: Proposal, isWalletMissing: boolean): string | null => {
  const ready = readyProposalSchema.safeParse(proposal);
  if (!ready.success) return ready.error.issues[0]?.message ?? 'Add the missing details';
  return isWalletMissing ? 'Choose a wallet' : null;
};

const CustomProposalDraft = ({
  proposal,
  wallet,
  needsWallet,
  isSaving,
  onSave,
  onEdit,
  onDismiss,
}: CustomProposalDraftProps) => {
  const labels = PROPOSAL_LABELS[proposal.kind];
  const missing = getMissing(proposal, needsWallet && !wallet);
  const budgetLine = getBudgetLine(proposal);
  const titleId = `proposal-${proposal.id}`;
  const reasonId = `proposal-${proposal.id}-reason`;

  return (
    <article aria-labelledby={titleId} className="@container rounded-2xl border border-input bg-card">
      <div className="flex flex-col gap-3 px-4 pt-4 pb-5">
        <p className="text-sm text-muted-foreground">{labels.draft} draft, not saved yet</p>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1">
          <h3 id={titleId} className="min-w-0 text-lg font-medium wrap-anywhere">
            {proposal.name === '' ? (
              <span className="text-muted-foreground">No name yet</span>
            ) : (
              proposal.name
            )}
          </h3>
          <p className="text-total font-medium tabular-nums">
            {proposal.amount === null ? (
              <span className="text-muted-foreground">₱ –</span>
            ) : (
              formatPeso(proposal.amount)
            )}
          </p>
          {budgetLine ? (
            <p className="col-span-2 flex items-center gap-2 text-base text-muted-foreground">
              {proposal.kind !== 'debt' && proposal.budget === null ? (
                <CircleDashed aria-hidden="true" className="size-4 shrink-0" />
              ) : null}
              {budgetLine}
            </p>
          ) : null}
          {wallet ? (
            <p className="col-span-2 text-base text-muted-foreground wrap-anywhere">
              Paid with {wallet.name}
            </p>
          ) : null}
        </div>
      </div>
      <div aria-hidden="true" className="mx-4 border-t-2 border-dashed border-border" />
      <div className="flex flex-col gap-3 p-4">
        {missing ? (
          <p id={reasonId} className="text-sm text-muted-foreground">
            {missing} with Edit, then save.
          </p>
        ) : null}
        <div className="grid grid-cols-2 gap-2 @sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <Button
            disabled={missing !== null || isSaving}
            aria-describedby={missing ? reasonId : undefined}
            className="col-span-2 min-h-12 px-4 text-base @sm:col-span-1"
            onClick={onSave}
          >
            {isSaving ? 'Saving…' : labels.save}
          </Button>
          <Button
            variant="outline"
            disabled={isSaving}
            className="min-h-12 border-input px-4 text-base"
            onClick={onEdit}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            disabled={isSaving}
            className="min-h-12 px-3 text-base"
            onClick={onDismiss}
          >
            Not now
          </Button>
        </div>
      </div>
    </article>
  );
};

export default CustomProposalDraft;

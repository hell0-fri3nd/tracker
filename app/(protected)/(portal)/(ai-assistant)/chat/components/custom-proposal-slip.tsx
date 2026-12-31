'use client';

import { useState } from 'react';

import { toast } from 'sonner';

import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import type { Action } from '@/lib/action-result';
import { useRunAction } from '@/lib/use-run-action';

import { PROPOSAL_LABELS } from '../lib/proposal-labels';
import { readyProposalSchema } from '../schemas';
import { type ProposalEntry, useChatStore } from '../store';
import CustomProposalDone from './custom-proposal-done';
import CustomProposalDraft from './custom-proposal-draft';
import CustomProposalEditor from './custom-proposal-editor';

type CustomProposalSlipProps = {
  entry: ProposalEntry;
  saveAction: Action;
  wallets: PickerWallet[];
};

const CustomProposalSlip = ({ entry, saveAction, wallets }: CustomProposalSlipProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const { isPending, run } = useRunAction();
  const setProposalStatus = useChatStore((state) => state.setProposalStatus);
  const { proposal, status } = entry;
  const labels = PROPOSAL_LABELS[proposal.kind];
  const needsWallet = proposal.kind === 'expense';
  const walletId = entry.walletId ?? (wallets.length === 1 ? wallets[0].id : null);
  const wallet = wallets.find(({ id }) => id === walletId) ?? null;

  const handleSave = () => {
    const ready = readyProposalSchema.safeParse(proposal);
    if (!ready.success) return;
    if (needsWallet && !wallet) return;
    const input = needsWallet ? { ...ready.data, walletId: wallet?.id } : ready.data;
    run(saveAction, input, () => {
      setProposalStatus(proposal.id, 'saved');
      toast.success(labels.saved, { description: 'It now counts in your budget.' });
    });
  };

  if (status !== 'open') {
    return (
      <CustomProposalDone
        proposal={proposal}
        status={status}
        onShowAgain={() => setProposalStatus(proposal.id, 'open')}
      />
    );
  }

  if (isEditing) {
    return (
      <CustomProposalEditor
        proposal={proposal}
        wallets={wallets}
        walletId={wallet?.id ?? ''}
        onDone={() => setIsEditing(false)}
      />
    );
  }

  return (
    <CustomProposalDraft
      proposal={proposal}
      wallet={wallet}
      needsWallet={needsWallet}
      isSaving={isPending}
      onSave={handleSave}
      onEdit={() => setIsEditing(true)}
      onDismiss={() => setProposalStatus(proposal.id, 'dismissed')}
    />
  );
};

export default CustomProposalSlip;

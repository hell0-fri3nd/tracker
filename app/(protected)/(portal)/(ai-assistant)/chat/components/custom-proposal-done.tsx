'use client';

import { CircleCheck, CircleSlash } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { formatPeso } from '@/lib/money';

import { PROPOSAL_LABELS } from '../lib/proposal-labels';
import type { Proposal } from '../schemas';

type CustomProposalDoneProps = {
  proposal: Proposal;
  status: 'saved' | 'dismissed';
  onShowAgain: () => void;
};

const getSummary = (proposal: Proposal): string => {
  const amount = proposal.amount === null ? '' : ` ${formatPeso(proposal.amount)}`;
  return `${proposal.name}${amount}`.trim();
};

const CustomProposalDone = ({ proposal, status, onShowAgain }: CustomProposalDoneProps) => {
  const summary = getSummary(proposal);

  if (status === 'saved') {
    return (
      <p className="flex min-h-12 items-center gap-2 rounded-2xl bg-success-surface px-4 text-base text-success">
        <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
        <span className="min-w-0 wrap-anywhere">
          {PROPOSAL_LABELS[proposal.kind].saved}
          {summary === '' ? '' : `: ${summary}`}
        </span>
      </p>
    );
  }

  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 rounded-2xl border border-dashed border-border pl-4">
      <p className="flex min-w-0 items-center gap-2 text-base text-muted-foreground">
        <CircleSlash aria-hidden="true" className="size-5 shrink-0" />
        <span className="min-w-0 wrap-anywhere">
          Not saved{summary === '' ? '' : `: ${summary}`}
        </span>
      </p>
      <Button variant="ghost" className="min-h-12 px-4 text-base" onClick={onShowAgain}>
        Show draft again
      </Button>
    </div>
  );
};

export default CustomProposalDone;

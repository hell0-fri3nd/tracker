import type { Action } from '@/lib/action-result';

import { saveProposalNotWired } from '../actions';
import type { ProposalKind } from '../schemas';

export type ProposalSaveActions = Record<ProposalKind, Action>;

export const NOT_WIRED_SAVE_ACTIONS: ProposalSaveActions = {
  expense: saveProposalNotWired,
  goal: saveProposalNotWired,
  debt: saveProposalNotWired,
};

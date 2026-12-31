import type { Action } from '@/lib/action-result';

import { saveDebtProposal, saveExpenseProposal, saveGoalProposal } from '../actions';
import type { ProposalKind } from '../schemas';

export type ProposalSaveActions = Record<ProposalKind, Action>;

export const SAVE_ACTIONS: ProposalSaveActions = {
  expense: saveExpenseProposal,
  goal: saveGoalProposal,
  debt: saveDebtProposal,
};

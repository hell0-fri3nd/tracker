import { create } from 'zustand';

import { createId } from '@/lib/id';

import type { KallenReply, Proposal } from './schemas';

export type ProposalStatus = 'open' | 'saved' | 'dismissed';

export type ProposalEntry = { proposal: Proposal; status: ProposalStatus; walletId: string | null };

export type ChatMessage =
  | { id: string; from: 'you'; text: string; imageName: string | null }
  | { id: string; from: 'kallen'; text: string; isStub: boolean; proposalIds: string[] };

type ChatStore = {
  messages: ChatMessage[];
  proposals: Record<string, ProposalEntry>;
  addYours: (text: string, imageName: string | null) => void;
  addReply: (reply: KallenReply) => void;
  editProposal: (proposal: Proposal, walletId: string | null) => void;
  setProposalStatus: (id: string, status: ProposalStatus) => void;
  clear: () => void;
};

export const useChatStore = create<ChatStore>()((set) => ({
  messages: [],
  proposals: {},

  addYours: (text, imageName) =>
    set((state) => ({
      messages: [...state.messages, { id: createId(), from: 'you', text, imageName }],
    })),

  addReply: ({ text, isStub, proposals }) =>
    set((state) => ({
      messages: [
        ...state.messages,
        { id: createId(), from: 'kallen', text, isStub, proposalIds: proposals.map(({ id }) => id) },
      ],
      proposals: {
        ...state.proposals,
        ...Object.fromEntries(
          proposals.map((proposal) => [
            proposal.id,
            { proposal, status: 'open' as const, walletId: null },
          ]),
        ),
      },
    })),

  editProposal: (proposal, walletId) =>
    set((state) => ({
      proposals: { ...state.proposals, [proposal.id]: { proposal, status: 'open', walletId } },
    })),

  setProposalStatus: (id, status) =>
    set((state) => {
      const entry = state.proposals[id];
      if (!entry) return state;
      return { proposals: { ...state.proposals, [id]: { ...entry, status } } };
    }),

  clear: () => set({ messages: [], proposals: {} }),
}));

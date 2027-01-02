import { z } from 'zod';

import { nameSchema } from '@/lib/form';
import { amountSchema } from '@/lib/money';

export const BUDGETS = ['offering', 'savings', 'expenses', 'wants', 'debts'] as const;

export const budgetSchema = z.enum(BUDGETS);

export type Budget = z.infer<typeof budgetSchema>;

export const goalBudgetSchema = z.enum(['savings', 'wants']);

const CHOOSE_BUDGET = 'Choose a budget';
const ENTER_AMOUNT = 'Enter an amount above ₱0';

const draftFields = {
  id: z.string().min(1),
  name: z.string().trim().max(60),
  amount: amountSchema.nullable(),
};

export const proposalSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('expense'), ...draftFields, budget: budgetSchema.nullable() }),
  z.object({ kind: z.literal('goal'), ...draftFields, budget: goalBudgetSchema.nullable() }),
  z.object({ kind: z.literal('debt'), ...draftFields }),
]);

export type Proposal = z.infer<typeof proposalSchema>;

export type ProposalKind = Proposal['kind'];

const readyFields = {
  id: z.string().min(1),
  name: nameSchema,
  amount: amountSchema.refine((amount) => !amount.startsWith('-') && amount !== '0.00', ENTER_AMOUNT),
};

export const readyExpenseSchema = z.object({
  kind: z.literal('expense'),
  ...readyFields,
  budget: budgetSchema.nullable().refine((budget) => budget !== null, CHOOSE_BUDGET),
});

export const readyGoalSchema = z.object({
  kind: z.literal('goal'),
  ...readyFields,
  budget: goalBudgetSchema.nullable().refine((budget) => budget !== null, CHOOSE_BUDGET),
});

export const readyDebtSchema = z.object({ kind: z.literal('debt'), ...readyFields });

export const readyProposalSchema = z.discriminatedUnion('kind', [
  readyExpenseSchema,
  readyGoalSchema,
  readyDebtSchema,
]);

export const saveGoalSchema = readyGoalSchema.extend({ walletId: z.uuid('Choose a wallet') });

export const saveDebtSchema = readyDebtSchema.extend({ walletId: z.uuid('Choose a wallet') });

export type ReadyProposal = z.infer<typeof readyProposalSchema>;

export const kallenReplySchema = z.object({
  text: z.string().trim().min(1).max(2000),
  proposals: z.array(proposalSchema).max(10),
  isStub: z.boolean(),
});

export type KallenReply = z.infer<typeof kallenReplySchema>;

export const MAX_IMAGE_MB = 4;

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'] as const;

const NOT_AN_IMAGE = 'Send a photo or screenshot. PDFs, links and other files are not read.';

export const imageSchema = z
  .file(NOT_AN_IMAGE)
  .mime([...IMAGE_TYPES], NOT_AN_IMAGE)
  .max(MAX_IMAGE_MB * 1024 * 1024, `Use an image under ${MAX_IMAGE_MB} MB, or take a closer photo`);

export const MAX_MESSAGE_LENGTH = 1000;

export const askSchema = z
  .object({
    text: z
      .string()
      .trim()
      .max(MAX_MESSAGE_LENGTH, `Use ${MAX_MESSAGE_LENGTH.toLocaleString('en-PH')} characters or fewer`),
    image: imageSchema.nullable(),
  })
  .refine((ask) => ask.text !== '' || ask.image !== null, {
    message: 'Type a message or add an image',
    path: ['text'],
  });

export type AskKallen = z.infer<typeof askSchema>;

export type KallenQuestion = AskKallen & { isScoldingOn: boolean };

export type AskResult = { ok: true; reply: KallenReply } | { ok: false; error: string };

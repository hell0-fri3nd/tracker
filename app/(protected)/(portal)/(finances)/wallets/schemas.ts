import { z } from 'zod';

import { dateSchema } from '@/lib/dates';
import { nameSchema } from '@/lib/form';
import { WALLET_ICON_NAMES } from '@/lib/icon-names';
import { amountSchema, amountTextSchema, moneyOrZeroSchema } from '@/lib/money';

export const walletIconSchema = z.enum(WALLET_ICON_NAMES, 'Choose a wallet type');

export type WalletIcon = z.infer<typeof walletIconSchema>;

export const walletSchema = z.object({
  id: z.uuid(),
  name: nameSchema,
  kind: z.enum(['bank', 'wallet']),
  icon: walletIconSchema,
  openingBalance: amountSchema,
  openedOn: dateSchema,
  isSavings: z.boolean(),
});

export type Wallet = z.infer<typeof walletSchema>;

export const createWalletSchema = z.object({
  name: nameSchema,
  icon: walletIconSchema,
  openingBalance: moneyOrZeroSchema,
  isSavings: z.boolean(),
});

export type CreateWallet = z.infer<typeof createWalletSchema>;

const MAX_WALLETS = 20;

const isUnique = (values: string[]): boolean => new Set(values).size === values.length;

export const setupWalletsSchema = z
  .array(createWalletSchema.extend({ key: z.string().min(1).max(40) }))
  .min(1, 'Choose at least one wallet')
  .max(MAX_WALLETS, `Choose ${MAX_WALLETS} wallets or fewer`)
  .refine(
    (wallets) =>
      isUnique(wallets.map(({ name }) => name.toLowerCase())) &&
      isUnique(wallets.map(({ key }) => key)),
    'Two wallets have the same name. Remove one of them',
  );

export const updateWalletSchema = createWalletSchema
  .omit({ openingBalance: true })
  .extend({ id: z.uuid() });

export type UpdateWallet = z.infer<typeof updateWalletSchema>;

const balanceOrBlankSchema = amountTextSchema.transform((value, ctx) => {
  if (value === '') return '';
  const parsed = moneyOrZeroSchema.safeParse(value);
  if (parsed.success) return parsed.data;
  ctx.addIssue({ code: 'custom', message: parsed.error.issues[0]?.message ?? 'Enter an amount' });
  return z.NEVER;
});

export const editWalletSchema = updateWalletSchema.extend({ balance: balanceOrBlankSchema });

export type EditWallet = z.infer<typeof editWalletSchema>;

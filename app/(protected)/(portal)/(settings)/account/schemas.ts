import { z } from 'zod';

export type Profile = { name: string; email: string };

export type DataCounts = {
  wallets: number;
  paydays: number;
  categories: number;
  transactions: number;
};

export const deleteAccountSchema = z.object({ isConfirmed: z.literal(true) });

export type DeleteAccount = z.infer<typeof deleteAccountSchema>;

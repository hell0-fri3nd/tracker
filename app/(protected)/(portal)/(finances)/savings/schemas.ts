export type SavingItem = {
  id: string;
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

export type CreateSavingItem = {
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

export type UpdateSavingItem = {
  id: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

export type ItemWallet = { id: string; walletId: string };

export type WantItem = {
  id: string;
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

export type CreateWantItem = {
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

export type UpdateWantItem = {
  id: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

export type ItemWallet = { id: string; walletId: string };

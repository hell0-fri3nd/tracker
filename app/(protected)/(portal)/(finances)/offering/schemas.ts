export type OfferingItem = {
  id: string;
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isEveryPayday: boolean;
};

export type CreateOfferingItem = {
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isEveryPayday: boolean;
};

export type UpdateOfferingItem = {
  id: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isEveryPayday: boolean;
};

export type ItemWallet = { id: string; walletId: string };

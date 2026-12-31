export type SavingItem = {
  id: string;
  incomeId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

export type CreateSavingItem = {
  incomeId: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

export type UpdateSavingItem = {
  id: string;
  name: string;
  description: string | null;
  amount: string | null;
  totalAmount: string | null;
  isEveryPayday: boolean;
};

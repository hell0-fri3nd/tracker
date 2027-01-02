export type ExpenseItem = {
  id: string;
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isBill: boolean;
  isEveryPayday: boolean;
};

export type CreateExpenseItem = {
  incomeId: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isBill: boolean;
  isEveryPayday: boolean;
};

export type UpdateExpenseItem = {
  id: string;
  walletId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isBill: boolean;
  isEveryPayday: boolean;
};

export type ItemWallet = { id: string; walletId: string };

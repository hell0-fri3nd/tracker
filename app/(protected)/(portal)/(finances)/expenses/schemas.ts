export type ExpenseItem = {
  id: string;
  incomeId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isBill: boolean;
  isEveryPayday: boolean;
};

export type CreateExpenseItem = {
  incomeId: string;
  name: string;
  description: string | null;
  amount: string | null;
  isBill: boolean;
  isEveryPayday: boolean;
};

export type UpdateExpenseItem = {
  id: string;
  name: string;
  description: string | null;
  amount: string | null;
  isBill: boolean;
  isEveryPayday: boolean;
};

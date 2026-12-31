import { create } from 'zustand';

export type ExpenseTarget = { budgetId: string; categoryId: string };

type AddExpenseStore = {
  isOpen: boolean;
  target: ExpenseTarget | null;
  budgetId: string;
  setBudgetId: (budgetId: string) => void;
  open: (target: ExpenseTarget | null) => void;
  close: () => void;
};

export const useAddExpenseStore = create<AddExpenseStore>()((set) => ({
  isOpen: false,
  target: null,
  budgetId: '',
  setBudgetId: (budgetId) => set({ budgetId }),
  open: (target) => set({ isOpen: true, target, budgetId: target?.budgetId ?? '' }),
  close: () => set({ isOpen: false }),
}));

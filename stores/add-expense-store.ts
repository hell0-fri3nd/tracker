import { create } from 'zustand';

export type ExpenseTarget = { budgetId: string; categoryId: string };

type AddExpenseStore = {
  isOpen: boolean;
  target: ExpenseTarget | null;
  budgetId: string;
  /** Goes up on every open, so the form can be keyed on it and start fresh each time. */
  openCount: number;
  setBudgetId: (budgetId: string) => void;
  open: (target: ExpenseTarget | null) => void;
  close: () => void;
};

export const useAddExpenseStore = create<AddExpenseStore>()((set) => ({
  isOpen: false,
  target: null,
  budgetId: '',
  openCount: 0,
  setBudgetId: (budgetId) => set({ budgetId }),
  open: (target) =>
    set((state) => ({
      isOpen: true,
      target,
      budgetId: target?.budgetId ?? '',
      openCount: state.openCount + 1,
    })),
  close: () => set({ isOpen: false }),
}));

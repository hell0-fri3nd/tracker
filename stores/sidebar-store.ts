import { create } from 'zustand';

type BudgetsChoice = { isOpen: boolean; pathname: string };

type SidebarStore = {
  isCollapsed: boolean | null;
  budgetsChoice: BudgetsChoice | null;
  setCollapsed: (isCollapsed: boolean) => void;
  setBudgetsChoice: (budgetsChoice: BudgetsChoice) => void;
};

export const useSidebarStore = create<SidebarStore>()((set) => ({
  isCollapsed: null,
  budgetsChoice: null,
  setCollapsed: (isCollapsed) => set({ isCollapsed }),
  setBudgetsChoice: (budgetsChoice) => set({ budgetsChoice }),
}));

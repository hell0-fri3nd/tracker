import { create } from 'zustand';

type SidebarStore = {
  isCollapsed: boolean | null;
  setCollapsed: (isCollapsed: boolean) => void;
};

export const useSidebarStore = create<SidebarStore>()((set) => ({
  isCollapsed: null,
  setCollapsed: (isCollapsed) => set({ isCollapsed }),
}));

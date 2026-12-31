import { create } from 'zustand';

type AssistantPanelStore = {
  isOpen: boolean | null;
  setOpen: (isOpen: boolean) => void;
};

export const useAssistantPanelStore = create<AssistantPanelStore>()((set) => ({
  isOpen: null,
  setOpen: (isOpen) => set({ isOpen }),
}));

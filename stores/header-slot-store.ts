import { create } from 'zustand';

type HeaderSlotStore = {
  slot: HTMLElement | null;
  setSlot: (slot: HTMLElement | null) => void;
};

export const useHeaderSlotStore = create<HeaderSlotStore>()((set) => ({
  slot: null,
  setSlot: (slot) => set({ slot }),
}));

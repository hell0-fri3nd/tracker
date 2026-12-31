'use client';

import type { ReactNode } from 'react';

import { createPortal } from 'react-dom';

import { useHeaderSlotStore } from '@/stores/header-slot-store';

type CustomHeaderSlotProps = {
  children: ReactNode;
};

const CustomHeaderSlot = ({ children }: CustomHeaderSlotProps) => {
  const slot = useHeaderSlotStore((state) => state.slot);

  return slot ? createPortal(children, slot) : null;
};

export default CustomHeaderSlot;

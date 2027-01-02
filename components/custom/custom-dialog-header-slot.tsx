'use client';

import { type ReactNode, useContext } from 'react';

import { createPortal } from 'react-dom';

import { DialogHeaderSlotContext } from './dialog-header-slot';

type CustomDialogHeaderSlotProps = {
  children: ReactNode;
  fallback?: ReactNode;
};

const CustomDialogHeaderSlot = ({ children, fallback = null }: CustomDialogHeaderSlotProps) => {
  const slot = useContext(DialogHeaderSlotContext);

  return slot ? createPortal(children, slot) : fallback;
};

export default CustomDialogHeaderSlot;

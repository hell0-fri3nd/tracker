'use client';

import type { ReactNode } from 'react';
import { useLinkStatus } from 'next/link';

import { cn } from '@/lib/utils';

type CustomNavPillProps = {
  isActive: boolean;
  children: ReactNode;
};

const CustomNavPill = ({ isActive, children }: CustomNavPillProps) => {
  const { pending } = useLinkStatus();

  return (
    <span
      className={cn(
        'flex h-8 w-14 items-center justify-center rounded-full transition-colors motion-reduce:transition-none',
        isActive && 'bg-primary text-primary-foreground',
        !isActive && pending && 'bg-border text-foreground',
      )}
    >
      {children}
    </span>
  );
};

export default CustomNavPill;

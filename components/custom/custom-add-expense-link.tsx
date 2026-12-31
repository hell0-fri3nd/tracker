'use client';

import { Plus } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

import CustomExpenseLink from './custom-expense-link';

const VARIANT_CLASSES = {
  rail: 'bg-brand-bright hover:bg-brand-bright/90',
  bar: 'bg-brand-bright active:bg-brand-bright/90',
} as const;

type CustomAddExpenseLinkProps = {
  variant: keyof typeof VARIANT_CLASSES;
};

const CustomAddExpenseLink = ({ variant }: CustomAddExpenseLinkProps) => (
  <Tooltip>
    <TooltipTrigger
      render={
        <CustomExpenseLink
          aria-label="Add expense"
          className={cn(
            'mx-auto flex size-12 shrink-0 items-center justify-center rounded-xl text-foreground transition-colors motion-reduce:transition-none',
            VARIANT_CLASSES[variant],
          )}
        />
      }
    >
      <Plus aria-hidden="true" className="size-6" />
    </TooltipTrigger>
    <TooltipContent>Add expense</TooltipContent>
  </Tooltip>
);

export default CustomAddExpenseLink;

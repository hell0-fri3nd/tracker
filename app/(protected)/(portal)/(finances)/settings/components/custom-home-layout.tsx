'use client';

import { useOptimistic, useTransition } from 'react';

import { ArrowDown, ArrowUp } from 'lucide-react';
import { toast } from 'sonner';

import { Switch } from '@/components/ui/switch';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';
import { cn } from '@/lib/utils';

import { updatePreference } from '../actions';
import type { HomeLayout, HomeSection } from '../schemas';
import CustomMoveButton from './custom-move-button';

const SECTION_LABELS = {
  today: 'Daily amount',
  budgets: 'Budgets',
  to_pay: 'Left to pay',
  latest: 'Latest transactions',
} as const satisfies Record<HomeSection, string>;

type CustomHomeLayoutProps = {
  layout: HomeLayout;
};

const CustomHomeLayout = ({ layout }: CustomHomeLayoutProps) => {
  const [rows, setRows] = useOptimistic(layout);
  const [, startTransition] = useTransition();

  const save = (next: HomeLayout) => {
    startTransition(async () => {
      setRows(next);
      const result = await callAction(updatePreference, { homeLayout: next });
      if (!result.ok) toast.error(result.error, { id: ACTION_ERROR_TOAST, duration: Infinity });
    });
  };

  const move = (from: number, to: number) => {
    const row = rows[from];
    if (row) save(rows.toSpliced(from, 1).toSpliced(to, 0, row));
  };

  return (
    <ol>
      {rows.map(({ section, isVisible }, position) => {
        const label = SECTION_LABELS[section];

        return (
          <li key={section} className="flex min-h-14 items-center gap-2 border-b py-1">
            <span
              className={cn(
                'min-w-0 flex-1 text-base',
                !isVisible && 'text-muted-foreground line-through',
              )}
            >
              {label}
            </span>
            <CustomMoveButton
              label={`Move ${label} up`}
              isDisabled={position === 0}
              onClick={() => move(position, position - 1)}
            >
              <ArrowUp aria-hidden="true" className="size-6" />
            </CustomMoveButton>
            <CustomMoveButton
              label={`Move ${label} down`}
              isDisabled={position === rows.length - 1}
              onClick={() => move(position, position + 1)}
            >
              <ArrowDown aria-hidden="true" className="size-6" />
            </CustomMoveButton>
            <span className="flex size-12 items-center justify-end">
              <Switch
                checked={isVisible}
                aria-label={`Show ${label} on Home`}
                onCheckedChange={(isShown) =>
                  save(
                    rows.map((row) =>
                      row.section === section ? { ...row, isVisible: isShown } : row,
                    ),
                  )
                }
              />
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default CustomHomeLayout;

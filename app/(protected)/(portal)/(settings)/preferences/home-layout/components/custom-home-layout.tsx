'use client';

import { useOptimistic, useTransition } from 'react';

import { ArrowDown, ArrowUp } from 'lucide-react';
import { toast } from 'sonner';

import { Switch } from '@/components/ui/switch';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';
import { cn } from '@/lib/utils';

import { updateHomeLayout } from '../actions';
import { HOME_SECTION_LABELS } from '../lib/home-section-labels';
import type { HomeLayout, HomeSection } from '../schemas';
import CustomMoveButton from './custom-move-button';

type CustomHomeLayoutProps = {
  layout: HomeLayout;
};

const CustomHomeLayout = ({ layout }: CustomHomeLayoutProps) => {
  const [rows, setRows] = useOptimistic(layout);
  const [, startTransition] = useTransition();

  const save = (next: HomeLayout, onSaved?: () => void) => {
    startTransition(async () => {
      setRows(next);
      const result = await callAction(updateHomeLayout, { homeLayout: next });
      if (!result.ok) {
        toast.error(result.error, { id: ACTION_ERROR_TOAST, duration: Infinity });
        return;
      }
      onSaved?.();
    });
  };

  const move = (from: number, to: number) => {
    const row = rows[from];
    if (row) save(rows.toSpliced(from, 1).toSpliced(to, 0, row));
  };

  const show = (section: HomeSection, isShown: boolean) => {
    const before = rows;
    const next = rows.map((row) => (row.section === section ? { ...row, isVisible: isShown } : row));
    if (isShown) {
      save(next);
      return;
    }
    save(next, () =>
      toast.info(`${HOME_SECTION_LABELS[section]} hidden on Home`, {
        description: 'Turn it on again to show it.',
        action: { label: 'Undo', onClick: () => save(before) },
      }),
    );
  };

  return (
    <ol className="flex flex-col [&>li]:border-b [&>li:last-child]:border-b-0">
      {rows.map(({ section, isVisible }, position) => {
        const label = HOME_SECTION_LABELS[section];

        return (
          <li key={section} className="flex min-h-14 items-center gap-2 px-4">
            <span className={cn('min-w-0 flex-1 text-base', !isVisible && 'text-muted-foreground')}>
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
                onCheckedChange={(isShown) => show(section, isShown)}
              />
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default CustomHomeLayout;

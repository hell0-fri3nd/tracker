'use client';

import { useId } from 'react';

import CustomPickedMark from '@/components/custom/custom-picked-mark';
import { PICKED_CLASSES } from '@/components/custom/picked-classes';
import { cn } from '@/lib/utils';

import type { SplitMode } from '../schemas';

const MODE_OPTIONS = [
  { value: 'percent', label: 'By percent', hint: 'Each budget gets a share of your salary' },
  { value: 'manual', label: 'Manual', hint: 'Each budget gets a set peso amount' },
] as const satisfies { value: SplitMode; label: string; hint: string }[];

type CustomSplitModeProps = {
  value: SplitMode;
  onChange: (mode: SplitMode) => void;
};

const CustomSplitMode = ({ value, onChange }: CustomSplitModeProps) => {
  const name = useId();

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-base font-medium">How do you want to split it?</legend>
      <div className="grid grid-cols-2 gap-2">
        {MODE_OPTIONS.map((option) => (
          <label
            key={option.value}
            className={cn(
              'group/pick relative flex min-h-16 min-w-0 cursor-pointer flex-col justify-center gap-0.5 rounded-xl border border-input px-3 py-2 transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
              PICKED_CLASSES,
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              className="sr-only"
              onChange={() => onChange(option.value)}
            />
            <span className="text-base font-medium">{option.label}</span>
            <span className="text-sm text-muted-foreground">{option.hint}</span>
            <CustomPickedMark />
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export default CustomSplitMode;

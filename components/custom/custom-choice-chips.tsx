'use client';

import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import CustomPickedMark from './custom-picked-mark';
import { getErrorId } from './field-ids';
import { PICKED_CLASSES } from './picked-classes';

type CustomChoiceChipsProps<Value extends string> = {
  id: string;
  legend: string;
  value: Value | '';
  onChange: (value: Value) => void;
  options: { value: Value; label: string; icon?: ReactNode }[];
  error?: string;
  children?: ReactNode;
};

const CustomChoiceChips = <Value extends string>({
  id,
  legend,
  value,
  onChange,
  options,
  error,
  children,
}: CustomChoiceChipsProps<Value>) => (
  <fieldset
    aria-describedby={error ? getErrorId(id) : undefined}
    className="flex min-w-0 flex-col gap-2"
  >
    <legend className="mb-2 text-base font-medium">{legend}</legend>
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'group/pick relative flex min-h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-xl border border-input px-3.5 text-base font-medium transition-colors hover:bg-muted active:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
            PICKED_CLASSES,
          )}
        >
          <input
            type="radio"
            name={id}
            value={option.value}
            checked={value === option.value}
            aria-invalid={Boolean(error)}
            className="sr-only"
            onChange={() => onChange(option.value)}
          />
          {option.icon}
          {option.label}
          <CustomPickedMark />
        </label>
      ))}
      {children}
    </div>
    {error ? (
      <p id={getErrorId(id)} role="alert" className="text-sm text-destructive">
        {error}
      </p>
    ) : null}
  </fieldset>
);

export default CustomChoiceChips;

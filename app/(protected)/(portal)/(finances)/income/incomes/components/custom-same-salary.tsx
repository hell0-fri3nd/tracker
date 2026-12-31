'use client';

import { Check } from 'lucide-react';

type CustomSameSalaryProps = {
  id: string;
  isSame: boolean;
  onChange: (isSame: boolean) => void;
};

const OPTIONS = [
  { label: 'Same', isSame: true },
  { label: 'Different', isSame: false },
];

const CustomSameSalary = ({ id, isSame, onChange }: CustomSameSalaryProps) => (
  <div
    role="radiogroup"
    aria-labelledby={`${id}-label`}
    className="grid grid-cols-1 items-center gap-2 sm:grid-cols-2 sm:gap-4"
  >
    <p id={`${id}-label`} className="text-base font-medium">
      Same salary on both paydays?
    </p>
    <div className="grid grid-cols-2 gap-2">
      {OPTIONS.map((option) => (
        <label
          key={option.label}
          className="group/choice flex min-h-12 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border border-input px-3 text-base font-medium transition-colors hover:bg-muted active:bg-muted has-checked:border-foreground has-checked:bg-card has-checked:font-semibold has-checked:ring-1 has-checked:ring-foreground has-checked:ring-inset has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none"
        >
          <input
            type="radio"
            name={id}
            checked={option.isSame === isSame}
            className="sr-only"
            onChange={() => onChange(option.isSame)}
          />
          {option.label}
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center rounded-full border border-input text-transparent group-has-checked/choice:border-primary group-has-checked/choice:bg-primary group-has-checked/choice:text-primary-foreground"
          >
            <Check className="size-3.5" />
          </span>
        </label>
      ))}
    </div>
  </div>
);

export default CustomSameSalary;

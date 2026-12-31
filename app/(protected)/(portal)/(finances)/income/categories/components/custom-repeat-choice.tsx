'use client';

import CustomPickedMark from '@/components/custom/custom-picked-mark';
import { PICKED_CLASSES } from '@/components/custom/picked-classes';
import { cn } from '@/lib/utils';

import { REPEAT_COPY } from '../lib/category-draft';

const OPTIONS = [
  { isEveryPayday: true, ...REPEAT_COPY.every },
  { isEveryPayday: false, ...REPEAT_COPY.once },
];

type CustomRepeatChoiceProps = {
  id: string;
  isEveryPayday: boolean;
  onChange: (isEveryPayday: boolean) => void;
};

const CustomRepeatChoice = ({ id, isEveryPayday, onChange }: CustomRepeatChoiceProps) => (
  <fieldset className="flex min-w-0 flex-col gap-2">
    <legend className="mb-2 text-base font-medium">How often</legend>
    <div className="grid grid-cols-2 gap-2">
      {OPTIONS.map((option) => (
        <label
          key={option.label}
          className={cn(
            'group/pick relative flex min-h-16 min-w-0 cursor-pointer flex-col justify-center gap-0.5 rounded-xl border border-input px-3 py-2 transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
            PICKED_CLASSES,
          )}
        >
          <input
            type="radio"
            name={id}
            value={String(option.isEveryPayday)}
            checked={option.isEveryPayday === isEveryPayday}
            className="sr-only"
            onChange={() => onChange(option.isEveryPayday)}
          />
          <span className="text-base font-medium">{option.label}</span>
          <span className="text-sm text-muted-foreground">{option.hint}</span>
          <CustomPickedMark />
        </label>
      ))}
    </div>
  </fieldset>
);

export default CustomRepeatChoice;

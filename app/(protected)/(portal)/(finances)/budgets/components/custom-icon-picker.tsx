'use client';

import CustomIcon from '@/components/custom/custom-icon';
import CustomPickedMark from '@/components/custom/custom-picked-mark';
import { PICKED_CLASSES } from '@/components/custom/picked-classes';
import { CATEGORY_ICON_NAMES, ICON_LABELS, type IconName } from '@/lib/icon-names';
import { cn } from '@/lib/utils';

const NAMES = [
  ...CATEGORY_ICON_NAMES,
  'hand-heart',
  'piggy-bank',
  'hand-coins',
  'target',
] as const satisfies readonly IconName[];

type CustomIconPickerProps = {
  id: string;
  value: IconName;
  onChange: (value: IconName) => void;
  isLegendHidden?: boolean;
};

const CustomIconPicker = ({
  id,
  value,
  onChange,
  isLegendHidden = false,
}: CustomIconPickerProps) => (
  <fieldset className="@container min-w-0">
    <legend className={isLegendHidden ? 'sr-only' : 'mb-2 text-base font-medium'}>Icon</legend>
    <div className="grid grid-cols-5 gap-2 @xs:grid-cols-6 @md:grid-cols-8">
      {NAMES.map((name) => (
        <label
          key={name}
          className={cn(
            'group/pick relative flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-input transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
            PICKED_CLASSES,
          )}
        >
          <input
            type="radio"
            name={id}
            value={name}
            aria-label={ICON_LABELS[name]}
            checked={value === name}
            className="sr-only"
            onChange={() => onChange(name)}
          />
          <CustomIcon name={name} size={24} />
          <CustomPickedMark />
        </label>
      ))}
    </div>
  </fieldset>
);

export default CustomIconPicker;

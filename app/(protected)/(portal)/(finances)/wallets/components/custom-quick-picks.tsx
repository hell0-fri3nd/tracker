'use client';

import CustomIcon from '@/components/custom/custom-icon';
import CustomPickedMark from '@/components/custom/custom-picked-mark';
import { PICKED_CLASSES } from '@/components/custom/picked-classes';
import { cn } from '@/lib/utils';

import { type QuickPick, QUICK_PICKS } from '../lib/quick-picks';

type CustomQuickPicksProps = {
  id: string;
  value: string;
  onChange: (pick: QuickPick) => void;
};

const CustomQuickPicks = ({ id, value, onChange }: CustomQuickPicksProps) => (
  <fieldset className="@container min-w-0">
    <legend className="mb-2 text-base font-medium">Choose a wallet</legend>
    <div className="grid grid-cols-3 gap-2 @xs:grid-cols-4">
      {QUICK_PICKS.map((pick) => (
        <label
          key={pick.key}
          className={cn(
            'group/pick relative flex min-h-20 min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-input px-1 py-2 text-center text-sm font-medium transition-colors hover:bg-muted active:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:transition-none',
            PICKED_CLASSES,
          )}
        >
          <input
            type="radio"
            name={id}
            value={pick.key}
            checked={value === pick.key}
            className="sr-only"
            onChange={() => onChange(pick)}
          />
          <CustomIcon name={pick.icon} size={32} />
          <span className="w-full truncate">{pick.name}</span>
          <CustomPickedMark />
        </label>
      ))}
    </div>
  </fieldset>
);

export default CustomQuickPicks;

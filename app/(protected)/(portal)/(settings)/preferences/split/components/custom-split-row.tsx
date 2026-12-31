import { ChevronRight } from 'lucide-react';

import { getDivisionClass } from '@/components/custom/division-classes';
import { cn } from '@/lib/utils';

type CustomSplitRowProps = {
  position: number;
  name: string;
  percent: string;
  pesos: string | null;
  isManual: boolean;
  isZero: boolean;
  onClick: () => void;
};

const CustomSplitRow = ({
  position,
  name,
  percent,
  pesos,
  isManual,
  isZero,
  onClick,
}: CustomSplitRowProps) => (
  <li>
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`Edit ${name}, ${percent}, ${pesos ?? 'no payday to compute from'}`}
      onClick={onClick}
      className={cn(
        'group/split grid min-h-12 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 px-4 sm:grid-cols-[auto_minmax(0,1fr)_4rem_6.5rem_auto] sm:gap-3 text-left text-base tabular-nums transition-colors hover:bg-muted/50 focus-visible:-outline-offset-2 active:bg-muted motion-reduce:transition-none',
        isZero && 'text-muted-foreground',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('size-3 rounded-xs', getDivisionClass(position))}
      />
      <span className="min-w-0 truncate font-medium">{name}</span>
      <span className={cn('text-right', isManual && 'text-muted-foreground')}>{percent}</span>
      <span className={cn('text-right', !isManual && 'text-muted-foreground', isManual && 'font-medium')}>
        {pesos ?? '—'}
      </span>
      <ChevronRight
        aria-hidden="true"
        className="size-5 text-muted-foreground transition-transform max-sm:hidden duration-200 ease-out group-hover/split:translate-x-0.5 motion-reduce:transition-none"
      />
    </button>
  </li>
);

export default CustomSplitRow;

import { cn } from '@/lib/utils';

export type DayMark = 'spent' | 'planned' | 'missing';

const MARK_CLASSES = {
  spent: 'rounded-t-sm bg-brand',
  planned: 'rounded-t-sm border border-b-0 border-dashed border-input',
  missing: 'rounded-full border-2 border-muted-foreground',
} as const;

const ACTIVE_CLASSES = {
  spent: 'bg-foreground',
  planned: 'border-foreground',
  missing: 'border-foreground',
} as const;

type CustomDayMarkProps = {
  mark: DayMark;
  isActive?: boolean;
  height?: string;
  className?: string;
};

const CustomDayMark = ({ mark, isActive = false, height, className }: CustomDayMarkProps) => (
  <span
    aria-hidden="true"
    style={{ height }}
    className={cn(
      'shrink-0 transition-colors motion-reduce:transition-none',
      MARK_CLASSES[mark],
      isActive && ACTIVE_CLASSES[mark],
      className,
    )}
  />
);

export default CustomDayMark;

import { cn } from '@/lib/utils';

type CustomMoneyFillProps = {
  percent: number;
  isOver?: boolean;
  className?: string;
};

const MIN_VISIBLE_PERCENT = 2;

const CustomMoneyFill = ({ percent, isOver = false, className }: CustomMoneyFillProps) => {
  const width = isOver ? 100 : Math.min(100, Math.max(0, percent));
  const scale = width > 0 ? Math.max(width, MIN_VISIBLE_PERCENT) / 100 : 0;

  return (
    <span
      aria-hidden="true"
      className={cn('block h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
    >
      <span
        style={{ transform: `scaleX(${scale})` }}
        className={cn(
          'block h-full w-full origin-left transition-transform duration-240 ease-out motion-reduce:transition-none',
          isOver ? 'bg-warning' : 'bg-brand',
        )}
      />
    </span>
  );
};

export default CustomMoneyFill;

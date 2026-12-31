import { cn } from '@/lib/utils';

type CustomMoneyFillProps = {
  percent: number;
  isOver?: boolean;
  className?: string;
};

const CustomMoneyFill = ({ percent, isOver = false, className }: CustomMoneyFillProps) => {
  const width = isOver ? 100 : Math.min(100, Math.max(0, percent));

  return (
    <span
      aria-hidden="true"
      className={cn('block h-1.5 w-full overflow-hidden rounded-full bg-muted', className)}
    >
      {width > 0 ? (
        <span
          style={{ width: `${width}%` }}
          className={cn('block h-full min-w-1', isOver ? 'bg-warning' : 'bg-brand')}
        />
      ) : null}
    </span>
  );
};

export default CustomMoneyFill;

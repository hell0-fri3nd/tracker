import { cn } from '@/lib/utils';

type CustomChartTooltipProps = {
  title: string;
  rows: { label: string; amount: string; isComparison?: boolean; isBelowZero?: boolean }[];
};

const CustomChartTooltip = ({ title, rows }: CustomChartTooltipProps) => (
  <div className="flex max-w-60 flex-col gap-1 rounded-lg border border-input bg-surface-dark px-3 py-2 text-sm text-surface-dark-foreground tabular-nums">
    <p className="text-surface-dark-muted">{title}</p>
    {rows.map(({ label, amount, isComparison = false, isBelowZero = false }) => (
      <p key={label} className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={
            isComparison
              ? 'h-0.5 w-3 shrink-0 bg-surface-dark-foreground'
              : 'h-1 w-3 shrink-0 bg-brand-bright'
          }
        />
        <span className="min-w-0 truncate">{label}</span>
        <span className={cn('ml-auto pl-2', isBelowZero && 'text-warning-bright')}>{amount}</span>
      </p>
    ))}
  </div>
);

export default CustomChartTooltip;

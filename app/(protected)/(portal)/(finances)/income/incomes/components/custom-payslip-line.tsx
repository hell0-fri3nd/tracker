import { compareMoney } from '@/lib/money';
import { cn } from '@/lib/utils';

type CustomPayslipLineProps = {
  label: string;
  detail?: string;
  value: string;
  isTotal?: boolean;
  isWarning?: boolean;
};

const CustomPayslipLine = ({
  label,
  detail,
  value,
  isTotal = false,
  isWarning = false,
}: CustomPayslipLineProps) => (
  <div
    className={cn(
      'flex items-baseline justify-between gap-4 py-1.5 text-base',
      isTotal && 'mt-1.5 border-t border-foreground pt-3 font-medium',
      isWarning && 'font-medium text-warning',
    )}
  >
    <dt className="min-w-0 wrap-anywhere">
      {label}
      {detail ? <span className="ml-3 text-sm text-muted-foreground">{detail}</span> : null}
    </dt>
    <dd className={cn('shrink-0 tabular-nums', compareMoney(value, '0') < 0 && 'text-warning')}>
      {value}
    </dd>
  </div>
);

export default CustomPayslipLine;

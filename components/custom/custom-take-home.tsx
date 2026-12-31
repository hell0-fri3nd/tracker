import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';

type CustomTakeHomeProps = {
  salaryLabel: string;
  salary: string;
  deducted: string;
};

const CustomTakeHome = ({ salaryLabel, salary, deducted }: CustomTakeHomeProps) => {
  const takeHome = subtractMoney(salary, deducted);
  const isBelowZero = compareMoney(takeHome, '0') < 0;
  const hasDeductions = compareMoney(deducted, '0') > 0;

  return (
    <div className="flex flex-col gap-1">
      <dl className="flex flex-col text-base">
        <div className="flex min-h-9 items-baseline justify-between gap-4">
          <dt className="text-muted-foreground">{salaryLabel}</dt>
          <dd className="tabular-nums">{formatPeso(salary)}</dd>
        </div>
        {hasDeductions ? (
          <div className="flex min-h-9 items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">Deductions</dt>
            <dd className="text-warning tabular-nums">−{formatPeso(deducted)}</dd>
          </div>
        ) : null}
        <div
          aria-live="polite"
          className="mt-1 flex items-baseline justify-between gap-4 border-t border-foreground pt-3"
        >
          <dt className="font-medium">Take-home pay</dt>
          <dd className={isBelowZero ? 'text-2xl font-semibold text-warning tabular-nums' : 'text-2xl font-semibold tabular-nums'}>
            {formatPeso(takeHome)}
          </dd>
        </div>
      </dl>
      {isBelowZero ? (
        <p className="text-sm text-warning">Deductions are more than your salary.</p>
      ) : null}
    </div>
  );
};

export default CustomTakeHome;

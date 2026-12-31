import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';

import type { PaydayRow } from '../lib/payday-row';
import CustomPayslipLine from './custom-payslip-line';

type CustomPaydayDetailsProps = PaydayRow & {
  leftLabel?: string;
};

const isZero = (amount: string): boolean => compareMoney(amount, '0') === 0;

const isNegative = (amount: string): boolean => compareMoney(amount, '0') < 0;

const minus = (amount: string): string => formatPeso(subtractMoney('0', amount));

const CustomPaydayDetails = ({ payday, period, leftLabel = 'Left' }: CustomPaydayDetailsProps) => {
  const { takeHome, unassigned } = payday;

  return (
    <div className="flex flex-col gap-1">
      <dl className="flex flex-col">
        <CustomPayslipLine
          label={payday.day === null ? 'Received' : 'Take-home pay'}
          value={formatPeso(takeHome)}
        />
        {period?.extras.map(({ id, name, amount }) => (
          <CustomPayslipLine key={id} label={name} value={`+${formatPeso(amount)}`} />
        ))}
        {period ? <CustomPayslipLine label="Used or saved" value={minus(period.used)} /> : null}
        {period && !isZero(period.transferred) ? (
          <CustomPayslipLine label="Transferred to Savings" value={minus(period.transferred)} />
        ) : null}
        {period?.isCurrent || isZero(unassigned) ? null : (
          <CustomPayslipLine
            label={isNegative(unassigned) ? 'Assigned over take-home pay' : 'Unassigned'}
            value={minus(unassigned)}
            isWarning={isNegative(unassigned)}
          />
        )}
        {period ? (
          <CustomPayslipLine
            label={isNegative(period.left) ? 'Over budget' : leftLabel}
            value={formatPeso(period.left)}
            isWarning={isNegative(period.left)}
            isTotal
          />
        ) : null}
      </dl>
      {period?.over.map(({ name, amount }) => (
        <p key={name} className="text-base font-medium text-warning tabular-nums">
          {name}, {formatPeso(amount)} over budget
        </p>
      ))}
    </div>
  );
};

export default CustomPaydayDetails;

import CustomDivisionBar from '@/components/custom/custom-division-bar';
import { compareMoney, formatPeso } from '@/lib/money';

import type { Payday } from '../schemas';
import CustomPayslipLine from './custom-payslip-line';

type CustomPayslipProps = {
  payday: Payday;
  budgets: { id: string; name: string }[];
};

const CustomPayslip = ({ payday, budgets }: CustomPayslipProps) => (
  <div className="flex flex-col gap-4">
    <dl className="flex flex-col">
      <CustomPayslipLine
        label={payday.day === null ? payday.name : 'Salary'}
        detail={`into ${payday.walletName}`}
        value={formatPeso(payday.amount)}
      />
      {payday.deductions.map(({ id, name, amount }) => (
        <CustomPayslipLine key={id} label={name} value={`−${formatPeso(amount)}`} />
      ))}
      <CustomPayslipLine
        label="Take-home pay"
        value={formatPeso(payday.takeHome)}
        isWarning={compareMoney(payday.takeHome, '0') < 0}
        isTotal
      />
    </dl>
    <div className="flex flex-col gap-2">
      <CustomDivisionBar
        parts={budgets.map(({ id, name }) => ({
          key: id,
          name,
          share: Number(payday.shares.find(({ budgetId }) => budgetId === id)?.amount ?? 0),
        }))}
        rest={Number(payday.unassigned)}
      />
      <dl className="flex flex-col">
        {payday.shares.map(({ budgetId, name, percent, amount }) => (
          <CustomPayslipLine
            key={budgetId}
            label={name}
            detail={percent === null ? undefined : `${percent}%`}
            value={formatPeso(amount)}
          />
        ))}
        {compareMoney(payday.unassigned, '0') === 0 ? null : (
          <CustomPayslipLine
            label={compareMoney(payday.unassigned, '0') < 0 ? 'Over take-home pay' : 'Unassigned'}
            value={formatPeso(payday.unassigned)}
            isWarning={compareMoney(payday.unassigned, '0') < 0}
          />
        )}
      </dl>
    </div>
  </div>
);

export default CustomPayslip;

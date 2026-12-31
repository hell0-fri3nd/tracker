import CustomLead from '@/components/custom/custom-lead';
import CustomMoneyFill from '@/components/custom/custom-money-fill';
import { formatDay } from '@/lib/dates';
import { compareMoney, formatPeso, subtractMoney } from '@/lib/money';

import CustomPaydayDetails from '../incomes/components/custom-payday-details';
import CustomPayslipButton from '../incomes/components/custom-payslip-button';
import type { PaydayOptions, PayPeriod } from '../incomes/lib/payday-row';
import type { Payday } from '../incomes/schemas';
import CustomFold from './custom-fold';

type CustomPayPeriodProps = {
  payday: Payday;
  period: PayPeriod;
  options: PaydayOptions;
};

const CustomPayPeriod = ({ payday, period, options }: CustomPayPeriodProps) => {
  const isOver = compareMoney(period.left, '0') < 0;
  const amount = formatPeso(isOver ? subtractMoney('0', period.left) : period.left);
  const end = formatDay(period.end);

  return (
    <section aria-label="This pay period" className="flex min-w-0 flex-col gap-2">
      <CustomLead
        value={amount}
        words={isOver ? 'over your salary' : `left until ${end}`}
        isWarning={isOver}
      />
      <CustomMoneyFill percent={period.percent} isOver={isOver} className="h-3" />
      <div className="pt-1">
        <CustomFold title="This pay period" note={`${formatDay(period.start)} to ${end}`}>
          <div className="flex flex-col gap-4 px-4 pt-2 pb-4">
            <CustomPaydayDetails payday={payday} period={period} />
            <CustomPayslipButton payday={payday} options={options} />
          </div>
        </CustomFold>
      </div>
    </section>
  );
};

export default CustomPayPeriod;

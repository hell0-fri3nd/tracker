import CustomSection from '@/components/custom/custom-section';
import { formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';

import CustomAssignButton from '../incomes/components/custom-assign-button';
import type { PaydayOptions } from '../incomes/lib/payday-row';
import type { Payday } from '../incomes/schemas';

type CustomToAssignProps = {
  paydays: Payday[];
  budgets: PaydayOptions['budgets'];
};

const CustomToAssign = ({ paydays, budgets }: CustomToAssignProps) => (
  <CustomSection title="To assign">
    <ul className="flex flex-col gap-2 rounded-2xl bg-card p-2">
      {paydays.map((payday) => {
        const name = payday.day === null ? payday.name : 'Salary';

        return (
          <li key={payday.id} className="flex min-h-14 items-center gap-3 pl-3 md:pl-4">
            <div className="min-w-0 flex-1 text-base">
              <p className="font-medium tabular-nums">{formatPeso(payday.unassigned)} unassigned</p>
              <p className="text-muted-foreground wrap-anywhere">
                {name}, {formatDay(payday.receivedOn)}
              </p>
            </div>
            <CustomAssignButton payday={payday} name={name} budgets={budgets} />
          </li>
        );
      })}
    </ul>
  </CustomSection>
);

export default CustomToAssign;

import { formatDay } from '@/lib/dates';
import { formatPeso } from '@/lib/money';

import { planService } from '../service';
import CustomNewBudget from './custom-new-budget';
import CustomPlanEditor from './custom-plan-editor';

type CustomBudgetsViewProps = {
  paydays: Promise<
    { day: number | null; takeHome: string; receivedOn: string; isUpcoming: boolean }[]
  >;
};

const CustomBudgetsView = async ({ paydays }: CustomBudgetsViewProps) => {
  const [budgets, rows] = await Promise.all([planService.list(), paydays]);
  const sahods = rows.filter(({ day }) => day !== null);
  const next = sahods.findLast(({ isUpcoming }) => isUpcoming) ?? sahods[0];

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <p className="text-base text-muted-foreground">
        {next
          ? `How your ${formatPeso(next.takeHome)} take-home pay on ${formatDay(next.receivedOn)} is assigned.`
          : 'Set up your salary to see the amount for each budget.'}
      </p>
      <CustomPlanEditor
        key={JSON.stringify(budgets)}
        budgets={budgets}
        takeHome={next?.takeHome ?? '0.00'}
        startsOn={next?.isUpcoming ? next.receivedOn : null}
        hasLinks
      />
      <CustomNewBudget />
    </div>
  );
};

export default CustomBudgetsView;

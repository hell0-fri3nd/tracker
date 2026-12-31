import Link from 'next/link';

import { ChartPie } from 'lucide-react';

import { listBudgets } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomLinkButton from '@/components/custom/custom-link-button';
import CustomSection from '@/components/custom/custom-section';
import { formatDay } from '@/lib/dates';
import { compareMoney } from '@/lib/money';
import { SETTINGS_EDITS } from '@/lib/routes';

import { getCurrentCutoff } from '../interface';
import CustomBudgetLinkRow from './custom-budget-link-row';

const isMoreThanZero = (amount: string): boolean => compareMoney(amount, '0') > 0;

const CustomBudgetsList = async () => {
  const [{ cutoff, budgets: usages }, plan] = await Promise.all([
    getCurrentCutoff(),
    listBudgets(),
  ]);
  const stoppedIds = new Set(plan.filter(({ percent }) => percent === 0).map(({ id }) => id));
  const budgets = usages.filter(
    ({ id, allocated, used, categories }) =>
      !stoppedIds.has(id) ||
      isMoreThanZero(allocated) ||
      isMoreThanZero(used) ||
      categories.length > 0,
  );

  if (budgets.length === 0) {
    return (
      <CustomEmptyState
        icon={<ChartPie />}
        title="No budgets yet"
        hint="Give each budget a percentage of your salary in Settings."
        action={<CustomLinkButton href={SETTINGS_EDITS.budgets}>Edit in Settings</CustomLinkButton>}
      />
    );
  }

  return (
    <CustomSection
      title={`Until ${formatDay(cutoff.end)}`}
      action={
        <Link
          href={SETTINGS_EDITS.budgets}
          className="flex min-h-12 items-center rounded-lg text-base underline underline-offset-4"
        >
          Edit in Settings
        </Link>
      }
    >
      <div className="@container">
        <ul className="overflow-hidden rounded-2xl bg-card">
          {budgets.map((budget) => (
            <CustomBudgetLinkRow key={budget.id} budget={budget} end={cutoff.end} />
          ))}
        </ul>
      </div>
    </CustomSection>
  );
};

export default CustomBudgetsList;

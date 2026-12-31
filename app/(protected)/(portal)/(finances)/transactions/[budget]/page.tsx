import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import CustomNewCategoryButton from '@/app/(protected)/(portal)/(finances)/budgets/categories/components/custom-new-category-button';
import { listBudgets } from '@/app/(protected)/(portal)/(finances)/budgets/interface';
import CustomIcon from '@/components/custom/custom-icon';
import CustomRow from '@/components/custom/custom-row';
import { formatDay } from '@/lib/dates';
import { addMoney, compareMoney, formatPeso, subtractMoney } from '@/lib/money';
import { ROUTES } from '@/lib/routes';
import { toSlug } from '@/lib/slug';
import { getToday } from '@/lib/today';

import { getBudgetHeadline } from '../components/budget-headline';
import CustomAffordCheck from '../components/custom-afford-check';
import CustomBudgetCategories from '../components/custom-budget-categories';
import CustomBudgetDetails from '../components/custom-budget-details';
import CustomBudgetFrame from '../components/custom-budget-frame';
import CustomDailyAmount from '../components/custom-daily-amount';
import CustomFold from '../components/custom-fold';
import {
  getCurrentCutoff,
  getDailyPlan,
  listLogs,
  listPaydays,
  listWalletBalances,
} from '../interface';
import CustomLogList from '../logs/components/custom-log-list';
import { loadExpenseOptions } from '../logs/lib/load-expense-options';
import { budgetParamsSchema } from '../schemas';

type BudgetPageProps = PageProps<'/transactions/[budget]'>;

export const generateMetadata = async ({ params }: BudgetPageProps): Promise<Metadata> => {
  const parsed = budgetParamsSchema.safeParse(await params);
  if (!parsed.success) return { title: 'Budget' };

  const budget = (await listBudgets()).find(({ name }) => toSlug(name) === parsed.data.budget);
  return { title: budget?.name ?? 'Budget' };
};

const BudgetPage = async ({ params }: BudgetPageProps) => {
  const parsed = budgetParamsSchema.safeParse(await params);
  if (!parsed.success) notFound();

  const slug = parsed.data.budget;
  const [{ cutoff, budgets: usages }, budgets, wallets, options, paydays] = await Promise.all([
    getCurrentCutoff(),
    listBudgets(),
    listWalletBalances(),
    loadExpenseOptions(),
    listPaydays(),
  ]);
  const budget = usages.find(({ name }) => toSlug(name) === slug);
  if (!budget) notFound();

  const logs = (await listLogs({ budget: budget.id })).filter(
    ({ datedOn }) => datedOn >= cutoff.start,
  );
  const plan = budget.isDaily ? await getDailyPlan() : null;
  const next = paydays.findLast(({ isUpcoming, day }) => isUpcoming && day !== null);
  const dues = budget.categories.filter(({ kind }) => kind === 'bill' || kind === 'debt');
  const free = subtractMoney(budget.left, addMoney(...dues.map(({ missing }) => missing)));
  const savings = wallets.filter(({ isSavings }) => isSavings);
  const budgetOptions = budgets.map(({ id, name, icon }) => ({ id, name, icon }));
  const setAmounts = addMoney(
    ...budget.categories
      .filter(({ remaining }) => remaining === null || compareMoney(remaining, '0') > 0)
      .map(({ amount }) => amount ?? '0'),
  );
  const isOverSet =
    compareMoney(budget.allocated, '0') > 0 && compareMoney(setAmounts, budget.allocated) > 0;

  return (
    <CustomBudgetFrame
      headline={getBudgetHeadline(budget, cutoff.end)}
      daily={plan ? <CustomDailyAmount plan={plan} /> : null}
      categories={
        <>
          {isOverSet ? (
            <p className="text-base text-warning">
              The set amounts add up to {formatPeso(setAmounts)}, more than the{' '}
              {formatPeso(budget.allocated)} in {budget.name}. Lower a set
              amount, or give {budget.name} a bigger percentage.
            </p>
          ) : null}
          <CustomBudgetCategories
            categories={budget.categories}
            budgets={budgetOptions}
            wallets={wallets}
            walletId={options.walletId}
            today={getToday()}
          />
          <div>
            <CustomNewCategoryButton
              budgetId={budget.id}
              budgets={budgetOptions}
              kind={budget.list === 'additions' ? 'goal' : 'regular'}
            />
          </div>
        </>
      }
    >
      <CustomBudgetDetails
        budget={budget}
        percent={budgets.find(({ id }) => id === budget.id)?.percent ?? null}
        plan={plan}
      />
      {logs.length > 0 ? (
        <CustomFold title={`Transactions since ${formatDay(cutoff.start)}`} trailing={logs.length}>
          <div className="pb-1">
            <CustomLogList logs={logs} options={options} />
          </div>
        </CustomFold>
      ) : null}
      {budget.list === 'additions' && savings.length > 0 ? (
        <CustomFold title="Savings wallets" note={savings.map(({ name }) => name).join(', ')}>
          <ul className="px-4 pb-2 [&>li:last-child]:border-b-0">
            {savings.map(({ id, name, icon, balance }) => (
              <CustomRow
                key={id}
                icon={<CustomIcon name={icon} size={24} />}
                title={name}
                trailing={formatPeso(balance)}
                href={ROUTES.wallets}
              />
            ))}
          </ul>
        </CustomFold>
      ) : null}
      <CustomFold title="Check a price">
        <div className="px-4 pt-1 pb-4">
          <CustomAffordCheck
            budgetName={budget.name}
            free={compareMoney(free, '0') < 0 ? '0.00' : free}
            perPayday={
              next?.shares.find(({ budgetId }) => budgetId === budget.id)?.amount ?? '0.00'
            }
            nextPayday={cutoff.nextPayday}
          />
        </div>
      </CustomFold>
    </CustomBudgetFrame>
  );
};

export default BudgetPage;

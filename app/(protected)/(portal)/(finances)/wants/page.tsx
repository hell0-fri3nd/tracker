import type { Metadata } from 'next';

import { Gift } from 'lucide-react';

import { pickItemWallet } from '@/app/(protected)/(portal)/(finances)/income/categories/lib/category-draft';
import CustomNewItem from '@/app/(protected)/(portal)/(finances)/income/categories/components/custom-new-item';
import CustomCategoryItem from '@/app/(protected)/(portal)/(finances)/income/components/custom-category-item';
import {
  type CategoryUsage,
  getCurrentCutoff,
  listPaydays,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listLogs } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomCategoryAction from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-category-action';
import CustomRecentLogs from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-recent-logs';
import { loadExpenseOptions } from '@/app/(protected)/(portal)/(finances)/wallets/logs/lib/load-expense-options';
import CustomAffordCheck from '@/components/custom/custom-afford-check';
import CustomBudgetLead from '@/components/custom/custom-budget-lead';
import CustomBudgetPage from '@/components/custom/custom-budget-page';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomItemGroup from '@/components/custom/custom-item-group';
import CustomItemList from '@/components/custom/custom-item-list';
import CustomOverSetNote from '@/components/custom/custom-over-set-note';
import CustomPartError from '@/components/custom/custom-part-error';
import CustomSection from '@/components/custom/custom-section';
import { getBudgetLead } from '@/lib/budget-headline';
import { byReachedLast, getOverSetTotal, toGoalView, toSpendView } from '@/lib/budget-items';
import { isGoalReached } from '@/lib/item-status';
import { compareMoney, padAmount } from '@/lib/money';
import { toSlug } from '@/lib/slug';

const BUDGET_NAME = 'Wants';

export const metadata: Metadata = { title: BUDGET_NAME };

const WantsPage = async () => {
  const [{ cutoff, budgets }, options, paydays, logs] = await Promise.all([
    getCurrentCutoff(),
    loadExpenseOptions(),
    listPaydays(),
    listLogs().catch(() => null),
  ]);
  const budget = budgets.find(({ name }) => toSlug(name) === toSlug(BUDGET_NAME));
  if (!budget) throw new Error(`${BUDGET_NAME} budget is missing`);
  const itemWallets = options.wallets.map(({ id, name, icon }) => ({ id, name, icon }));
  const itemWalletId = pickItemWallet(budget.categories, itemWallets, budget.id);
  const share = { name: budget.name, allocated: budget.allocated };

  const lead = getBudgetLead(budget, {
    name: budget.name,
    end: cutoff.end,
    hasSalary: cutoff.incomeId !== '',
  });
  const own = budget.categories.filter(({ kind }) => kind === 'goal' || kind === 'regular');
  const goals = own.filter(({ kind }) => kind === 'goal').toSorted(byReachedLast);
  const others = own.filter(({ kind }) => kind === 'regular');
  const overSet = getOverSetTotal(own, budget.allocated);
  const next = paydays.findLast(({ isUpcoming, day }) => isUpcoming && day !== null);
  const check = {
    budgetName: budget.name,
    free: compareMoney(budget.left, '0') < 0 ? '0.00' : budget.left,
    perPayday: next?.shares.find(({ budgetId }) => budgetId === budget.id)?.amount ?? '0.00',
    nextPayday: cutoff.nextPayday,
  };
  const history = logs?.filter(
    ({ budgetId, datedOn }) => budgetId === budget.id && datedOn >= cutoff.start,
  );

  const renderGoal = (category: CategoryUsage) => (
    <CustomCategoryItem
      key={category.id}
      category={category}
      wallets={itemWallets}
      mode="goals"
      share={share}
      view={toGoalView(category)}
      action={
        isGoalReached(category) ? null : (
          <CustomCategoryAction
            category={category}
            intent="add-money"
            today={options.today}
          />
        )
      }
      extra={
        category.totalAmount === null ? null : (
          <div className="flex flex-col gap-2 border-t pt-4">
            <p className="text-base font-medium">Check this price</p>
            <CustomAffordCheck {...check} initialPrice={padAmount(category.totalAmount)} />
          </div>
        )
      }
    />
  );

  const addButton = (
    <CustomNewItem
      budgetId={budget.id}
      walletId={itemWalletId}
      wallets={itemWallets}
      mode="goals"
      share={share}
      label="Add goal"
      title={`New goal in ${budget.name}`}
    />
  );

  return (
    <CustomBudgetPage
      headerText={lead.headerText}
      isOver={lead.isOver}
      lead={<CustomBudgetLead {...lead} budgetName={budget.name} />}
      recent={
        history ? (
          <CustomRecentLogs logs={history} options={options} budgetName={budget.name} />
        ) : (
          <CustomPartError title="Transactions did not load" />
        )
      }
      feature={
        <CustomSection title="Can I afford it?">
          <div className="rounded-2xl bg-card p-4">
            <CustomAffordCheck {...check} size="large" />
          </div>
        </CustomSection>
      }
      items={
        <CustomItemList
          title="Goals and categories"
          addButton={addButton}
          note={
            overSet ? (
              <CustomOverSetNote setTotal={overSet} allocated={budget.allocated} budgetName={budget.name} />
            ) : null
          }
          empty={
            <CustomEmptyState
              icon={<Gift />}
              title="No goals or categories in Wants"
              hint="Add a new phone to save for, or Eating out to watch what you spend."
              action={addButton}
            />
          }
        >
          {own.length > 0 ? (
            <>
              {goals.length > 0 ? (
                <CustomItemGroup title={others.length > 0 ? 'Goals' : undefined}>
                  {goals.map(renderGoal)}
                </CustomItemGroup>
              ) : null}
              {others.length > 0 ? (
                <CustomItemGroup title={goals.length > 0 ? 'Categories' : undefined}>
                  {others.map((category) => (
                    <CustomCategoryItem
                      key={category.id}
                      category={category}
                      wallets={itemWallets}
                      mode="goals"
                      share={share}
                      view={toSpendView(category)}
                    />
                  ))}
                </CustomItemGroup>
              ) : null}
            </>
          ) : null}
        </CustomItemList>
      }
    />
  );
};

export default WantsPage;

import type { Metadata } from 'next';

import { PiggyBank } from 'lucide-react';

import CustomNewItem from '@/app/(protected)/(portal)/(finances)/income/categories/components/custom-new-item';
import CustomCategoryItem from '@/app/(protected)/(portal)/(finances)/income/components/custom-category-item';
import {
  type CategoryUsage,
  getCurrentCutoff,
  getLastCutoff,
  listPaydays,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import {
  listLogs,
  listWalletHoldings,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomCategoryAction from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-category-action';
import CustomLeftoverButton from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-leftover-button';
import CustomLogList from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-log-list';
import { loadExpenseOptions } from '@/app/(protected)/(portal)/(finances)/wallets/logs/lib/load-expense-options';
import CustomAffordCheck from '@/components/custom/custom-afford-check';
import CustomBudgetHistory from '@/components/custom/custom-budget-history';
import CustomBudgetLead from '@/components/custom/custom-budget-lead';
import CustomBudgetPage from '@/components/custom/custom-budget-page';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomItemGroup from '@/components/custom/custom-item-group';
import CustomItemList from '@/components/custom/custom-item-list';
import CustomMoreFold from '@/components/custom/custom-more-fold';
import CustomOverSetNote from '@/components/custom/custom-over-set-note';
import CustomPartError from '@/components/custom/custom-part-error';
import { getSavedLead } from '@/lib/budget-headline';
import { byReachedLast, getOverSetTotal, toGoalView } from '@/lib/budget-items';
import { formatDay } from '@/lib/dates';
import { isGoalReached } from '@/lib/item-status';
import { addMoney, compareMoney, formatPeso } from '@/lib/money';
import { toSlug } from '@/lib/slug';

import CustomSavingsWallets from './components/custom-savings-wallets';

const BUDGET_NAME = 'Savings';

export const metadata: Metadata = { title: BUDGET_NAME };

const SavingsPage = async () => {
  const [{ cutoff, budgets }, wallets, options, paydays, last, logs] = await Promise.all([
    getCurrentCutoff(),
    listWalletHoldings().catch(() => null),
    loadExpenseOptions(),
    listPaydays(),
    getLastCutoff(),
    listLogs().catch(() => null),
  ]);
  const budget = budgets.find(({ name }) => toSlug(name) === toSlug(BUDGET_NAME));
  if (!budget) throw new Error(`${BUDGET_NAME} budget is missing`);
  const share = { name: budget.name, allocated: budget.allocated };

  const savingsWallets = (wallets ?? [])
    .filter(({ saved }) => compareMoney(saved, '0') > 0)
    .toSorted((a, b) => compareMoney(b.saved, a.saved));
  const saved = addMoney(...savingsWallets.map((wallet) => wallet.saved));
  const lead = getSavedLead(budget, saved, {
    name: budget.name,
    end: cutoff.end,
    hasSalary: cutoff.incomeId !== '',
  });
  const own = budget.categories.filter(({ kind }) => kind === 'goal' || kind === 'regular');
  const goals = own.filter(({ kind }) => kind === 'goal').toSorted(byReachedLast);
  const others = own.filter(({ kind }) => kind === 'regular');
  const overSet = getOverSetTotal(own, budget.allocated);
  const hasLeftover = last !== null && compareMoney(last.left, '0') > 0;
  const next = paydays.findLast(({ isUpcoming, day }) => isUpcoming && day !== null);
  const perPayday = next?.shares.find(({ budgetId }) => budgetId === budget.id)?.amount ?? '0.00';
  const free = compareMoney(budget.left, '0') < 0 ? '0.00' : budget.left;
  const history = logs?.filter(
    ({ budgetId, datedOn }) => budgetId === budget.id && datedOn >= cutoff.start,
  );
  const savingsWalletId = savingsWallets[0]?.id ?? wallets?.[0]?.id ?? '';
  const spendingWalletId =
    options.walletId === savingsWalletId
      ? (wallets?.find(({ id }) => id !== savingsWalletId)?.id ?? options.walletId)
      : options.walletId;

  const renderRow = (category: CategoryUsage) => (
    <CustomCategoryItem
      key={category.id}
      category={category}
      mode="goals"
      share={share}
      view={toGoalView(category)}
      action={
        category.kind === 'goal' && !isGoalReached(category) && wallets ? (
          <CustomCategoryAction
            category={category}
            intent="add-money"
            wallets={wallets}
            walletId={options.walletId}
            today={options.today}
          />
        ) : null
      }
    />
  );

  const addButton = (
    <CustomNewItem
      budgetId={budget.id}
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
      feature={
        <>
          {hasLeftover && wallets ? (
            <div className="flex flex-col gap-3 rounded-2xl bg-card p-4">
              <p className="text-base tabular-nums">
                {formatPeso(last.left)} left from the pay period that ended {formatDay(last.end)}
              </p>
              <CustomLeftoverButton
                incomeId={last.incomeId}
                left={last.left}
                wallets={wallets}
                fromWalletId={spendingWalletId}
                toWalletId={savingsWalletId}
              />
            </div>
          ) : null}
          {wallets ? (
            <CustomSavingsWallets wallets={savingsWallets} shown={hasLeftover ? 3 : 4} />
          ) : (
            <CustomPartError title="Savings wallets did not load" />
          )}
        </>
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
              icon={<PiggyBank />}
              title="No goals yet"
              hint="Add an emergency fund or something you are saving for. A target is optional."
              action={addButton}
            />
          }
        >
          {own.length > 0 ? (
            <>
              {goals.length > 0 ? (
                <CustomItemGroup title={others.length > 0 ? 'Goals' : undefined}>
                  {goals.map(renderRow)}
                </CustomItemGroup>
              ) : null}
              {others.length > 0 ? (
                <CustomItemGroup title={goals.length > 0 ? 'Categories' : undefined}>
                  {others.map(renderRow)}
                </CustomItemGroup>
              ) : null}
            </>
          ) : null}
        </CustomItemList>
      }
      more={
        <>
          <CustomMoreFold title="Check a price">
            <div className="px-4 pt-1 pb-4 md:px-0">
              <CustomAffordCheck
                budgetName={budget.name}
                free={free}
                perPayday={perPayday}
                nextPayday={cutoff.nextPayday}
              />
            </div>
          </CustomMoreFold>
          {history ? (
            <CustomBudgetHistory count={history.length}>
              <CustomLogList logs={history} options={options} />
            </CustomBudgetHistory>
          ) : (
            <CustomPartError title="Transactions did not load" />
          )}
        </>
      }
    />
  );
};

export default SavingsPage;

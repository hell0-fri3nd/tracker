import type { Metadata } from 'next';

import { Plus, Receipt } from 'lucide-react';

import CustomCategoryItem from '@/app/(protected)/(portal)/(finances)/income/components/custom-category-item';
import {
  getCurrentCutoff,
  getDailyPlan,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listLogs } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomCategoryAction from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-category-action';
import CustomRecentLogs from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-recent-logs';
import { loadExpenseOptions } from '@/app/(protected)/(portal)/(finances)/wallets/logs/lib/load-expense-options';
import CustomBudgetLead from '@/components/custom/custom-budget-lead';
import CustomBudgetPage from '@/components/custom/custom-budget-page';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomExpenseLink from '@/components/custom/custom-expense-link';
import CustomFold from '@/components/custom/custom-fold';
import CustomItemGroup from '@/components/custom/custom-item-group';
import CustomItemList from '@/components/custom/custom-item-list';
import CustomOverSetNote from '@/components/custom/custom-over-set-note';
import CustomPartError from '@/components/custom/custom-part-error';
import { getLinkButtonClasses } from '@/components/custom/link-button-classes';
import { getBudgetLead } from '@/lib/budget-headline';
import { getOverSetTotal, listNames, toBillView, toSpendView } from '@/lib/budget-items';
import { isPaid, isToPay } from '@/lib/item-status';
import { toSlug } from '@/lib/slug';

import CustomDailyAmount from './components/custom-daily-amount';

const BUDGET_NAME = 'Expenses';

export const metadata: Metadata = { title: BUDGET_NAME };

const ExpensesPage = async () => {
  const [{ cutoff, budgets }, options, plan, logs] = await Promise.all([
    getCurrentCutoff(),
    loadExpenseOptions(),
    getDailyPlan().catch(() => null),
    listLogs().catch(() => null),
  ]);
  const budget = budgets.find(({ name }) => toSlug(name) === toSlug(BUDGET_NAME));
  if (!budget) throw new Error(`${BUDGET_NAME} budget is missing`);
  const itemWallets = options.wallets.map(({ id, name, icon }) => ({ id, name, icon }));
  const share = { name: budget.name, allocated: budget.allocated };

  const lead = getBudgetLead(budget, {
    name: budget.name,
    end: cutoff.end,
    hasSalary: cutoff.incomeId !== '',
  });
  const own = budget.categories.filter(({ kind }) => kind === 'bill' || kind === 'regular');
  const toPay = own.filter(isToPay);
  const paid = own.filter(isPaid);
  const everyday = own.filter(({ kind }) => kind === 'regular');
  const overSet = getOverSetTotal(own, budget.allocated);
  const history = logs?.filter(
    ({ budgetId, datedOn }) => budgetId === budget.id && datedOn >= cutoff.start,
  );
  const today = options.today;

  const renderAction = (category: (typeof own)[number]) => (
    <CustomCategoryAction
      category={category}
      intent="pay"
      today={today}
    />
  );

  const addButton = (
    <CustomExpenseLink
      target={{ budgetId: budget.id, categoryId: '' }}
      className={getLinkButtonClasses('outline')}
    >
      <Plus aria-hidden="true" className="size-5" />
      Add expense
    </CustomExpenseLink>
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
        plan ? (
          <CustomDailyAmount plan={plan} />
        ) : (
          <CustomPartError title="The amount a day did not load" />
        )
      }
      items={
        <CustomItemList
          title="Bills and categories"
          addButton={addButton}
          note={
            overSet ? (
              <CustomOverSetNote
                setTotal={overSet}
                allocated={budget.allocated}
                budgetName={budget.name}
              />
            ) : null
          }
          empty={
            <CustomEmptyState
              icon={<Receipt />}
              title="No categories in Expenses"
              hint="Add Food, Fare or a bill such as Rent to see where the money goes."
              action={addButton}
            />
          }
        >
          {own.length > 0 ? (
            <>
              {toPay.length > 0 ? (
                <CustomItemGroup title="To pay">
                  {toPay.map((category) => (
                    <CustomCategoryItem
                      key={category.id}
                      category={category}
                      wallets={itemWallets}
                      mode="expenses"
                      share={share}
                      view={toBillView(category)}
                      action={renderAction(category)}
                    />
                  ))}
                </CustomItemGroup>
              ) : null}
              {everyday.length > 0 ? (
                <CustomItemGroup title={toPay.length > 0 ? 'Categories' : undefined}>
                  {everyday.map((category) => (
                    <CustomCategoryItem
                      key={category.id}
                      category={category}
                      wallets={itemWallets}
                      mode="expenses"
                      share={share}
                      view={toSpendView(category)}
                    />
                  ))}
                </CustomItemGroup>
              ) : null}
              {paid.length > 0 ? (
                <div className="border-t">
                  <CustomFold
                    title={`${listNames(paid.map(({ name }) => name))} ${paid.length === 1 ? 'is' : 'are'} paid`}
                  >
                    <ul>
                      {paid.map((category) => (
                        <CustomCategoryItem
                          key={category.id}
                          category={category}
                          wallets={itemWallets}
                          mode="expenses"
                          share={share}
                          view={{ amountText: 'Paid', badge: 'Bill' }}
                        />
                      ))}
                    </ul>
                  </CustomFold>
                </div>
              ) : null}
            </>
          ) : null}
        </CustomItemList>
      }
    />
  );
};

export default ExpensesPage;

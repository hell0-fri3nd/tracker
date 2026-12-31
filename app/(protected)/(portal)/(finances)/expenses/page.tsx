import type { Metadata } from 'next';

import { Receipt } from 'lucide-react';

import CustomNewItem from '@/app/(protected)/(portal)/(finances)/income/categories/components/custom-new-item';
import CustomCategoryItem from '@/app/(protected)/(portal)/(finances)/income/components/custom-category-item';
import {
  getCurrentCutoff,
  getDailyPlan,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import {
  listLogs,
  listWalletHoldings,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomCategoryAction from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-category-action';
import CustomLogList from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-log-list';
import { loadExpenseOptions } from '@/app/(protected)/(portal)/(finances)/wallets/logs/lib/load-expense-options';
import CustomBudgetHistory from '@/components/custom/custom-budget-history';
import CustomBudgetLead from '@/components/custom/custom-budget-lead';
import CustomBudgetPage from '@/components/custom/custom-budget-page';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomFold from '@/components/custom/custom-fold';
import CustomItemGroup from '@/components/custom/custom-item-group';
import CustomItemList from '@/components/custom/custom-item-list';
import CustomOverSetNote from '@/components/custom/custom-over-set-note';
import CustomPartError from '@/components/custom/custom-part-error';
import { getBudgetLead } from '@/lib/budget-headline';
import { getOverSetTotal, listNames, toBillView, toSpendView } from '@/lib/budget-items';
import { isPaid, isToPay } from '@/lib/item-status';
import { toSlug } from '@/lib/slug';

import CustomDailyAmount from './components/custom-daily-amount';

const BUDGET_NAME = 'Expenses';

export const metadata: Metadata = { title: BUDGET_NAME };

const ExpensesPage = async () => {
  const [{ cutoff, budgets }, wallets, options, plan, logs] = await Promise.all([
    getCurrentCutoff(),
    listWalletHoldings(),
    loadExpenseOptions(),
    getDailyPlan().catch(() => null),
    listLogs().catch(() => null),
  ]);
  const budget = budgets.find(({ name }) => toSlug(name) === toSlug(BUDGET_NAME));
  if (!budget) throw new Error(`${BUDGET_NAME} budget is missing`);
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
      wallets={wallets}
      walletId={options.walletId}
      today={today}
    />
  );

  const addButton = (
    <CustomNewItem
      budgetId={budget.id}
      mode="expenses"
      share={share}
      label="Add category"
      title={`New category in ${budget.name}`}
    />
  );

  return (
    <CustomBudgetPage
      headerText={lead.headerText}
      isOver={lead.isOver}
      lead={<CustomBudgetLead {...lead} budgetName={budget.name} />}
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
      more={
        history ? (
          <CustomBudgetHistory count={history.length}>
            <CustomLogList logs={history} options={options} />
          </CustomBudgetHistory>
        ) : (
          <CustomPartError title="Transactions did not load" />
        )
      }
    />
  );
};

export default ExpensesPage;

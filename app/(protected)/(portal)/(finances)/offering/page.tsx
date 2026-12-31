import type { Metadata } from 'next';

import { HandHeart } from 'lucide-react';

import CustomNewItem from '@/app/(protected)/(portal)/(finances)/income/categories/components/custom-new-item';
import CustomCategoryItem from '@/app/(protected)/(portal)/(finances)/income/components/custom-category-item';
import { getCurrentCutoff } from '@/app/(protected)/(portal)/(finances)/income/interface';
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
import CustomItemGroup from '@/components/custom/custom-item-group';
import CustomItemList from '@/components/custom/custom-item-list';
import CustomOverSetNote from '@/components/custom/custom-over-set-note';
import CustomPartError from '@/components/custom/custom-part-error';
import { type BudgetLead, getBudgetLead } from '@/lib/budget-headline';
import { getOverSetTotal, toGiveView } from '@/lib/budget-items';
import { isMoreThanZero } from '@/lib/item-status';
import { toSlug } from '@/lib/slug';

import CustomGivenMark from './components/custom-given-mark';

const BUDGET_NAME = 'Offering';

export const metadata: Metadata = { title: BUDGET_NAME };

const OfferingPage = async () => {
  const [{ cutoff, budgets }, wallets, options, logs] = await Promise.all([
    getCurrentCutoff(),
    listWalletHoldings(),
    loadExpenseOptions(),
    listLogs().catch(() => null),
  ]);
  const budget = budgets.find(({ name }) => toSlug(name) === toSlug(BUDGET_NAME));
  if (!budget) throw new Error(`${BUDGET_NAME} budget is missing`);
  const share = { name: budget.name, allocated: budget.allocated };

  const own = budget.categories.filter(({ kind }) => kind === 'regular' || kind === 'bill');
  const set = own.filter(({ amount }) => amount !== null);
  const isAllGiven = set.length > 0 && set.every(({ missing }) => !isMoreThanZero(missing));
  const baseLead = getBudgetLead(budget, {
    name: budget.name,
    end: cutoff.end,
    hasSalary: cutoff.incomeId !== '',
  });
  const isDone = isAllGiven && !baseLead.isOver && baseLead.line.kind !== 'no-salary';
  const lead: BudgetLead = isDone
    ? { ...baseLead, line: { kind: 'done', text: 'Everything set for this pay period is given' } }
    : baseLead;
  const rows = own.toSorted(
    (a, b) => Number(isMoreThanZero(b.missing)) - Number(isMoreThanZero(a.missing)),
  );
  const overSet = getOverSetTotal(own, budget.allocated);
  const history = logs?.filter(
    ({ budgetId, datedOn }) => budgetId === budget.id && datedOn >= cutoff.start,
  );

  const addButton = (
    <CustomNewItem
      budgetId={budget.id}
      mode="offering"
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
      items={
        <CustomItemList
          title="Categories"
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
              icon={<HandHeart />}
              title="No categories in Offering"
              hint="Add Tithes or Offering with the amount you give each payday."
              action={addButton}
            />
          }
        >
          {rows.length > 0 ? (
            <CustomItemGroup>
              {rows.map((category) => {
                const isToGive = category.amount !== null && isMoreThanZero(category.missing);
                return (
                  <CustomCategoryItem
                    key={category.id}
                    category={category}
                    mode="offering"
                    share={share}
                    view={{ ...toGiveView(category), isDone: false }}
                    leading={
                      category.amount === null ? null : <CustomGivenMark isGiven={!isToGive} />
                    }
                    action={
                      isToGive ? (
                        <CustomCategoryAction
                          category={category}
                          intent="give"
                          wallets={wallets}
                          walletId={options.walletId}
                          today={options.today}
                        />
                      ) : null
                    }
                  />
                );
              })}
            </CustomItemGroup>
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

export default OfferingPage;

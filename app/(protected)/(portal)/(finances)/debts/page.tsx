import type { Metadata } from 'next';

import { CircleCheck, HandCoins } from 'lucide-react';

import { pickItemWallet } from '@/app/(protected)/(portal)/(finances)/income/categories/lib/category-draft';
import CustomNewItem from '@/app/(protected)/(portal)/(finances)/income/categories/components/custom-new-item';
import CustomCategoryItem from '@/app/(protected)/(portal)/(finances)/income/components/custom-category-item';
import {
  type BudgetUsage,
  type CategoryUsage,
  getCurrentCutoff,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { listLogs } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import CustomRecentLogs from '@/app/(protected)/(portal)/(finances)/wallets/logs/components/custom-recent-logs';
import { loadExpenseOptions } from '@/app/(protected)/(portal)/(finances)/wallets/logs/lib/load-expense-options';
import CustomBudgetLead from '@/components/custom/custom-budget-lead';
import CustomBudgetPage from '@/components/custom/custom-budget-page';
import CustomEmptyState from '@/components/custom/custom-empty-state';
import CustomItemGroup from '@/components/custom/custom-item-group';
import CustomItemList from '@/components/custom/custom-item-list';
import CustomPartError from '@/components/custom/custom-part-error';
import type { PickerWallet } from '@/components/custom/custom-wallet-picker';
import { getDebtLead } from '@/lib/budget-headline';
import { toDebtView } from '@/lib/budget-items';
import { isMoreThanZero, isPaidOff } from '@/lib/item-status';
import { addMoney, formatPeso } from '@/lib/money';
import { toSlug } from '@/lib/slug';

import CustomDebtPay from './components/custom-debt-pay';
import CustomPaidDebts from './components/custom-paid-debts';

const BUDGET_NAME = 'Debts';

export const metadata: Metadata = { title: BUDGET_NAME };

const renderDebt = (debt: CategoryUsage, budgets: BudgetUsage[], itemWallets: PickerWallet[]) => {
  if (isPaidOff(debt)) {
    return (
      <CustomCategoryItem
        key={debt.id}
        category={debt}
        wallets={itemWallets}
        mode="debt"
        view={{ amountText: 'Paid off', isDone: true }}
      />
    );
  }
  const setText =
    debt.amount !== null && isMoreThanZero(debt.missing)
      ? `${formatPeso(debt.missing)} set for this pay period`
      : null;

  return (
    <CustomCategoryItem
      key={debt.id}
      category={debt}
      wallets={itemWallets}
      mode="debt"
      view={toDebtView(debt, setText)}
      action={<CustomDebtPay debt={debt} budgets={budgets} />}
    />
  );
};

const getDebts = (budgets: BudgetUsage[]): CategoryUsage[] =>
  budgets.flatMap(({ categories }) => categories).filter(({ kind }) => kind === 'debt');

const DebtsPage = async () => {
  const current = getCurrentCutoff();
  const [{ cutoff, budgets }, options, logs] = await Promise.all([
    current,
    loadExpenseOptions(),
    current
      .then(({ budgets: all }) => listLogs({ categoryIds: getDebts(all).map(({ id }) => id) }))
      .catch(() => null),
  ]);
  const budget = budgets.find(({ name }) => toSlug(name) === toSlug(BUDGET_NAME));
  if (!budget) throw new Error(`${BUDGET_NAME} budget is missing`);
  const itemWallets = options.wallets.map(({ id, name, icon }) => ({ id, name, icon }));
  const itemWalletId = pickItemWallet(budget.categories, itemWallets, budget.id);

  const debts = getDebts(budgets);
  const open = debts.filter((debt) => !isPaidOff(debt));
  const paidOff = debts.filter(isPaidOff);
  const lead = getDebtLead(
    budget,
    {
      left: addMoney(...open.map(({ remaining }) => remaining ?? '0')),
      paid: addMoney(...open.map(({ progress }) => progress)),
      total: addMoney(...open.map(({ totalAmount }) => totalAmount ?? '0')),
    },
    budget.name,
  );
  const history = logs?.filter(({ datedOn }) => datedOn >= cutoff.start);

  const addButton = (
    <CustomNewItem
      budgetId={budget.id}
      walletId={itemWalletId}
      wallets={itemWallets}
      mode="debt"
      kind="debt"
      label="Add debt"
      title="New debt"
    />
  );

  return (
    <CustomBudgetPage
      headerText={lead.headerText}
      isOver={false}
      lead={
        <CustomBudgetLead
          {...lead}
          budgetName={budget.name}
          mark={
            open.length === 0 ? (
              <CircleCheck aria-hidden="true" className="size-8 self-center text-foreground" />
            ) : undefined
          }
        />
      }
      recent={
        history ? (
          <CustomRecentLogs logs={history} options={options} budgetName={budget.name} />
        ) : (
          <CustomPartError title="Transactions did not load" />
        )
      }
      items={
        <CustomItemList
          title="Debts"
          addButton={addButton}
          empty={
            <CustomEmptyState
              icon={<HandCoins />}
              title="No debts"
              hint="Add a debt to see what is left and pay it from any budget."
              action={addButton}
            />
          }
        >
          {open.length > 0 ? (
            <CustomItemGroup>{open.map((debt) => renderDebt(debt, budgets, itemWallets))}</CustomItemGroup>
          ) : null}
        </CustomItemList>
      }
      more={
        <CustomPaidDebts count={paidOff.length}>
          {paidOff.map((debt) => renderDebt(debt, budgets, itemWallets))}
        </CustomPaidDebts>
      }
    />
  );
};

export default DebtsPage;

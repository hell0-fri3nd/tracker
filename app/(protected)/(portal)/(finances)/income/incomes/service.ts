import 'server-only';

import {
  type AuditRecorder,
  listChanges,
  listValues,
  openAudit,
  recordDenied,
} from '@/app/(protected)/(portal)/(finances)/audit/interface';
import { listWallets } from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import {
  BUDGET_KEYS,
  type Budget,
  type BudgetKey,
  listBudgets,
} from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import { dayOfMonthOf, formatDay } from '@/lib/dates';
import { divideTakeHome } from '@/lib/divide-take-home';
import { AppError } from '@/lib/errors';
import { createId } from '@/lib/id';
import type { AllocationRow, DeductionRow, IncomeRow } from '@/lib/ledger';
import { addMoney, compareMoney, subtractMoney } from '@/lib/money';
import {
  canShareDate,
  getPaydayAfter,
  getPaydayOnOrBefore,
  getScheduledDate,
  getScheduleWindow,
} from '@/lib/paydays';
import { requireUser } from '@/lib/session';
import { getToday } from '@/lib/today';
import { db } from '@/prisma/db';

import { isUniqueViolation } from '../lib/is-unique-violation';
import {
  type AllocateIncome,
  type CreateIncome,
  type CreatePayday,
  type Payday,
  type PaydaySetup,
  type PaydayShare,
  type PaydaySwitch,
  SAME_DATE_MESSAGE,
  type SetupIncome,
  type UpdateIncome,
} from './schemas';

type IncomeKind = 'sahod' | 'recurring' | 'one_time';

type Mandatory = { name: string; amount: string };

type PaydayRow = IncomeRow & { kind: IncomeKind; isOn: boolean };

type TaxRow = { id: string; incomeId: string; name: string; amount: string };

type SavedShare = { id: string; incomeId: string; budget: BudgetKey; amount: string };

export type ReceivedShares = {
  walletId: string;
  shares: { budgetId: BudgetKey; amount: string }[];
};

type PaydayRows = { incomes: PaydayRow[]; taxes: TaxRow[]; shares: SavedShare[] };

export type PaydayLedger = {
  incomes: IncomeRow[];
  taxes: DeductionRow[];
  allocations: AllocationRow[];
};

export type Writer = Pick<typeof db, 'orm'>;

const MAX_PAYDAYS_MADE = 36;

const SALARY_NAME = 'Salary';

const PAYDAY_TAKEN_MESSAGE = 'You already have a payday on that day. Choose another day';

const GONE_MESSAGE = 'This payday no longer exists. Refresh the page.';

const toRow = (row: {
  id: string;
  walletId: string;
  kind: IncomeKind;
  name: string;
  amount: string;
  receivedOn: string;
  dayOfMonth: number | null;
  isOn: boolean;
}): PaydayRow => ({
  id: row.id,
  walletId: row.walletId,
  kind: row.kind,
  name: row.name,
  amount: row.amount,
  receivedOn: row.receivedOn,
  dayOfMonth: row.dayOfMonth,
  isOn: row.isOn,
  schedule: row.kind === 'one_time' ? 'once' : 'monthly',
});

const loadRows = async (userId: string): Promise<PaydayRows> => {
  const [incomes, taxes, shares] = await Promise.all([
    db.orm.finances.Income.where({ userId })
      .select('id', 'walletId', 'kind', 'name', 'amount', 'receivedOn', 'dayOfMonth', 'isOn')
      .orderBy([(row) => row.receivedOn.asc(), (row) => row.id.asc()])
      .all(),
    db.orm.finances.Tax.where({ userId })
      .select('id', 'incomeId', 'name', 'amount')
      .orderBy((row) => row.id.asc())
      .all(),
    db.orm.finances.Allocation.where({ userId })
      .select('id', 'incomeId', 'budget', 'amount')
      .orderBy((row) => row.id.asc())
      .all(),
  ]);
  return { incomes: incomes.map(toRow), taxes, shares };
};

const listTaxes = (taxes: TaxRow[], incomeId: string): Mandatory[] =>
  taxes
    .filter((tax) => tax.incomeId === incomeId)
    .map(({ name, amount }) => ({ name, amount }));

const listDeductions = (
  taxes: TaxRow[],
  incomeId: string,
): { id: string; name: string; amount: string }[] =>
  taxes
    .filter((tax) => tax.incomeId === incomeId)
    .map(({ id, name, amount }) => ({ id, name, amount }));

const getTakeHome = (income: Pick<IncomeRow, 'amount'>, deductions: Mandatory[]): string =>
  subtractMoney(income.amount, addMoney(...deductions.map(({ amount }) => amount)));

const getShares = (takeHome: string, budgets: Budget[]): PaydayShare[] => {
  const amounts = divideTakeHome(takeHome, budgets);
  return budgets.map(({ id, name, percent }) => ({
    budgetId: id,
    name,
    percent,
    amount: amounts.get(id) ?? '0.00',
  }));
};

const toPercent = (amount: string, takeHome: string): number | null =>
  compareMoney(takeHome, '0') > 0
    ? Math.round((Number(amount) / Number(takeHome)) * 10000) / 100
    : null;

const isSamePlan = (saved: SavedShare[], planned: PaydayShare[]): boolean =>
  saved.length === planned.length &&
  planned.every(({ budgetId, amount }) =>
    saved.some((share) => share.budget === budgetId && compareMoney(share.amount, amount) === 0),
  );

const readShares = (
  saved: SavedShare[],
  incomeId: string,
  takeHome: string,
  budgets: Budget[],
): PaydayShare[] => {
  const own = saved.filter((share) => share.incomeId === incomeId);
  if (own.length === 0) return getShares(takeHome, budgets);
  return budgets.map(({ id, name, percent }) => {
    const amount = own.find(({ budget }) => budget === id)?.amount ?? '0.00';
    return {
      budgetId: id,
      name,
      percent: percent === null ? null : toPercent(amount, takeHome),
      amount,
    };
  });
};

const planShares = (
  takeHome: string,
  budgets: Budget[],
): { budgetId: BudgetKey; amount: string }[] => {
  const amounts = divideTakeHome(takeHome, budgets);
  return budgets.map(({ id }) => ({ budgetId: id, amount: amounts.get(id) ?? '0.00' }));
};

const insertShares = async (
  writer: Writer,
  userId: string,
  incomeId: string,
  shares: { budgetId: BudgetKey; amount: string }[],
): Promise<void> => {
  for (const { budgetId, amount } of shares) {
    await writer.orm.finances.Allocation.create({
      userId,
      createdBy: userId,
      incomeId,
      budget: budgetId,
      amount: addMoney(amount),
    });
  }
};

const latestOf = (rows: PaydayRow[]): PaydayRow | null =>
  rows.toSorted((a, b) => b.receivedOn.localeCompare(a.receivedOn))[0] ?? null;

const listDefaults = (incomes: PaydayRow[]): PaydayRow[] =>
  [
    ...Map.groupBy(
      incomes.filter(({ kind, dayOfMonth }) => kind === 'sahod' && dayOfMonth !== null),
      ({ dayOfMonth }) => dayOfMonth,
    ).values(),
  ]
    .flatMap((rows) => latestOf(rows) ?? [])
    .toSorted((a, b) => (a.dayOfMonth ?? 0) - (b.dayOfMonth ?? 0));

const listRepeating = (incomes: PaydayRow[]): PaydayRow[] =>
  [
    ...Map.groupBy(
      incomes.filter(({ kind, dayOfMonth }) => kind !== 'one_time' && dayOfMonth !== null),
      ({ kind, name, dayOfMonth }) => `${kind} ${name} ${dayOfMonth}`,
    ).values(),
  ].flatMap((rows) => latestOf(rows) ?? []);

const keepPositive = (deductions: Mandatory[]): Mandatory[] =>
  deductions.filter(({ amount }) => compareMoney(amount, '0') > 0);

const insertPayday = async (
  writer: Writer,
  userId: string,
  income: Omit<PaydayRow, 'id' | 'schedule' | 'isOn'>,
  deductions: Mandatory[],
  budgets: Budget[],
): Promise<string> => {
  const created = await writer.orm.finances.Income.create({
    userId,
    createdBy: userId,
    walletId: income.walletId,
    kind: income.kind,
    name: income.name,
    amount: income.amount,
    receivedOn: income.receivedOn,
    dayOfMonth: income.dayOfMonth,
    isOn: true,
  });
  for (const { name, amount } of keepPositive(deductions)) {
    await writer.orm.finances.Tax.create({
      userId,
      createdBy: userId,
      incomeId: created.id,
      name,
      amount,
    });
  }
  const takeHome = getTakeHome(income, keepPositive(deductions));
  await insertShares(writer, userId, created.id, planShares(takeHome, budgets));
  return created.id;
};

const makeNext = async (
  userId: string,
  from: PaydayRow,
  deductions: Mandatory[],
  budgets: Budget[],
): Promise<PaydayRow | null> => {
  const scheduled =
    from.dayOfMonth === null ? null : getScheduledDate(from.receivedOn, [from.dayOfMonth]);
  const next =
    from.dayOfMonth === null || scheduled === null
      ? null
      : getPaydayAfter(scheduled, [from.dayOfMonth]);
  if (!next) return null;
  const made = { ...from, receivedOn: next.date };
  const audit = await openAudit();
  try {
    await db.transaction(async (tx) => {
      const id = await insertPayday(tx, userId, made, deductions, budgets);
      await recordPayday(audit, tx, id, made, deductions, 'Made the next payday');
    });
  } catch (error) {
    if (isUniqueViolation(error)) return null;
    throw error;
  }
  return made;
};

const makeDuePaydays = async (userId: string, rows: PaydayRows): Promise<boolean> => {
  const today = getToday();
  const due = listRepeating(rows.incomes).filter(
    ({ isOn, receivedOn }) => isOn && receivedOn <= today,
  );
  let isMade = false;
  if (due.length === 0) return isMade;
  const budgets = await listBudgets();

  for (const latest of due) {
    const deductions = listTaxes(rows.taxes, latest.id);
    let current: PaydayRow | null = latest;
    for (let made = 0; made < MAX_PAYDAYS_MADE && current && current.receivedOn <= today; made += 1) {
      current = await makeNext(userId, current, deductions, budgets);
      if (current) isMade = true;
    }
  }
  return isMade;
};

const readRows = async (userId: string): Promise<PaydayRows> => {
  const rows = await loadRows(userId);
  const isMade = await makeDuePaydays(userId, rows);
  return isMade ? loadRows(userId) : rows;
};

const assertWallet = async (walletId: string): Promise<void> => {
  const wallets = await listWallets();
  if (wallets.some(({ id }) => id === walletId)) return;
  throw new AppError('Choose a wallet', { walletId: 'Choose a wallet' });
};

const isUpcoming = (income: Pick<IncomeRow, 'receivedOn'>): boolean =>
  income.receivedOn > getToday();

const toTakenError = (error: unknown): unknown =>
  isUniqueViolation(error)
    ? new AppError(PAYDAY_TAKEN_MESSAGE, { day: PAYDAY_TAKEN_MESSAGE })
    : error;

const recordPayday = async (
  audit: AuditRecorder,
  writer: Writer,
  id: string,
  income: Omit<PaydayRow, 'id' | 'schedule' | 'isOn'>,
  deductions: Mandatory[],
  description: string,
): Promise<void> =>
  audit(
    {
      action: 'income.create',
      category: 'created',
      description,
      targetType: 'incomes',
      targetId: id,
      targetLabel: income.name,
      changes: listValues(
        {
          walletId: income.walletId,
          kind: income.kind,
          name: income.name,
          amount: income.amount,
          receivedOn: income.receivedOn,
          dayOfMonth: income.dayOfMonth,
          taxes: keepPositive(deductions).length,
        },
        'after',
      ),
    },
    writer,
  );

export const incomeService = {
  listPaydays: async (): Promise<Payday[]> => {
    const userId = await requireUser();
    const [rows, budgets, wallets] = await Promise.all([
      readRows(userId),
      listBudgets(),
      listWallets(),
    ]);
    const walletNames = new Map(wallets.map(({ id, name }) => [id, name]));
    const walletIcons = new Map(wallets.map(({ id, icon }) => [id, icon]));

    return rows.incomes
      .map((income): Payday => {
        const deductions = listDeductions(rows.taxes, income.id);
        const takeHome = getTakeHome(income, deductions);
        const shares = readShares(rows.shares, income.id, takeHome, budgets);

        return {
          id: income.id,
          name: income.name,
          amount: income.amount,
          receivedOn: income.receivedOn,
          day: income.dayOfMonth,
          walletId: income.walletId,
          walletName: walletNames.get(income.walletId) ?? 'Wallet',
          walletIcon: walletIcons.get(income.walletId) ?? 'wallet',
          deductions,
          takeHome,
          shares,
          unassigned: subtractMoney(takeHome, addMoney(...shares.map(({ amount }) => amount))),
          // The salary of a payday; a monthly income such as a rice allowance repeats
          // too, but it is extra money with its own name, not the salary
          isDefault: income.kind === 'sahod',
          isUpcoming: isUpcoming(income),
        };
      })
      .toSorted((a, b) => b.receivedOn.localeCompare(a.receivedOn));
  },

  listSetups: async (): Promise<PaydaySetup[]> => {
    const userId = await requireUser();
    const [rows, wallets] = await Promise.all([readRows(userId), listWallets()]);
    const walletNames = new Map(wallets.map(({ id, name }) => [id, name]));

    return listDefaults(rows.incomes).flatMap((income) => {
      const day = income.dayOfMonth;
      if (day === null) return [];
      const deductions = listDeductions(rows.taxes, income.id);
      return [
        {
          id: income.id,
          day,
          amount: income.amount,
          walletId: income.walletId,
          walletName: walletNames.get(income.walletId) ?? 'Wallet not available',
          deductions,
          takeHome: getTakeHome(income, deductions),
          isOn: income.isOn,
          nextDate: getPaydayAfter(getToday(), [day])?.date ?? getToday(),
        },
      ];
    });
  },

  readLedger: async (): Promise<PaydayLedger> => {
    const userId = await requireUser();
    const [rows, budgets] = await Promise.all([readRows(userId), listBudgets()]);
    const today = getToday();

    const taxes = rows.incomes.flatMap((income) =>
      rows.taxes
        .filter(({ incomeId }) => incomeId === income.id)
        .map(
          ({ id, name, amount }): DeductionRow => ({
            id,
            walletId: income.walletId,
            incomeId: income.id,
            budgetId: null,
            categoryId: null,
            name,
            description: null,
            targetAmount: '0.00',
            amount,
            datedOn: income.receivedOn,
            schedule: income.schedule,
          }),
        ),
    );

    const allocations = rows.incomes
      .filter(({ receivedOn }) => receivedOn <= today)
      .flatMap((income) => {
        const takeHome = getTakeHome(income, listTaxes(rows.taxes, income.id));
        return readShares(rows.shares, income.id, takeHome, budgets).map(
          ({ budgetId, percent, amount }): AllocationRow => ({
            id: createId(),
            incomeId: income.id,
            budgetId,
            percent,
            amount,
          }),
        );
      });

    const incomes = rows.incomes.map(
      ({ id, walletId, kind, name, amount, receivedOn, schedule, dayOfMonth }): IncomeRow => ({
        id,
        walletId,
        name,
        amount,
        receivedOn,
        schedule,
        dayOfMonth: kind === 'sahod' ? dayOfMonth : null,
      }),
    );

    return { incomes, taxes, allocations };
  },

  findCurrentId: async (): Promise<string | null> => {
    const userId = await requireUser();
    const { incomes } = await readRows(userId);
    const today = getToday();
    const received = incomes.filter(({ receivedOn }) => receivedOn <= today);
    return (latestOf(received) ?? incomes[0])?.id ?? null;
  },

  setOn: async ({ day, isOn }: PaydaySwitch): Promise<void> => {
    const userId = await requireUser();
    const { incomes, taxes } = await loadRows(userId);
    const group = incomes.filter((row) => row.kind === 'sahod' && row.dayOfMonth === day);
    const latest = latestOf(group);
    if (!latest) throw new AppError(GONE_MESSAGE);

    const audit = await openAudit();
    const recordSwitch = async (writer: Writer, id: string, removed: number): Promise<void> =>
      audit(
        {
          action: isOn ? 'income.turn_on' : 'income.turn_off',
          category: 'updated',
          description: isOn
            ? 'Turned a payday on'
            : `Turned a payday off and removed ${removed} upcoming`,
          targetType: 'incomes',
          targetId: id,
          targetLabel: latest.name,
          changes: { isOn: { before: !isOn, after: isOn } },
        },
        writer,
      );

    if (!isOn) {
      await db.transaction(async (tx) => {
        const upcoming = group.filter(isUpcoming).map(({ id }) => id);
        if (upcoming.length > 0) {
          await tx.orm.finances.Income.where({ userId })
            .where((row) => row.id.in(upcoming))
            .deleteAll();
        }
        const kept = latestOf(group.filter((row) => !isUpcoming(row)));
        if (kept) await tx.orm.finances.Income.where({ userId, id: kept.id }).updateFirst({ isOn: false });
        await recordSwitch(tx, kept?.id ?? latest.id, upcoming.length);
      });
      return;
    }

    await db.transaction(async (tx) => {
      await tx.orm.finances.Income.where({ userId, id: latest.id }).updateFirst({ isOn: true });
      await recordSwitch(tx, latest.id, 0);
    });
    if (isUpcoming(latest)) return;
    const next = getPaydayAfter(getToday(), [day]);
    if (!next) return;
    const budgets = await listBudgets();
    try {
      await db.transaction(async (tx) => {
        const made = { ...latest, receivedOn: next.date };
        const deductions = listTaxes(taxes, latest.id);
        const id = await insertPayday(tx, userId, made, deductions, budgets);
        await recordPayday(audit, tx, id, made, deductions, 'Made the next payday');
      });
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  },

  createDefault: async ({ day, amount, walletId, deductions }: CreatePayday): Promise<void> => {
    const userId = await requireUser();
    const { incomes } = await readRows(userId);
    await assertWallet(walletId);
    const defaults = listDefaults(incomes);
    if (defaults.length >= 2) throw new AppError('Use 2 paydays or fewer');
    const isTaken = defaults.some(({ dayOfMonth }) => dayOfMonth === day);
    if (isTaken) throw new AppError(PAYDAY_TAKEN_MESSAGE, { day: PAYDAY_TAKEN_MESSAGE });
    const isSharingDate = defaults.some(
      ({ dayOfMonth }) => dayOfMonth !== null && canShareDate(dayOfMonth, day),
    );
    if (isSharingDate) throw new AppError(SAME_DATE_MESSAGE, { day: SAME_DATE_MESSAGE });
    const next = getPaydayAfter(getToday(), [day]);
    if (!next) throw new AppError('Choose a day from 1 to 31', { day: 'Choose a day from 1 to 31' });
    const budgets = await listBudgets();
    const audit = await openAudit();
    const income = {
      walletId,
      kind: 'sahod' as const,
      name: SALARY_NAME,
      amount,
      receivedOn: next.date,
      dayOfMonth: day,
    };

    try {
      await db.transaction(async (tx) => {
        const id = await insertPayday(tx, userId, income, deductions, budgets);
        await recordPayday(audit, tx, id, income, deductions, 'Added a payday');
      });
    } catch (error) {
      throw toTakenError(error);
    }
  },

  create: async ({ deductions, isMonthly, isAlsoToday, ...input }: CreateIncome): Promise<void> => {
    const userId = await requireUser();
    await assertWallet(input.walletId);
    const budgets = await listBudgets();
    const audit = await openAudit();
    const income = {
      walletId: input.walletId,
      kind: isMonthly ? ('recurring' as const) : ('one_time' as const),
      name: input.name,
      amount: input.amount,
      receivedOn: input.receivedOn,
      dayOfMonth: isMonthly ? dayOfMonthOf(input.receivedOn) : null,
    };
    const description = isMonthly ? 'Added a monthly income' : 'Added an income';
    const today = getToday();
    // This month's is already in hand: it is made today as well, once, and the
    // monthly one starts on its own first date
    const todayIncome =
      isMonthly && isAlsoToday && input.receivedOn > today
        ? { ...income, kind: 'one_time' as const, receivedOn: today, dayOfMonth: null }
        : null;
    try {
      await db.transaction(async (tx) => {
        const id = await insertPayday(tx, userId, income, deductions, budgets);
        await recordPayday(audit, tx, id, income, deductions, description);
        if (todayIncome) {
          const todayId = await insertPayday(tx, userId, todayIncome, deductions, budgets);
          await recordPayday(audit, tx, todayId, todayIncome, deductions, 'Added an income');
        }
      });
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
      const message = `You already have ${input.name} on that day. Use another name`;
      throw new AppError(message, { name: message });
    }
  },

  update: async ({
    id,
    day,
    receivedOn,
    amount,
    walletId,
    deductions,
  }: UpdateIncome): Promise<void> => {
    const userId = await requireUser();
    const [{ incomes, taxes, shares }, budgets] = await Promise.all([
      loadRows(userId),
      listBudgets(),
    ]);
    const current = incomes.find((income) => income.id === id);
    if (!current) {
      await recordDenied({ targetType: 'incomes', targetId: id });
      throw new AppError(GONE_MESSAGE);
    }
    await assertWallet(walletId);
    const saved = shares.filter((share) => share.incomeId === id);
    const oldTakeHome = getTakeHome(current, listTaxes(taxes, id));
    const isPlanSplit =
      saved.length === 0 || isSamePlan(saved, getShares(oldTakeHome, budgets));

    const next = day === null ? null : getPaydayAfter(getToday(), [day]);
    const isDateTyped = receivedOn !== null && receivedOn !== current.receivedOn;
    const isDayChanged =
      day !== null && current.dayOfMonth !== null && day !== current.dayOfMonth;
    const income: PaydayRow = {
      ...current,
      amount,
      walletId,
      dayOfMonth: current.dayOfMonth === null ? null : (day ?? current.dayOfMonth),
      receivedOn: isDateTyped
        ? receivedOn
        : isUpcoming(current) && next
          ? next.date
          : current.receivedOn,
    };
    // A salary or monthly income may come a few days early or late, but it stays the
    // same payday: its date must stay nearer its own scheduled date than any other.
    // When its monthly day changes too, the typed date is simply this one's date.
    if (isDateTyped && current.dayOfMonth !== null && !isDayChanged) {
      const days = [current.dayOfMonth];
      const scheduled = getScheduledDate(current.receivedOn, days);
      if (scheduled !== null && getScheduledDate(receivedOn, days) !== scheduled) {
        const { first, last } = getScheduleWindow(scheduled, days);
        const message = `Choose a date from ${formatDay(first)} to ${formatDay(last)}`;
        throw new AppError(message, { receivedOn: message });
      }
    }
    // The other copies of this same payday, such as the upcoming Jan 30 of a Dec 30
    // salary, move with it: they are never "another payday on that day".
    const isSameSeries = (row: PaydayRow): boolean =>
      row.kind === current.kind &&
      row.name === current.name &&
      row.dayOfMonth === current.dayOfMonth;
    const isTaken = incomes.some(
      (row) =>
        row.id !== id &&
        !isSameSeries(row) &&
        // Only two salaries cannot share a day: a rice allowance or side job may
        // come on a payday. Two incomes of one name on one date are stopped by
        // uq_incomes_user_id_name_received_on.
        row.kind === 'sahod' &&
        income.kind === 'sahod' &&
        row.dayOfMonth !== null &&
        income.dayOfMonth !== null &&
        (row.receivedOn === income.receivedOn ||
          (row.dayOfMonth === income.dayOfMonth && isUpcoming(row))),
    );
    if (isTaken) throw new AppError(PAYDAY_TAKEN_MESSAGE, { day: PAYDAY_TAKEN_MESSAGE });
    const isSharingDate = listDefaults(incomes).some(
      (row) =>
        row.id !== id &&
        row.dayOfMonth !== current.dayOfMonth &&
        income.kind === 'sahod' &&
        row.dayOfMonth !== null &&
        income.dayOfMonth !== null &&
        canShareDate(row.dayOfMonth, income.dayOfMonth),
    );
    if (isSharingDate) throw new AppError(SAME_DATE_MESSAGE, { day: SAME_DATE_MESSAGE });

    const siblings = incomes.filter(
      (row) => row.id !== id && isSameSeries(row) && current.dayOfMonth !== income.dayOfMonth,
    );
    const pastIds = siblings.filter((row) => !isUpcoming(row)).map((row) => row.id);
    // A changed day applies from the next payday: copies not yet received move to
    // the new day, in order, so none keeps its old date.
    const moved = siblings
      .filter(isUpcoming)
      .toSorted((a, b) => a.receivedOn.localeCompare(b.receivedOn))
      .reduce<{ id: string; receivedOn: string }[]>((list, row) => {
        const from = list.at(-1)?.receivedOn ?? (isUpcoming(income) ? income.receivedOn : getToday());
        const date = income.dayOfMonth === null ? null : getPaydayAfter(from, [income.dayOfMonth]);
        return date ? [...list, { id: row.id, receivedOn: date.date }] : list;
      }, []);

    const audit = await openAudit();
    try {
      await db.transaction(async (tx) => {
        const fields = {
          amount: income.amount,
          walletId: income.walletId,
          dayOfMonth: income.dayOfMonth,
          receivedOn: income.receivedOn,
        };
        const saved = await tx.orm.finances.Income.where({ userId, id }).updateFirst(fields);
        if (!saved) throw new AppError(GONE_MESSAGE);
        await audit(
          {
            action: 'income.update',
            category: 'updated',
            description: 'Changed a payday',
            targetType: 'incomes',
            targetId: id,
            targetLabel: current.name,
            changes: listChanges(
              {
                amount: current.amount,
                walletId: current.walletId,
                dayOfMonth: current.dayOfMonth,
                receivedOn: current.receivedOn,
                taxes: listTaxes(taxes, id).length,
              },
              { ...fields, taxes: keepPositive(deductions).length },
            ),
          },
          tx,
        );
        if (pastIds.length > 0) {
          await tx.orm.finances.Income.where({ userId })
            .where((row) => row.id.in(pastIds))
            .updateAll({ dayOfMonth: income.dayOfMonth });
        }
        for (const row of moved) {
          await tx.orm.finances.Income.where({ userId, id: row.id }).updateFirst({
            dayOfMonth: income.dayOfMonth,
            receivedOn: row.receivedOn,
          });
        }
        await tx.orm.finances.Tax.where({ userId, incomeId: id }).deleteAll();
        for (const { name, amount: taxAmount } of keepPositive(deductions)) {
          await tx.orm.finances.Tax.create({
            userId,
            createdBy: userId,
            incomeId: id,
            name,
            amount: taxAmount,
          });
        }
        if (isPlanSplit) {
          const takeHome = getTakeHome(income, keepPositive(deductions));
          await tx.orm.finances.Allocation.where({ userId, incomeId: id }).deleteAll();
          await insertShares(tx, userId, id, planShares(takeHome, budgets));
        }
      });
    } catch (error) {
      throw toTakenError(error);
    }
  },

  allocate: async ({ incomeId, allocations }: AllocateIncome): Promise<void> => {
    const userId = await requireUser();
    const income = await db.orm.finances.Income.where({ userId, id: incomeId }).select('id').first();
    if (!income) throw new AppError(GONE_MESSAGE);
    const shares = BUDGET_KEYS.map((budgetId) => ({
      budgetId,
      amount: allocations.find((row) => row.budgetId === budgetId)?.amount ?? '0.00',
    }));
    await db.transaction(async (tx) => {
      await tx.orm.finances.Allocation.where({ userId, incomeId }).deleteAll();
      await insertShares(tx, userId, incomeId, shares);
    });
  },

  hasOwn: async (): Promise<boolean> => {
    const userId = await requireUser();
    const income = await db.orm.finances.Income.where({ userId }).select('id').first();
    return income !== null;
  },

  replaceAll: async (
    inputs: SetupIncome[],
    budgets: Budget[],
    client?: Writer,
  ): Promise<void> => {
    const userId = await requireUser();
    if (budgets.length === 0) throw new AppError('Add your budgets first.');
    const today = getToday();
    const days = inputs.map(({ day }) => day);
    const payDates = [getPaydayOnOrBefore(today, days), getPaydayAfter(today, days)];

    const paydays = payDates.flatMap((payday) => {
      const input = inputs.find(({ day }) => day === payday?.day);
      if (!payday || !input) return [];
      return [{ payday, input }];
    });

    const audit = await openAudit();
    const insertAll = async (writer: Writer): Promise<void> => {
      for (const { payday, input } of paydays) {
        const income = {
          walletId: input.walletId,
          kind: 'sahod' as const,
          name: SALARY_NAME,
          amount: input.amount,
          receivedOn: payday.date,
          dayOfMonth: payday.day,
        };
        const id = await insertPayday(writer, userId, income, input.deductions, budgets);
        await recordPayday(audit, writer, id, income, input.deductions, 'Added a payday');
      }
    };

    if (client) {
      await insertAll(client);
      return;
    }
    await db.transaction(insertAll);
  },

  findCurrentIdWith: async (client: Writer): Promise<string | null> => {
    const userId = await requireUser();
    const today = getToday();
    const received = await client.orm.finances.Income.where({ userId })
      .where((row) => row.receivedOn.lte(today))
      .select('id')
      .orderBy([(row) => row.receivedOn.desc(), (row) => row.id.desc()])
      .first();
    if (received) return received.id;
    const first = await client.orm.finances.Income.where({ userId })
      .select('id')
      .orderBy([(row) => row.receivedOn.asc(), (row) => row.id.asc()])
      .first();
    return first?.id ?? null;
  },

  findReceivedShares: async (client: Writer): Promise<ReceivedShares | null> => {
    const userId = await requireUser();
    const income = await client.orm.finances.Income.where({ userId })
      .where((row) => row.receivedOn.lte(getToday()))
      .select('id', 'walletId')
      .orderBy([(row) => row.receivedOn.desc(), (row) => row.id.desc()])
      .first();
    if (!income) return null;
    const rows = await client.orm.finances.Allocation.where({ userId, incomeId: income.id })
      .select('budget', 'amount')
      .all();
    return {
      walletId: income.walletId,
      shares: rows.map(({ budget, amount }) => ({ budgetId: budget, amount })),
    };
  },

  removeAll: async (client: Writer): Promise<void> => {
    const userId = await requireUser();
    await client.orm.finances.Allocation.where({ userId }).deleteAll();
    await client.orm.finances.Tax.where({ userId }).deleteAll();
    await client.orm.finances.Income.where({ userId }).deleteAll();
  },
};

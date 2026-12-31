import 'server-only';

import { cache } from 'react';

import { z } from 'zod';

import {
  type AuditEvent,
  type AuditValue,
  listChanges,
  listValues,
  openAudit,
} from '@/app/(protected)/(portal)/(finances)/audit/interface';
import { AppError } from '@/lib/errors';
import { requireUser } from '@/lib/session';
import { db } from '@/prisma/db';

import { DEFAULT_HOME_LAYOUT, type HomeLayout, homeLayoutSchema } from './home-layout/schemas';
import type { BudgetKey, SplitMode } from './split/schemas';

export type BudgetSplits = Record<BudgetKey, string>;

export type SavedPreference = {
  splitMode: SplitMode;
  splits: BudgetSplits;
  homeLayout: HomeLayout;
  isScoldingOn: boolean;
};

export type NewPreference = {
  splitMode: SplitMode;
  splits: BudgetSplits;
};

export type Queryable = Pick<typeof db, 'orm'>;

const DEFAULT_PREFERENCE: SavedPreference = {
  splitMode: 'percent',
  splits: { offering: '10', savings: '20', expenses: '50', wants: '20', debts: '0' },
  homeLayout: DEFAULT_HOME_LAYOUT,
  isScoldingOn: true,
};

const NOT_SET_UP = 'Finish setting up your tracker first.';

const ALREADY_SAVED = 'Your setup is already saved. Change it in Payday or Preferences.';

const uniqueViolationSchema = z.object({ sqlState: z.literal('23505') });

const toHomeLayout = (value: unknown): HomeLayout => {
  const parsed = homeLayoutSchema.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_HOME_LAYOUT;
};

const toSplitColumns = (splits: BudgetSplits) => ({
  offeringSplit: splits.offering,
  savingsSplit: splits.savings,
  expensesSplit: splits.expenses,
  wantsSplit: splits.wants,
  debtsSplit: splits.debts,
});

const findOwn = cache(async (userId: string) =>
  db.orm.finances.Preference.where({ userId })
    .select(
      'splitMode',
      'offeringSplit',
      'savingsSplit',
      'expensesSplit',
      'wantsSplit',
      'debtsSplit',
      'homeLayout',
      'isScoldingOn',
    )
    .first(),
);

type PreferenceChange = {
  action: AuditEvent['action'];
  description: string;
  fields: Record<string, AuditValue>;
  save: (writer: Queryable, userId: string) => Promise<unknown>;
};

const updateOwn = async ({ action, description, fields, save }: PreferenceChange): Promise<void> => {
  const userId = await requireUser();
  const audit = await openAudit();
  const isSaved = await db.transaction(async (tx) => {
    const before = await tx.orm.finances.Preference.where({ userId })
      .select(
        'id',
        'splitMode',
        'offeringSplit',
        'savingsSplit',
        'expensesSplit',
        'wantsSplit',
        'debtsSplit',
        'homeLayout',
        'isScoldingOn',
      )
      .first();
    if (!before) return false;
    await save(tx, userId);
    await audit(
      {
        action,
        category: 'updated',
        description,
        targetType: 'preferences',
        targetId: before.id,
        changes: listChanges(
          { ...before, homeLayout: JSON.stringify(toHomeLayout(before.homeLayout)) },
          fields,
        ),
      },
      tx,
    );
    return true;
  });
  if (!isSaved) throw new AppError(NOT_SET_UP);
};

export const preferenceService = {
  has: async (): Promise<boolean> => {
    const userId = await requireUser();
    return (await findOwn(userId)) !== null;
  },

  get: async (): Promise<SavedPreference> => {
    const userId = await requireUser();
    const row = await findOwn(userId);
    if (!row) return DEFAULT_PREFERENCE;
    return {
      splitMode: row.splitMode,
      splits: {
        offering: row.offeringSplit,
        savings: row.savingsSplit,
        expenses: row.expensesSplit,
        wants: row.wantsSplit,
        debts: row.debtsSplit,
      },
      homeLayout: toHomeLayout(row.homeLayout),
      isScoldingOn: row.isScoldingOn,
    };
  },

  create: async ({ splitMode, splits }: NewPreference, client: Queryable = db): Promise<void> => {
    const userId = await requireUser();
    const audit = await openAudit();
    const save = async (writer: Queryable): Promise<void> => {
      const row = await writer.orm.finances.Preference.select('id').create({
        userId,
        createdBy: userId,
        splitMode,
        ...toSplitColumns(splits),
      });
      await audit(
        {
          action: 'preference.create',
          category: 'created',
          description: 'Saved how paydays are split',
          targetType: 'preferences',
          targetId: row.id,
          changes: listValues({ splitMode, ...toSplitColumns(splits) }, 'after'),
        },
        writer,
      );
    };
    try {
      await (client === db ? db.transaction(save) : save(client));
    } catch (error) {
      if (uniqueViolationSchema.safeParse(error).success) throw new AppError(ALREADY_SAVED);
      throw error;
    }
  },

  remove: async (client: Queryable = db): Promise<void> => {
    const userId = await requireUser();
    await client.orm.finances.Preference.where({ userId }).deleteAll();
  },

  updateSplit: async (splitMode: SplitMode, splits: BudgetSplits): Promise<void> =>
    updateOwn({
      action: 'preference.update_split',
      description: 'Changed how paydays are split',
      fields: { splitMode, ...toSplitColumns(splits) },
      save: (writer, userId) =>
        writer.orm.finances.Preference.where({ userId })
          .select('id')
          .updateFirst({ splitMode, ...toSplitColumns(splits) }),
    }),

  updateHomeLayout: async (homeLayout: HomeLayout): Promise<void> =>
    updateOwn({
      action: 'preference.update_home_layout',
      description: 'Changed the Home layout',
      fields: { homeLayout: JSON.stringify(homeLayout) },
      save: (writer, userId) =>
        writer.orm.finances.Preference.where({ userId }).select('id').updateFirst({ homeLayout }),
    }),

  updateScolding: async (isScoldingOn: boolean): Promise<void> =>
    updateOwn({
      action: 'preference.update_scolding',
      description: isScoldingOn ? 'Turned scolding on' : 'Turned scolding off',
      fields: { isScoldingOn },
      save: (writer, userId) =>
        writer.orm.finances.Preference.where({ userId }).select('id').updateFirst({ isScoldingOn }),
    }),
};

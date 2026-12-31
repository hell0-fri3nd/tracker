import 'server-only';

import {
  type AuditRecorder,
  listChanges,
  listValues,
  openAudit,
  recordDenied,
} from '@/app/(protected)/(portal)/(finances)/audit/interface';
import { AppError } from '@/lib/errors';
import { compareMoney } from '@/lib/money';
import { requireUser } from '@/lib/session';
import { db } from '@/prisma/db';

import { toDatedOn } from '../lib/dated-on';
import { getPlainIcon } from '../lib/plain-icon';
import {
  type AddWallet,
  type CreateWallet,
  type UpdateWallet,
  type Wallet,
  type WalletIcon,
  walletIconSchema,
} from '../schemas';

export type Writer = Pick<typeof db, 'orm'>;

export const OPENING_BALANCE_NAME = 'Opening balance';

const COUNT_EVERY_DAY = '1970-01-01';

const GONE_MESSAGE = 'This wallet no longer exists. Refresh the page.';

type WalletRow = {
  id: string;
  name: string;
  description: string | null;
  kind: Wallet['kind'];
  icon: string;
  createdAt: Date;
};

type OpeningRow = { id: string; walletId: string | null; amount: string; createdAt: Date };

type SavedWallets = { wallets: Wallet[]; openingIds: Set<string> };

const getKind = (icon: WalletIcon): Wallet['kind'] =>
  getPlainIcon(icon) === 'landmark' ? 'bank' : 'wallet';

const readIcon = (row: WalletRow): WalletIcon => {
  const icon = walletIconSchema.safeParse(row.icon);
  if (icon.success) return icon.data;
  return row.kind === 'bank' ? 'landmark' : 'wallet';
};

const isOpeningOf = (wallet: WalletRow, row: OpeningRow): boolean =>
  row.walletId === wallet.id && row.createdAt.getTime() === wallet.createdAt.getTime();

const toWallet = (row: WalletRow, openings: OpeningRow[]): Wallet => {
  const opening = openings.find((candidate) => isOpeningOf(row, candidate));
  const openingBalance = opening?.amount ?? '0.00';
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    icon: readIcon(row),
    openingBalance,
    openedOn: opening ? toDatedOn(row.createdAt) : COUNT_EVERY_DAY,
    isSavings: false,
    note: row.description,
  };
};

const loadWallets = async (userId: string): Promise<SavedWallets> => {
  const [rows, openings] = await Promise.all([
    db.orm.finances.Wallet.where({ userId })
      .select('id', 'name', 'description', 'kind', 'icon', 'createdAt')
      .orderBy([(row) => row.createdAt.asc(), (row) => row.id.asc()])
      .all(),
    db.orm.finances.Transaction.where({ userId, budget: null })
      .where((row) => row.amount.gt('0'))
      .where((row) => row.walletId.isNotNull())
      .select('id', 'walletId', 'amount', 'createdAt')
      .all(),
  ]);
  const used = openings.filter((opening) => rows.some((row) => isOpeningOf(row, opening)));

  return {
    wallets: rows.map((row) => toWallet(row, used)),
    openingIds: new Set(used.map(({ id }) => id)),
  };
};

const assertNameIsFree = (wallets: Wallet[], name: string, id?: string): void => {
  const isTaken = wallets.some(
    (wallet) => wallet.id !== id && wallet.name.toLowerCase() === name.toLowerCase(),
  );
  if (!isTaken) return;

  const message = `You already have a wallet named ${name}`;
  throw new AppError(message, { name: message });
};

const insertWallet = async (
  writer: Writer,
  userId: string,
  input: Pick<CreateWallet, 'name' | 'icon' | 'openingBalance'> & { note: string | null },
): Promise<WalletRow & { openingBalance: string }> => {
  const created = await writer.orm.finances.Wallet.create({
    userId,
    createdBy: userId,
    name: input.name,
    description: input.note,
    kind: getKind(input.icon),
    icon: input.icon,
  });
  if (compareMoney(input.openingBalance, '0') > 0) {
    await writer.orm.finances.Transaction.create({
      userId,
      createdBy: userId,
      type: OPENING_BALANCE_NAME,
      walletId: created.id,
      budget: null,
      budgetId: null,
      name: OPENING_BALANCE_NAME,
      description: null,
      amount: input.openingBalance,
      createdAt: created.createdAt,
    });
  }
  return {
    id: created.id,
    name: created.name,
    description: created.description,
    kind: created.kind,
    icon: created.icon,
    createdAt: created.createdAt,
    openingBalance: input.openingBalance,
  };
};

const recordCreated = async (
  audit: AuditRecorder,
  writer: Writer,
  row: WalletRow & { openingBalance: string },
): Promise<void> =>
  audit(
    {
      action: 'wallet.create',
      category: 'created',
      description: 'Added a wallet',
      targetType: 'wallets',
      targetId: row.id,
      targetLabel: row.name,
      changes: listValues(
        {
          name: row.name,
          description: row.description,
          kind: row.kind,
          icon: row.icon,
          openingBalance: row.openingBalance,
        },
        'after',
      ),
    },
    writer,
  );

export const walletService = {
  list: async (): Promise<Wallet[]> => {
    const userId = await requireUser();
    return (await loadWallets(userId)).wallets;
  },

  listOpeningIds: async (): Promise<Set<string>> => {
    const userId = await requireUser();
    return (await loadWallets(userId)).openingIds;
  },

  create: async ({ note, ...input }: AddWallet): Promise<void> => {
    const userId = await requireUser();
    assertNameIsFree((await loadWallets(userId)).wallets, input.name);
    const audit = await openAudit();
    await db.transaction(async (tx) => {
      const row = await insertWallet(tx, userId, { ...input, note });
      await recordCreated(audit, tx, row);
    });
  },

  update: async ({ id, note, ...changes }: UpdateWallet): Promise<void> => {
    const userId = await requireUser();
    const { wallets } = await loadWallets(userId);
    const before = wallets.find((wallet) => wallet.id === id);
    if (!before) {
      await recordDenied({ targetType: 'wallets', targetId: id });
      throw new AppError(GONE_MESSAGE);
    }
    assertNameIsFree(wallets, changes.name, id);
    const audit = await openAudit();
    const fields = {
      name: changes.name,
      icon: changes.icon,
      kind: getKind(changes.icon),
      description: note,
    };
    const isSaved = await db.transaction(async (tx) => {
      const saved = await tx.orm.finances.Wallet.where({ userId, id })
        .select('id')
        .updateFirst(fields);
      if (!saved) return false;
      await audit(
        {
          action: 'wallet.update',
          category: 'updated',
          description: 'Changed a wallet',
          targetType: 'wallets',
          targetId: id,
          targetLabel: fields.name,
          changes: listChanges(
            { name: before.name, icon: before.icon, kind: before.kind, description: before.note },
            fields,
          ),
        },
        tx,
      );
      return true;
    });
    if (!isSaved) throw new AppError(GONE_MESSAGE);
  },

  replaceAll: async (inputs: CreateWallet[], client?: Writer): Promise<Wallet[]> => {
    const userId = await requireUser();
    const audit = await openAudit();
    const insertAll = async (writer: Writer): Promise<Wallet[]> => {
      const wallets: Wallet[] = [];
      for (const input of inputs) {
        const row = await insertWallet(writer, userId, { ...input, note: null });
        await recordCreated(audit, writer, row);
        const hasOpening = compareMoney(row.openingBalance, '0') > 0;
        wallets.push({
          id: row.id,
          name: row.name,
          kind: row.kind,
          icon: readIcon(row),
          openingBalance: hasOpening ? row.openingBalance : '0.00',
          openedOn: hasOpening ? toDatedOn(row.createdAt) : COUNT_EVERY_DAY,
          isSavings: input.isSavings,
          note: null,
        });
      }
      return wallets;
    };
    if (client) return insertAll(client);
    return db.transaction(insertAll);
  },

  hasOwn: async (): Promise<boolean> => {
    const userId = await requireUser();
    const wallet = await db.orm.finances.Wallet.where({ userId }).select('id').first();
    return wallet !== null;
  },

  removeAll: async (client: Writer): Promise<void> => {
    const userId = await requireUser();
    await client.orm.finances.Transaction.where({ userId }).deleteAll();
    await client.orm.finances.Wallet.where({ userId }).deleteAll();
  },
};

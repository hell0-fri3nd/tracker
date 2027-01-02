import 'server-only';

import {
  type AuditRecorder,
  listChanges,
  listValues,
  openAudit,
  recordDenied,
} from '@/app/(protected)/(portal)/(finances)/audit/interface';
import { AppError } from '@/lib/errors';
import { requireUser } from '@/lib/session';
import { db } from '@/prisma/db';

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

const GONE_MESSAGE = 'This wallet no longer exists. Refresh the page.';

type WalletRow = {
  id: string;
  name: string;
  description: string | null;
  kind: Wallet['kind'];
  icon: string;
  createdAt: Date;
};

const getKind = (icon: WalletIcon): Wallet['kind'] =>
  getPlainIcon(icon) === 'landmark' ? 'bank' : 'wallet';

const readIcon = (row: WalletRow): WalletIcon => {
  const icon = walletIconSchema.safeParse(row.icon);
  if (icon.success) return icon.data;
  return row.kind === 'bank' ? 'landmark' : 'wallet';
};

const toWallet = (row: WalletRow, isSavings = false): Wallet => ({
  id: row.id,
  name: row.name,
  kind: row.kind,
  icon: readIcon(row),
  isSavings,
  note: row.description,
});

const loadWallets = async (userId: string): Promise<Wallet[]> => {
  const rows = await db.orm.finances.Wallet.where({ userId })
    .select('id', 'name', 'description', 'kind', 'icon', 'createdAt')
    .orderBy([(row) => row.createdAt.asc(), (row) => row.id.asc()])
    .all();
  return rows.map((row) => toWallet(row));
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
  input: Pick<CreateWallet, 'name' | 'icon'> & { note: string | null },
): Promise<WalletRow> => {
  const created = await writer.orm.finances.Wallet.create({
    userId,
    createdBy: userId,
    name: input.name,
    description: input.note,
    kind: getKind(input.icon),
    icon: input.icon,
  });
  return {
    id: created.id,
    name: created.name,
    description: created.description,
    kind: created.kind,
    icon: created.icon,
    createdAt: created.createdAt,
  };
};

const recordCreated = async (
  audit: AuditRecorder,
  writer: Writer,
  row: WalletRow,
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
        },
        'after',
      ),
    },
    writer,
  );

export const walletService = {
  list: async (): Promise<Wallet[]> => {
    const userId = await requireUser();
    return loadWallets(userId);
  },

  create: async ({ note, ...input }: AddWallet): Promise<void> => {
    const userId = await requireUser();
    assertNameIsFree(await loadWallets(userId), input.name);
    const audit = await openAudit();
    await db.transaction(async (tx) => {
      const row = await insertWallet(tx, userId, { ...input, note });
      await recordCreated(audit, tx, row);
    });
  },

  update: async ({ id, note, ...changes }: UpdateWallet): Promise<void> => {
    const userId = await requireUser();
    const wallets = await loadWallets(userId);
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
        wallets.push(toWallet(row, input.isSavings));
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

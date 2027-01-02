import 'server-only';

import {
  type AuditRecorder,
  openAudit,
} from '@/app/(protected)/(portal)/(finances)/audit/interface';
import { deleteDebtsData } from '@/app/(protected)/(portal)/(finances)/debts/interface';
import { deleteExpensesData } from '@/app/(protected)/(portal)/(finances)/expenses/interface';
import {
  deleteIncomeData,
  listCategories,
  listPaydaySetups,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import { deleteOfferingData } from '@/app/(protected)/(portal)/(finances)/offering/interface';
import { deleteSavingsData } from '@/app/(protected)/(portal)/(finances)/savings/interface';
import {
  deleteWalletData,
  listLogs,
  listWallets,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { deleteWantsData } from '@/app/(protected)/(portal)/(finances)/wants/interface';
import { deletePreference } from '@/app/(protected)/(portal)/(settings)/preferences/interface';
import type { AuditEvent } from '@/lib/audit-context';
import { AppError, SignedOutError } from '@/lib/errors';
import { auth, requireUser } from '@/lib/session';
import { db } from '@/prisma/db';

import type { DataCounts, Profile } from './schemas';

const FRESH_SESSION_MS = 24 * 60 * 60 * 1000;

const SIGN_IN_AGAIN = 'For your safety, sign out and back in, then delete your account.';

const SIGN_IN_AGAIN_TO_CLEAR = 'For your safety, sign out and back in, then clear your data.';

type FinanceAuditEntry = Pick<AuditEvent, 'action' | 'description'>;

const DELETE_ENTRY: FinanceAuditEntry = {
  action: 'account.delete',
  description: 'Deleted the account and all its wallets, paydays, budgets and records',
};

const CLEAR_ENTRY: FinanceAuditEntry = {
  action: 'account.clear',
  description: 'Cleared all wallets, paydays, budgets and records, and kept the sign-in',
};

const getSignedInSession = async () => {
  const { data } = await auth.getSession();
  if (!data?.user?.id || !data.session) throw new SignedOutError();
  return data;
};

const assertFreshSession = (createdAt: Date | string, message: string) => {
  const age = Date.now() - new Date(createdAt).getTime();
  if (!Number.isFinite(age) || age >= FRESH_SESSION_MS) throw new AppError(message);
};

// Clears the finances only: every finances table, the preference included.
// Clear data stops here; Delete account runs this, then removes the sign-in and
// its sessions. Deleting the preference (budget split and its wallets) is what
// sends a cleared account back through onboarding.
const deleteFinanceRows = async (
  userId: string,
  audit: AuditRecorder,
  entry: FinanceAuditEntry,
): Promise<void> => {
  if (!userId) throw new SignedOutError();
  await db.transaction(async (tx) => {
    await audit(
      {
        ...entry,
        category: 'deleted',
        severity: 'warning',
        targetType: 'user',
        targetId: userId,
      },
      tx,
    );
    await deleteOfferingData(tx);
    await deleteSavingsData(tx);
    await deleteExpensesData(tx);
    await deleteWantsData(tx);
    await deleteDebtsData(tx);
    await deleteIncomeData(tx);
    await deleteWalletData(tx);
    await deletePreference(tx);
  });
};

const deleteAuthUser = async (): Promise<void> => {
  const { error } = await auth.deleteUser({});
  if (!error) return;
  if (error.code === 'SESSION_EXPIRED') throw new AppError(SIGN_IN_AGAIN);
  throw new Error(`Neon Auth deleteUser failed: ${error.status} ${error.code ?? ''}`.trim());
};

const endEverySession = async (): Promise<void> => {
  await auth.revokeOtherSessions({}).catch(() => null);
  const { error } = await auth.signOut();
  if (error) throw new Error(`Neon Auth signOut failed: ${error.status} ${error.code ?? ''}`.trim());
};

export const accountService = {
  getProfile: async (): Promise<Profile> => {
    const { user } = await getSignedInSession();
    return { name: user.name || user.email, email: user.email, image: user.image ?? null };
  },

  countData: async (): Promise<DataCounts | null> => {
    try {
      const [wallets, paydays, categories, logs] = await Promise.all([
        listWallets(),
        listPaydaySetups(),
        listCategories(),
        listLogs(),
      ]);
      return {
        wallets: wallets.length,
        paydays: paydays.length,
        categories: categories.length,
        transactions: logs.length,
      };
    } catch {
      return null;
    }
  },

  signOut: async (): Promise<void> => {
    const userId = await requireUser();
    const audit = await openAudit();
    await audit({
      action: 'session.sign_out',
      category: 'security',
      description: 'Signed out',
      targetType: 'user',
      targetId: userId,
    });
    const { error } = await auth.signOut();
    if (error) throw new Error(`Neon Auth signOut failed: ${error.status} ${error.code ?? ''}`.trim());
  },

  remove: async (): Promise<void> => {
    const { user, session } = await getSignedInSession();
    const audit = await openAudit();
    try {
      assertFreshSession(session.createdAt, SIGN_IN_AGAIN);
    } catch (error) {
      await audit({
        action: 'account.delete',
        category: 'security',
        description: 'Asked to delete the account with an old session',
        outcome: 'denied',
        severity: 'warning',
        reason: 'Session older than 24 hours',
        targetType: 'user',
        targetId: user.id,
      });
      throw error;
    }
    await deleteFinanceRows(user.id, audit, DELETE_ENTRY);
    try {
      await deleteAuthUser();
    } catch (error) {
      console.error(error);
      await audit({
        action: 'account.delete',
        category: 'security',
        description: 'Deleted the data but could not remove the sign-in, so signed out every session',
        outcome: 'failure',
        severity: 'error',
        ...(error instanceof Error ? { reason: error.message.slice(0, 200) } : {}),
        targetType: 'user',
        targetId: user.id,
      });
      await endEverySession();
    }
  },

  clear: async (): Promise<void> => {
    const { user, session } = await getSignedInSession();
    const audit = await openAudit();
    try {
      assertFreshSession(session.createdAt, SIGN_IN_AGAIN_TO_CLEAR);
    } catch (error) {
      await audit({
        action: 'account.clear',
        category: 'security',
        description: 'Asked to clear all data with an old session',
        outcome: 'denied',
        severity: 'warning',
        reason: 'Session older than 24 hours',
        targetType: 'user',
        targetId: user.id,
      });
      throw error;
    }
    await deleteFinanceRows(user.id, audit, CLEAR_ENTRY);
  },
};

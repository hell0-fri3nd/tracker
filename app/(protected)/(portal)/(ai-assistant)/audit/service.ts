import 'server-only';

import {
  type AuditContext,
  type AuditEvent,
  readAuditContext,
  toAuditRow,
} from '@/lib/audit-context';
import { db } from '@/prisma/db';

export type Writer = Pick<typeof db, 'orm'>;

export type AuditRecorder = (event: AuditEvent, writer?: Writer) => Promise<void>;

export type DeniedEvent = Pick<AuditEvent, 'targetType' | 'targetId' | 'reason'>;

const insert = async (writer: Writer, context: AuditContext, event: AuditEvent): Promise<void> => {
  await writer.orm.ai_assistant.AuditEvent.select('id').create(toAuditRow(context, event));
};

export const auditService = {
  open: async (): Promise<AuditRecorder> => {
    const context = await readAuditContext();
    return (event, writer = db) => insert(writer, context, event);
  },

  recordDenied: async ({ targetType, targetId, reason }: DeniedEvent): Promise<void> => {
    const context = await readAuditContext();
    await insert(db, context, {
      action: 'access.denied',
      category: 'security',
      description: 'Asked for a record that is not theirs or no longer exists',
      outcome: 'denied',
      severity: 'warning',
      targetType,
      targetId: targetId ?? null,
      reason: reason ?? 'Not found for the signed-in user',
    });
  },
};

import 'server-only';

import { type AuditRecorder, auditService, type DeniedEvent } from './service';

export type {
  AuditCategory,
  AuditChange,
  AuditChanges,
  AuditEvent,
  AuditValue,
} from '@/lib/audit-context';

export { listChanges, listValues } from '@/lib/audit-context';

export type { AuditRecorder, DeniedEvent, Writer as AuditWriter } from './service';

export const openAudit = async (): Promise<AuditRecorder> => auditService.open();

export const recordDenied = async (event: DeniedEvent): Promise<void> =>
  auditService.recordDenied(event);

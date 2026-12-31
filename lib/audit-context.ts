import 'server-only';

import { createHash, randomUUID } from 'node:crypto';
import { isIP } from 'node:net';

import { headers } from 'next/headers';
import { cache } from 'react';

import packageJson from '@/package.json' with { type: 'json' };

import { auth } from './session';

export type AuditCategory = 'created' | 'updated' | 'deleted' | 'security';

export type AuditOutcome = 'success' | 'failure' | 'denied';

export type AuditSeverity = 'info' | 'warning' | 'error' | 'critical';

export type AuditValue = string | number | boolean | null;

export type AuditChange = { before?: AuditValue; after?: AuditValue };

export type AuditChanges = Record<string, AuditChange>;

export type AuditEvent = {
  action: `${string}.${string}`;
  category: AuditCategory;
  description: string;
  targetType: string | null;
  targetId?: string | null;
  targetLabel?: string | null;
  changes?: AuditChanges | null;
  outcome?: AuditOutcome;
  severity?: AuditSeverity;
  reason?: string | null;
};

export type AuditContext = {
  actorType: 'user' | 'anonymous';
  actorId: string | null;
  actorEmail: string | null;
  sessionHash: string | null;
  sourceIp: string | null;
  userAgent: string | null;
  requestId: string;
  httpMethod: string | null;
  pagePath: string | null;
};

const SERVICE = packageJson.name.slice(0, 32);

const VERSION = packageJson.version.slice(0, 32);

const MAX_USER_AGENT = 512;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const readSession = cache(async () => {
  const { data } = await auth.getSession();
  return data ?? null;
});

const readIp = (list: Headers): string | null => {
  const forwarded = list.get('x-forwarded-for')?.split(',')[0]?.trim();
  const candidate = forwarded || list.get('x-real-ip')?.trim() || '';
  return isIP(candidate) ? candidate : null;
};

const readPagePath = (list: Headers): string | null => {
  const referer = list.get('referer');
  if (!referer) return null;
  try {
    return new URL(referer).pathname;
  } catch {
    return null;
  }
};

const readRequestId = cache((): string => randomUUID());

const hashSession = (id: string | undefined): string | null =>
  id ? createHash('sha256').update(id).digest('hex') : null;

export const readAuditContext = async (): Promise<AuditContext> => {
  const [list, session] = await Promise.all([headers(), readSession()]);
  const actorId = session?.user?.id ?? null;
  return {
    actorType: actorId ? 'user' : 'anonymous',
    actorId,
    actorEmail: actorId ? (session?.user?.email?.slice(0, 320) ?? null) : null,
    sessionHash: hashSession(session?.session?.id),
    sourceIp: readIp(list),
    userAgent: list.get('user-agent')?.slice(0, MAX_USER_AGENT) ?? null,
    requestId: readRequestId(),
    httpMethod: list.has('next-action') ? 'POST' : 'GET',
    pagePath: readPagePath(list),
  };
};

export const toAuditRow = (context: AuditContext, event: AuditEvent) => ({
  category: event.category,
  description: event.description,
  action: event.action.slice(0, 48),
  outcome: event.outcome ?? 'success',
  severity: event.severity ?? 'info',
  reason: event.reason ?? null,
  actorType: context.actorType,
  actorId: context.actorId,
  actorEmail: context.actorEmail,
  actorRole: null,
  sessionHash: context.sessionHash,
  targetType: event.targetType?.slice(0, 48) ?? null,
  targetId: event.targetId && UUID_PATTERN.test(event.targetId) ? event.targetId : null,
  targetLabel: event.targetLabel ?? null,
  changes: event.changes && Object.keys(event.changes).length > 0 ? event.changes : null,
  sourceIp: context.sourceIp,
  geoCountry: null,
  geoCity: null,
  userAgent: context.userAgent,
  requestId: context.requestId,
  httpMethod: context.httpMethod,
  httpPath: context.pagePath,
  httpStatus: null,
  pagePath: context.pagePath,
  service: SERVICE,
  source: 'web',
  version: VERSION,
  environment: (process.env.NODE_ENV ?? 'development').slice(0, 16),
});

const isSame = (before: AuditValue | undefined, after: AuditValue | undefined): boolean =>
  (before ?? null) === (after ?? null);

export const listChanges = (
  before: Record<string, AuditValue | undefined>,
  after: Record<string, AuditValue | undefined>,
): AuditChanges =>
  Object.fromEntries(
    Object.keys(after)
      .filter((key) => after[key] !== undefined && !isSame(before[key], after[key]))
      .map((key) => [key, { before: before[key] ?? null, after: after[key] ?? null }]),
  );

export const listValues = (
  values: Record<string, AuditValue | undefined>,
  side: 'before' | 'after',
): AuditChanges =>
  Object.fromEntries(
    Object.entries(values)
      .filter(([key, value]) => key !== 'id' && value !== undefined)
      .map(([key, value]) => [key, { [side]: value ?? null }]),
  );

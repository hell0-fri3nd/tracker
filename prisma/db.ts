import 'server-only';

import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';

import type { Contract } from '@/app/contract.d';
import contractJson from '@/app/contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

const withVerifiedSsl = (value: string): string => {
  const url = new URL(value);
  url.searchParams.set('sslmode', 'verify-full');
  return url.toString();
};

export const db = postgres({
  contract,
  url: withVerifiedSsl(process.env['DATABASE_URL']!),
});

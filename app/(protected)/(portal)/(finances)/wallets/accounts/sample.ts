import 'server-only';

import { z } from 'zod';

import { createSampleStore } from '@/lib/sample-store';

import { type Wallet, walletSchema } from '../schemas';

const OPENED_ON = '2026-10-31';

const SAMPLE_WALLETS: Wallet[] = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    name: 'BDO',
    kind: 'bank',
    icon: 'bdo',
    openingBalance: '9200.00',
    openedOn: OPENED_ON,
    isSavings: false,
    note: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    name: 'GoTyme',
    kind: 'wallet',
    icon: 'gotyme',
    openingBalance: '22600.00',
    openedOn: OPENED_ON,
    isSavings: true,
    note: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000004',
    name: 'Maya',
    kind: 'wallet',
    icon: 'maya',
    openingBalance: '3150.00',
    openedOn: OPENED_ON,
    isSavings: false,
    note: null,
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    name: 'Cash',
    kind: 'wallet',
    icon: 'banknote',
    openingBalance: '1840.00',
    openedOn: OPENED_ON,
    isSavings: false,
    note: null,
  },
];

export const walletStore = createSampleStore('wallets', z.array(walletSchema), SAMPLE_WALLETS);

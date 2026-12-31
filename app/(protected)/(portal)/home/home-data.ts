import 'server-only';

import { cache } from 'react';

import {
  getCurrentCutoff,
  getDailyPlan,
  getLastCutoff,
  listPaydays,
} from '@/app/(protected)/(portal)/(finances)/income/interface';
import {
  listLogs,
  listWalletBalances,
} from '@/app/(protected)/(portal)/(finances)/wallets/interface';
import { getHomeLayout } from '@/app/(protected)/(portal)/(settings)/preferences/interface';

export const loadCutoff = cache(getCurrentCutoff);

export const loadPaydays = cache(listPaydays);

export const loadPlan = cache(getDailyPlan);

export const loadLastCutoff = cache(getLastCutoff);

export const loadLogs = cache(() => listLogs());

export const loadWallets = cache(listWalletBalances);

export const loadHomeLayout = cache(getHomeLayout);

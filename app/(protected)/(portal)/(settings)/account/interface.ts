import 'server-only';

import type { DataCounts, Profile } from './schemas';
import { accountService } from './service';

export type { DataCounts, Profile } from './schemas';

export const getProfile = async (): Promise<Profile> => accountService.getProfile();

export const countAccountData = async (): Promise<DataCounts | null> => accountService.countData();

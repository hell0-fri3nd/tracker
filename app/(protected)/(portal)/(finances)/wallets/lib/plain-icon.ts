import type { WalletIcon } from '../schemas';

export type PlainWalletIcon = 'landmark' | 'wallet' | 'banknote';

const PLAIN_ICONS = {
  landmark: 'landmark',
  wallet: 'wallet',
  banknote: 'banknote',
  bpi: 'landmark',
  bdo: 'landmark',
  maribank: 'landmark',
  maya: 'wallet',
  gotyme: 'wallet',
  gcash: 'wallet',
} as const satisfies Record<WalletIcon, PlainWalletIcon>;

export const getPlainIcon = (icon: WalletIcon): PlainWalletIcon => PLAIN_ICONS[icon];

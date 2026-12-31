import { WALLET_LOGO_NAMES, type WalletLogoName } from '@/lib/icon-names';

import type { WalletIcon } from '../schemas';
import { getPlainIcon, type PlainWalletIcon } from './plain-icon';

export const findLogo = (name: string): WalletLogoName | undefined => {
  const wanted = name.trim().toLowerCase();
  return WALLET_LOGO_NAMES.find((logo) => logo === wanted);
};

export const getKindIcon = (kind: PlainWalletIcon, ownIcon?: WalletIcon): WalletIcon =>
  ownIcon && getPlainIcon(ownIcon) === kind ? ownIcon : kind;

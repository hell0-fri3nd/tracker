import type { WalletIcon } from '../schemas';

export type QuickPick = { key: string; name: string; icon: WalletIcon };

export const OTHER_PICK = 'other';

export const QUICK_PICKS = [
  { key: 'bpi', name: 'BPI', icon: 'bpi' },
  { key: 'bdo', name: 'BDO', icon: 'bdo' },
  { key: 'maribank', name: 'MariBank', icon: 'maribank' },
  { key: 'maya', name: 'Maya', icon: 'maya' },
  { key: 'gotyme', name: 'GoTyme', icon: 'gotyme' },
  { key: 'gcash', name: 'GCash', icon: 'gcash' },
  { key: 'cash', name: 'Cash', icon: 'banknote' },
  { key: OTHER_PICK, name: 'Other', icon: 'landmark' },
] as const satisfies QuickPick[];

import { z } from 'zod';

export const CATEGORY_ICON_NAMES = [
  'utensils',
  'car',
  'receipt',
  'shopping-bag',
  'smile',
  'heart',
  'gift',
  'coffee',
  'house',
  'music',
  'book-open',
  'smartphone',
  'zap',
  'shirt',
  'pill',
  'wifi',
] as const;

const ICON_NAMES = [
  ...CATEGORY_ICON_NAMES,
  'hand-heart',
  'piggy-bank',
  'target',
  'hand-coins',
  'landmark',
  'wallet',
  'banknote',
] as const;

export const iconNameSchema = z.enum(ICON_NAMES, 'Choose an icon');

export type IconName = z.infer<typeof iconNameSchema>;

export const ICON_LABELS = {
  utensils: 'Food',
  car: 'Car',
  receipt: 'Bill',
  'shopping-bag': 'Shopping',
  smile: 'Fun',
  heart: 'Health',
  gift: 'Gift',
  coffee: 'Coffee',
  house: 'Home',
  music: 'Music',
  'book-open': 'School',
  smartphone: 'Phone',
  zap: 'Electricity',
  shirt: 'Clothes',
  pill: 'Medicine',
  wifi: 'Internet',
  'hand-heart': 'Giving',
  'piggy-bank': 'Savings',
  target: 'Goal',
  'hand-coins': 'Debt',
  landmark: 'Bank',
  wallet: 'Wallet',
  banknote: 'Cash',
} as const satisfies Record<IconName, string>;

export const WALLET_LOGO_NAMES = ['bpi', 'bdo', 'maribank', 'maya', 'gotyme', 'gcash'] as const;

export type WalletLogoName = (typeof WALLET_LOGO_NAMES)[number];

export const WALLET_ICON_NAMES = [
  'landmark',
  'wallet',
  'banknote',
  ...WALLET_LOGO_NAMES,
] as const;

export type WalletIconName = (typeof WALLET_ICON_NAMES)[number];

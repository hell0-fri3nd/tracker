import Image from 'next/image';

import {
  Banknote,
  BookOpen,
  Car,
  Coffee,
  Gift,
  HandCoins,
  HandHeart,
  Heart,
  House,
  Landmark,
  type LucideIcon,
  Music,
  PiggyBank,
  Pill,
  Receipt,
  Shirt,
  ShoppingBag,
  Smartphone,
  Smile,
  Target,
  Utensils,
  Wallet,
  Wifi,
  Zap,
} from 'lucide-react';

import { type IconName, WALLET_LOGO_NAMES, type WalletLogoName } from '@/lib/icon-names';

const ICONS = {
  utensils: Utensils,
  car: Car,
  receipt: Receipt,
  'shopping-bag': ShoppingBag,
  smile: Smile,
  heart: Heart,
  gift: Gift,
  coffee: Coffee,
  house: House,
  music: Music,
  'book-open': BookOpen,
  smartphone: Smartphone,
  zap: Zap,
  shirt: Shirt,
  pill: Pill,
  wifi: Wifi,
  'hand-heart': HandHeart,
  'piggy-bank': PiggyBank,
  target: Target,
  'hand-coins': HandCoins,
  landmark: Landmark,
  wallet: Wallet,
  banknote: Banknote,
} as const satisfies Record<IconName, LucideIcon>;

type CustomIconProps = {
  name: IconName | WalletLogoName;
  size?: number;
};

const isWalletLogo = (name: IconName | WalletLogoName): name is WalletLogoName =>
  WALLET_LOGO_NAMES.some((logo) => logo === name);

const CustomIcon = ({ name, size = 18 }: CustomIconProps) => {
  if (isWalletLogo(name)) {
    return (
      <Image
        src={`/wallets/${name}.svg`}
        alt=""
        width={size}
        height={size}
        unoptimized
        loading="eager"
        className="shrink-0"
      />
    );
  }

  const Icon = ICONS[name];

  return <Icon size={size} aria-hidden="true" className="shrink-0" />;
};

export default CustomIcon;

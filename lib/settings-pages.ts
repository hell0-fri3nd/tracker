import { CalendarDays, type LucideIcon, SlidersHorizontal, UserRound } from 'lucide-react';

import { ROUTES } from './routes';

export type SettingsPage = 'payday' | 'preferences' | 'account';

export const SETTINGS_PAGES = [
  { page: 'payday', href: ROUTES.payday, label: 'Payday', Icon: CalendarDays },
  { page: 'preferences', href: ROUTES.preferences, label: 'Preferences', Icon: SlidersHorizontal },
  { page: 'account', href: ROUTES.account, label: 'Account', Icon: UserRound },
] as const satisfies { page: SettingsPage; href: string; label: string; Icon: LucideIcon }[];

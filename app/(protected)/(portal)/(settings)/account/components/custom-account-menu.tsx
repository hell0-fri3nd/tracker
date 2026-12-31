'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Check, LogOut } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ROUTES } from '@/lib/routes';
import { SETTINGS_PAGES } from '@/lib/settings-pages';
import { cn } from '@/lib/utils';

import type { Profile } from '../schemas';

const ITEM_CLASSES = 'min-h-12 cursor-pointer gap-3 px-3 text-base';

type CustomAccountMenuProps = {
  profile: Profile;
};

const CustomAccountMenu = ({ profile: { name, email } }: CustomAccountMenuProps) => {
  const pathname = usePathname();
  const isInSettings = SETTINGS_PAGES.some(({ href }) => href === pathname);

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={isInSettings ? 'Account menu, in Settings' : 'Account menu'}
        className={cn(
          'flex size-12 cursor-pointer items-center justify-center rounded-full border border-input bg-card text-lg font-medium text-foreground transition-colors hover:bg-muted aria-expanded:bg-muted motion-reduce:transition-none',
          isInSettings && 'border-foreground ring-1 ring-foreground ring-inset',
        )}
      >
        <span aria-hidden="true">{name.trim().charAt(0).toUpperCase()}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label="Account"
        align="end"
        sideOffset={8}
        className="w-72 max-w-(--available-width) rounded-xl border border-input bg-card shadow-none ring-0 duration-200 ease-out data-closed:ease-in motion-reduce:animate-none"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2">
            <span className="block text-base font-medium text-foreground wrap-anywhere">{name}</span>
            <span className="block text-sm font-normal wrap-anywhere">{email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 pt-2 pb-1 text-sm font-normal">Settings</DropdownMenuLabel>
          {SETTINGS_PAGES.map(({ href, label, Icon }) => {
            const isCurrent = href === pathname;

            return (
              <DropdownMenuItem
                key={href}
                className={ITEM_CLASSES}
                render={<Link href={href} aria-current={isCurrent ? 'page' : undefined} />}
              >
                <Icon aria-hidden="true" className="size-6" />
                <span className="flex-1">{label}</span>
                {isCurrent ? <Check aria-hidden="true" className="size-5" /> : null}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={ITEM_CLASSES} render={<Link href={ROUTES.signIn} />}>
          <LogOut aria-hidden="true" className="size-6" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CustomAccountMenu;

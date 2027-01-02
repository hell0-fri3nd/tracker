'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { Check, LogOut } from 'lucide-react';
import { toast } from 'sonner';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';
import { ROUTES } from '@/lib/routes';
import { SETTINGS_PAGES } from '@/lib/settings-pages';
import { cn } from '@/lib/utils';

import { signOut } from '../actions';
import type { Profile } from '../schemas';
import CustomAvatar from './custom-avatar';

const ITEM_CLASSES = 'min-h-12 cursor-pointer gap-4 rounded-lg px-3 text-base';

type CustomAccountMenuProps = {
  profile: Profile;
};

const CustomAccountMenu = ({ profile }: CustomAccountMenuProps) => {
  const { name, email } = profile;
  const pathname = usePathname();
  const router = useRouter();
  const [isSigningOut, startSignOut] = useTransition();
  const isInSettings = SETTINGS_PAGES.some(({ href }) => href === pathname);

  const handleSignOut = () =>
    startSignOut(async () => {
      const result = await callAction(signOut, {});
      if (!result.ok) {
        toast.error('You are still signed in', {
          id: ACTION_ERROR_TOAST,
          description: 'Check your connection, then try again.',
          duration: Infinity,
        });
        return;
      }
      toast.dismiss(ACTION_ERROR_TOAST);
      router.replace(ROUTES.signIn);
      router.refresh();
    });

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={isInSettings ? 'Account menu, in Settings' : 'Account menu'}
        className="-mr-1 flex size-12 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-muted active:bg-muted aria-expanded:bg-muted motion-reduce:transition-none"
      >
        <span
          className={cn(
            'flex size-10 items-center justify-center overflow-hidden rounded-full border border-input bg-card',
            isInSettings && 'border-foreground ring-1 ring-foreground ring-inset',
          )}
        >
          <CustomAvatar profile={profile} className="size-full bg-transparent" />
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label="Account"
        align="end"
        sideOffset={8}
        className="w-80 max-w-(--available-width) rounded-2xl p-2 border border-input bg-card shadow-none ring-0 duration-200 ease-out data-closed:ease-in motion-reduce:animate-none"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-4 px-3 py-3">
            <CustomAvatar profile={profile} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-base font-medium text-foreground wrap-anywhere">{name}</span>
              <span className="text-sm font-normal wrap-anywhere">{email}</span>
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="-mx-2 my-2" />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 pt-1 pb-2 text-sm font-normal">Settings</DropdownMenuLabel>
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
        <DropdownMenuSeparator className="-mx-2 my-2" />
        <DropdownMenuItem
          className={ITEM_CLASSES}
          disabled={isSigningOut}
          closeOnClick={false}
          onClick={handleSignOut}
        >
          <LogOut aria-hidden="true" className="size-6" />
          {isSigningOut ? 'Signing out…' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CustomAccountMenu;

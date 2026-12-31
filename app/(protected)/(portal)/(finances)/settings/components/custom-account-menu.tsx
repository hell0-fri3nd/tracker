'use client';

import Link from 'next/link';

import { LogOut } from 'lucide-react';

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

import type { Profile } from '../schemas';

type CustomAccountMenuProps = {
  profile: Profile;
};

const CustomAccountMenu = ({ profile: { name, email } }: CustomAccountMenuProps) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger
      aria-label="Account"
      className="flex size-12 cursor-pointer items-center justify-center rounded-full border border-input bg-card text-lg font-medium text-foreground transition-colors hover:bg-muted aria-expanded:bg-muted motion-reduce:transition-none"
    >
      <span aria-hidden="true">{name.trim().charAt(0).toUpperCase()}</span>
    </DropdownMenuTrigger>
    <DropdownMenuContent
      aria-label="Account"
      align="end"
      sideOffset={8}
      className="w-72 max-w-(--available-width) rounded-xl border border-input bg-card shadow-none ring-0 duration-200"
    >
      <DropdownMenuGroup>
        <DropdownMenuLabel className="px-3 py-2">
          <span className="block text-base font-medium text-foreground wrap-anywhere">{name}</span>
          <span className="block text-sm font-normal wrap-anywhere">{email}</span>
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem className="min-h-12 cursor-pointer gap-3 px-3 text-base" render={<Link href={ROUTES.signIn} />}>
        <LogOut aria-hidden="true" className="size-6" />
        Sign out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

export default CustomAccountMenu;

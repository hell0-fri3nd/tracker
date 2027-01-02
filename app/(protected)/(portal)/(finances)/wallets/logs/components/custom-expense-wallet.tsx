'use client';

import { useOptimistic, useTransition } from 'react';

import { toast } from 'sonner';

import CustomIcon from '@/components/custom/custom-icon';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from '@/components/ui/select';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';

import { moveExpenseWallet } from '../actions';
import type { ExpenseWallet } from '../lib/expense-options';

type CustomExpenseWalletProps = {
  categoryId: string;
  categoryName: string;
  wallet: ExpenseWallet;
  wallets: ExpenseWallet[];
};

// The wallet an expense comes out of is its category's wallet. The logo is the
// button that moves the category to another wallet: one tap where the wallet is
// already shown, no extra field in the form (recognition over recall, Fitts).
const CustomExpenseWallet = ({
  categoryId,
  categoryName,
  wallet,
  wallets,
}: CustomExpenseWalletProps) => {
  const [isPending, startTransition] = useTransition();
  // Shows the new logo at once; it returns to the old one if the move fails.
  const [shownId, setShownId] = useOptimistic(wallet.id);
  const shown = wallets.find(({ id }) => id === shownId) ?? wallet;

  const handleMove = (walletId: string) => {
    if (walletId === wallet.id) return;
    const next = wallets.find(({ id }) => id === walletId);
    if (!next) return;
    startTransition(async () => {
      setShownId(walletId);
      const result = await callAction(moveExpenseWallet, { id: categoryId, walletId });
      if (!result.ok) {
        toast.error(result.error, { id: ACTION_ERROR_TOAST, duration: Infinity });
        return;
      }
      toast.dismiss(ACTION_ERROR_TOAST);
      toast.success(`${categoryName} moved to ${next.name}`, {
        description: 'Its expenses this pay period now come out of it.',
      });
    });
  };

  return (
    <Select
      items={wallets.map(({ id, name }) => ({ value: id, label: name }))}
      value={shownId}
      disabled={isPending}
      onValueChange={(next) => {
        if (next !== null) handleMove(next);
      }}
    >
      <SelectTrigger
        aria-label={`From ${shown.name}. Move ${categoryName} to another wallet`}
        title={`From ${shown.name}`}
        className="min-h-12 shrink-0 gap-1 rounded-xl border-transparent bg-transparent px-2 text-muted-foreground hover:bg-muted disabled:cursor-progress disabled:opacity-60 dark:bg-transparent [&>svg]:size-4"
      >
        <CustomIcon key={shown.id} name={shown.icon} size={24} />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        side="top"
        align="end"
        className="min-w-56 shadow-none"
      >
        <SelectGroup>
          <SelectLabel className="px-3 py-2 text-sm">Move {categoryName} to</SelectLabel>
          {wallets.map((option) => (
            <SelectItem
              key={option.id}
              value={option.id}
              className="min-h-12 gap-3 px-3 text-base *:whitespace-normal"
            >
              <CustomIcon name={option.icon} size={24} />
              {option.name}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default CustomExpenseWallet;

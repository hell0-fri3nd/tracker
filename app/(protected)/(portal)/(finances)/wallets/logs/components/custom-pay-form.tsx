'use client';

import { useId } from 'react';

import { toast } from 'sonner';

import CustomAmountInput from '@/components/custom/custom-amount-input';
import CustomSubmitButton from '@/components/custom/custom-submit-button';
import CustomWalletPicker, { type PickerWallet } from '@/components/custom/custom-wallet-picker';
import { Button } from '@/components/ui/button';
import { compareMoney, formatPeso, moneySchema, subtractMoney, trimAmount } from '@/lib/money';
import { useDraftForm } from '@/lib/use-draft-form';
import { cn } from '@/lib/utils';

import { createExpense } from '../actions';
import { createExpenseSchema } from '../schemas';

type PayItem = {
  id: string;
  budgetId: string;
  name: string;
  missing: string;
  remaining: string | null;
};

export type CustomPayFormProps = {
  item: PayItem;
  wallets: (PickerWallet & { balance: string })[];
  walletId: string;
  today: string;
  onDone: () => void;
};

const CustomPayForm = ({ item, wallets, walletId, today, onDone }: CustomPayFormProps) => {
  const id = useId();
  const { draft, change, errors, isPending, handleSubmit } = useDraftForm({
    initial: {
      amount: '',
      budgetId: item.budgetId,
      categoryId: item.id,
      name: item.name,
      description: '',
      datedOn: today,
      walletId,
    },
    schema: createExpenseSchema,
    action: createExpense,
    onSaved: ({ amount }) => {
      toast.success(`${formatPeso(amount)} paid for ${item.name}`);
      onDone();
    },
  });
  const typed = moneySchema.safeParse(draft.amount);
  const amount = typed.success ? typed.data : '0.00';
  const wallet = wallets.find((row) => row.id === draft.walletId);
  const walletAfter = subtractMoney(wallet?.balance ?? '0', amount);
  const due = compareMoney(item.missing, '0') > 0 ? item.missing : (item.remaining ?? '0.00');
  const suggestions = [...new Set([due, item.remaining ?? due])].filter(
    (value) => compareMoney(value, '0') > 0,
  );

  return (
    <form noValidate className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <CustomAmountInput
        id={`${id}-amount`}
        label="How much did you pay?"
        value={draft.amount}
        error={errors.amount}
        hasAutoFocus
        onChange={(value) => change({ amount: value })}
      />
      <div className="flex flex-wrap gap-2">
        {suggestions.map((value) => (
          <Button
            key={value}
            type="button"
            variant="secondary"
            className="min-h-11 px-3.5 text-base font-normal"
            onClick={() => change({ amount: trimAmount(value) })}
          >
            {value === item.remaining ? 'Full amount' : 'Due this payday'}
            <span className="font-medium tabular-nums">{formatPeso(value)}</span>
          </Button>
        ))}
      </div>
      <CustomWalletPicker
        id={`${id}-wallet`}
        legend="Paid from"
        value={draft.walletId}
        error={errors.walletId}
        wallets={wallets}
        onChange={(nextWalletId) => change({ walletId: nextWalletId })}
      />
      <dl aria-live="polite" className="flex flex-col text-base">
        {item.remaining === null ? null : (
          <div className="flex justify-between gap-4 border-b py-3">
            <dt>Left to pay on {item.name}</dt>
            <dd className="tabular-nums">
              {formatPeso(
                compareMoney(amount, item.remaining) > 0
                  ? '0.00'
                  : subtractMoney(item.remaining, amount),
              )}
            </dd>
          </div>
        )}
        <div className="flex justify-between gap-4 border-b py-3">
          <dt>Left in {wallet?.name ?? 'your wallet'}</dt>
          <dd
            className={cn('tabular-nums', compareMoney(walletAfter, '0') < 0 && 'text-warning')}
          >
            {formatPeso(walletAfter)}
          </dd>
        </div>
      </dl>
      <CustomSubmitButton label={`Pay ${item.name}`} isPending={isPending} />
    </form>
  );
};

export default CustomPayForm;

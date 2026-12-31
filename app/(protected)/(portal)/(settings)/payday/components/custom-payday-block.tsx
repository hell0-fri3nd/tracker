'use client';

import { useId, useState, useTransition } from 'react';

import { ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

import type { PaydaySetup } from '@/app/(protected)/(portal)/(finances)/income/interface';
import CustomIcon from '@/components/custom/custom-icon';
import { Switch } from '@/components/ui/switch';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';
import type { WalletIconName } from '@/lib/icon-names';
import { formatPeso } from '@/lib/money';
import { formatOrdinal } from '@/lib/paydays';
import { useSettingsEdit } from '@/lib/use-settings-edit';
import { cn } from '@/lib/utils';

import { switchPayday } from '../actions';
import { formatPaydayDate } from '../lib/payday-date';

type CustomPaydayBlockProps = {
  setup: PaydaySetup;
  walletIcon?: WalletIconName;
};

const turnPayday = async (setup: PaydaySetup, isOn: boolean): Promise<boolean> => {
  const ordinal = formatOrdinal(setup.day);
  const result = await callAction(switchPayday, { day: setup.day, isOn });
  if (!result.ok) {
    toast.error(result.error, { id: ACTION_ERROR_TOAST, duration: Infinity });
    return false;
  }
  toast.dismiss(ACTION_ERROR_TOAST);
  if (isOn) {
    toast.success(`Payday every ${ordinal} turned on`, {
      description: `Your next salary comes on ${formatPaydayDate(setup.nextDate)}. Paydays missed while it was off are not added.`,
    });
    return true;
  }
  toast.info(`Payday every ${ordinal} turned off`, {
    description: `No salary is added on the ${ordinal} until you turn it on again.`,
    action: { label: 'Undo', onClick: () => void turnPayday(setup, true) },
  });
  return true;
};

const CustomPaydayBlock = ({ setup, walletIcon }: CustomPaydayBlockProps) => {
  const switchId = useId();
  const { open } = useSettingsEdit('salary');
  const [isOn, setIsOn] = useState(setup.isOn);
  const [, startTransition] = useTransition();
  const ordinal = formatOrdinal(setup.day);

  const handleSwitch = (isNextOn: boolean) => {
    setIsOn(isNextOn);
    startTransition(async () => {
      const isDone = await turnPayday(setup, isNextOn);
      if (!isDone) setIsOn(!isNextOn);
    });
  };

  return (
    <div className={cn('relative rounded-xl border border-input bg-card', !isOn && 'bg-muted/40')}>
      <button
        type="button"
        aria-label={`Edit payday every ${ordinal}, ${formatPeso(setup.takeHome)} into ${setup.walletName}`}
        className="flex w-full cursor-pointer flex-col gap-1 rounded-xl p-4 text-left transition-colors hover:bg-muted/60 active:bg-muted motion-reduce:transition-none"
        onClick={() => open(setup.id)}
      >
        <span className={cn('min-h-8 pr-28 text-base font-medium', !isOn && 'text-muted-foreground')}>
          Every {ordinal}
        </span>
        <span className={cn('text-base font-medium tabular-nums', !isOn && 'text-muted-foreground')}>
          {formatPeso(setup.takeHome)}
        </span>
        <span className="flex min-h-8 min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <CustomIcon name={walletIcon ?? 'wallet'} size={20} />
          <span title={setup.walletName} className="min-w-0 flex-1 truncate">
            {setup.walletName}
          </span>
          <ChevronRight aria-hidden="true" className="size-5 shrink-0" />
        </span>
        {isOn ? null : (
          <span className="text-sm text-muted-foreground">No salary is added on the {ordinal}.</span>
        )}
      </button>
      <label
        htmlFor={switchId}
        className="absolute top-1 right-1 flex min-h-12 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
      >
        <span aria-hidden="true" className={isOn ? undefined : 'text-muted-foreground'}>
          {isOn ? 'On' : 'Off'}
        </span>
        <Switch
          id={switchId}
          aria-label={`Payday every ${ordinal}`}
          checked={isOn}
          onCheckedChange={handleSwitch}
        />
      </label>
    </div>
  );
};

export default CustomPaydayBlock;

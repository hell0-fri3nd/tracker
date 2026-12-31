'use client';

import { useId, useOptimistic, useTransition } from 'react';

import { toast } from 'sonner';

import CustomSwitchField from '@/components/custom/custom-switch-field';
import { ACTION_ERROR_TOAST, callAction } from '@/lib/action-result';

import { updateScolding } from '../actions';

const HINTS = {
  on: 'Teases you in Taglish when you go over budget, skip a day, or want something you cannot afford. Never insulting.',
  off: 'K.A.L.L.E.N stays polite.',
} as const;

type CustomScoldingSwitchProps = {
  isOn: boolean;
};

const CustomScoldingSwitch = ({ isOn }: CustomScoldingSwitchProps) => {
  const id = useId();
  const [value, setValue] = useOptimistic(isOn);
  const [, startTransition] = useTransition();

  const save = (next: boolean, onSaved: () => void) => {
    startTransition(async () => {
      setValue(next);
      const result = await callAction(updateScolding, { isScoldingOn: next });
      if (!result.ok) {
        toast.error(result.error, { id: ACTION_ERROR_TOAST, duration: Infinity });
        return;
      }
      onSaved();
    });
  };

  const handleChange = (next: boolean) => {
    if (next) {
      save(true, () => toast.success('Playful scolding turned on'));
      return;
    }
    save(false, () =>
      toast.info('Playful scolding turned off', {
        description: 'K.A.L.L.E.N stays polite until you turn it on again.',
        action: { label: 'Undo', onClick: () => save(true, () => undefined) },
      }),
    );
  };

  return (
    <CustomSwitchField
      id={id}
      label="Playful scolding"
      value={value}
      hint={value ? HINTS.on : HINTS.off}
      onChange={handleChange}
    />
  );
};

export default CustomScoldingSwitch;

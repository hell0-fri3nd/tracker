'use client';

import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useSettingsEdit } from '@/lib/use-settings-edit';

import { NEW_PAYDAY_ID } from '../lib/new-payday';

const CustomAddPayday = () => {
  const { open } = useSettingsEdit('salary');

  return (
    <div className="flex flex-col gap-1">
      <Button
        type="button"
        variant="outline"
        aria-describedby="add-payday-hint"
        className="min-h-12 w-full border-input px-4 text-base sm:w-auto sm:self-start"
        onClick={() => open(NEW_PAYDAY_ID)}
      >
        <Plus aria-hidden="true" className="size-5" />
        Add a payday
      </Button>
      <p id="add-payday-hint" className="text-sm text-muted-foreground">
        Paid twice a month? Add your second payday.
      </p>
    </div>
  );
};

export default CustomAddPayday;

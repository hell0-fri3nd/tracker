'use client';

import { useState } from 'react';

import { Plus } from 'lucide-react';

import { createId } from '@/lib/id';

import CustomDeductionRow from './custom-deduction-row';
import CustomTextButton from './custom-text-button';
import { type DeductionDraft, SUGGESTED_DEDUCTIONS } from './deduction-drafts';

type CustomDeductionsFieldProps = {
  id: string;
  deductions: DeductionDraft[];
  errors: Record<string, string>;
  onChange: (deductions: DeductionDraft[]) => void;
};

const SUGGESTED_NAMES: readonly string[] = SUGGESTED_DEDUCTIONS;

const CustomDeductionsField = ({ id, deductions, errors, onChange }: CustomDeductionsFieldProps) => {
  const [openedKeys, setOpenedKeys] = useState<string[]>([]);
  const [customKeys, setCustomKeys] = useState<string[]>([]);
  const rows = deductions.flatMap((row, position) =>
    row.amount !== '' || openedKeys.includes(row.key) ? [{ row, position }] : [],
  );
  const shownNames = new Set(rows.map(({ row }) => row.name.trim().toLowerCase()));
  const chips = SUGGESTED_DEDUCTIONS.filter((name) => !shownNames.has(name.toLowerCase()));

  const focusField = (position: number, field: 'amount' | 'name') => {
    const target = field === 'name' ? `${id}-${position}-name` : `${id}-${position}`;
    requestAnimationFrame(() => document.getElementById(target)?.focus());
  };

  const open = (key: string) => setOpenedKeys((keys) => [...keys, key]);

  const handleSuggest = (name: string) => {
    const hiddenPosition = deductions.findIndex(
      (row) => row.name === name && row.amount === '' && !openedKeys.includes(row.key),
    );
    const hidden = deductions[hiddenPosition];
    if (hidden) {
      open(hidden.key);
      focusField(hiddenPosition, 'amount');
      return;
    }
    const key = createId();
    open(key);
    onChange([...deductions, { key, name, amount: '' }]);
    focusField(deductions.length, 'amount');
  };

  const handleAddOwn = () => {
    const key = createId();
    open(key);
    setCustomKeys((keys) => [...keys, key]);
    onChange([...deductions, { key, name: '', amount: '' }]);
    focusField(deductions.length, 'name');
  };

  const update = (key: string, changes: Partial<DeductionDraft>) =>
    onChange(deductions.map((row) => (row.key === key ? { ...row, ...changes } : row)));

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-base font-medium">Deductions (optional)</legend>
      {chips.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {chips.map((name) => (
            <button
              key={name}
              type="button"
              aria-label={`Add ${name}`}
              className="flex min-h-12 cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-input px-3.5 text-base transition-colors hover:border-foreground hover:bg-muted active:bg-accent motion-reduce:transition-none"
              onClick={() => handleSuggest(name)}
            >
              <Plus aria-hidden="true" className="size-5 text-muted-foreground" />
              {name}
            </button>
          ))}
        </div>
      ) : null}
      {rows.length > 0 ? (
        <ul className="flex flex-col gap-1">
          {rows.map(({ row, position }) => (
            <CustomDeductionRow
              key={row.key}
              id={`${id}-${position}`}
              deduction={row}
              isNameFixed={SUGGESTED_NAMES.includes(row.name) && !customKeys.includes(row.key)}
              nameError={errors[`deductions.${position}.name`]}
              amountError={errors[`deductions.${position}.amount`]}
              onChange={(changes) => update(row.key, changes)}
              onRemove={() => onChange(deductions.filter(({ key }) => key !== row.key))}
            />
          ))}
        </ul>
      ) : null}
      {errors.deductions ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.deductions}
        </p>
      ) : null}
      <CustomTextButton className="self-start" onClick={handleAddOwn}>
        <Plus aria-hidden="true" className="size-5" />
        Add a deduction
      </CustomTextButton>
    </fieldset>
  );
};

export default CustomDeductionsField;

'use client';

import { Autocomplete } from '@base-ui/react/autocomplete';
import { Plus } from 'lucide-react';

import CustomField from '@/components/custom/custom-field';
import CustomIcon from '@/components/custom/custom-icon';
import { getDescribedBy } from '@/components/custom/field-ids';
import { Input } from '@/components/ui/input';
import type { IconName } from '@/lib/icon-names';

import type { ExpenseCategory } from '../lib/expense-options';

type CategoryOption =
  | { kind: 'existing'; id: string; name: string; icon: IconName }
  | { kind: 'create'; id: string; name: string };

type CustomCategoryComboboxProps = {
  id: string;
  label: string;
  value: string;
  categories: ExpenseCategory[];
  budgetName: string;
  canCreate: boolean;
  error?: string;
  onChange: (value: string) => void;
};

const CREATE_ID = 'create';

const OPTION_CLASSES =
  'flex min-h-12 cursor-default items-center gap-3 rounded-lg px-3 text-base outline-hidden select-none data-highlighted:bg-muted';

const listOptions = (
  categories: ExpenseCategory[],
  value: string,
  canCreate: boolean,
): CategoryOption[] => {
  const typed = value.trim();
  const query = typed.toLowerCase();
  const existing = categories
    .filter(({ name }) => name.toLowerCase().includes(query))
    .map(({ id, name, icon }): CategoryOption => ({ kind: 'existing', id, name, icon }));
  const isTaken = categories.some(({ name }) => name.toLowerCase() === query);
  if (!canCreate || typed === '' || isTaken) return existing;
  return [...existing, { kind: 'create', id: CREATE_ID, name: typed }];
};

const getHint = (
  { categories, value, budgetName, canCreate }: CustomCategoryComboboxProps,
): string | undefined => {
  const query = value.trim().toLowerCase();
  const isNew = query !== '' && !categories.some(({ name }) => name.toLowerCase() === query);
  if (!isNew) return undefined;
  if (!canCreate) return 'Choose a debt from the list. New debts are added on the Debts page.';
  return `New category. It is added to ${budgetName} when you save.`;
};

const CustomCategoryCombobox = (props: CustomCategoryComboboxProps) => {
  const { id, label, value, categories, canCreate, error, onChange } = props;
  const options = listOptions(categories, value, canCreate);
  const hint = error ? undefined : getHint(props);
  const emptyText = canCreate ? 'Type a name to add a category' : 'No debts to choose from';

  return (
    <CustomField id={id} label={label} error={error} hint={hint}>
      <Autocomplete.Root
        items={options}
        mode="none"
        value={value}
        autoHighlight
        openOnInputClick
        itemToStringValue={(option: CategoryOption) => option.name}
        onValueChange={onChange}
      >
        <Autocomplete.Input
          id={id}
          name={id}
          autoComplete="off"
          maxLength={60}
          placeholder={canCreate ? 'Pick or type one' : 'Pick a debt'}
          aria-invalid={Boolean(error)}
          aria-describedby={getDescribedBy(id, error, hint)}
          render={<Input className="min-h-12 rounded-xl px-3 md:text-base" />}
        />
        <Autocomplete.Portal>
          <Autocomplete.Positioner className="isolate z-50 outline-hidden" sideOffset={4}>
            <Autocomplete.Popup className="w-(--anchor-width) max-w-(--available-width) rounded-xl bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-150 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 motion-reduce:animate-none">
              <Autocomplete.Empty className="px-3 text-base text-muted-foreground empty:p-0 [&:not(:empty)]:py-3">
                {options.length === 0 ? emptyText : null}
              </Autocomplete.Empty>
              <Autocomplete.List className="max-h-[min(18rem,var(--available-height))] overflow-y-auto overscroll-contain data-empty:p-0">
                {(option: CategoryOption) => (
                  <Autocomplete.Item key={option.id} value={option} className={OPTION_CLASSES}>
                    {option.kind === 'existing' ? (
                      <CustomIcon name={option.icon} size={24} />
                    ) : (
                      <Plus aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
                    )}
                    <span className="min-w-0 wrap-anywhere">
                      {option.kind === 'existing' ? option.name : `Create "${option.name}"`}
                    </span>
                  </Autocomplete.Item>
                )}
              </Autocomplete.List>
            </Autocomplete.Popup>
          </Autocomplete.Positioner>
        </Autocomplete.Portal>
      </Autocomplete.Root>
    </CustomField>
  );
};

export default CustomCategoryCombobox;

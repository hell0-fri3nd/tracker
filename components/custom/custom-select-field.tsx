'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import CustomField from './custom-field';
import { getDescribedBy } from './field-ids';

type CustomSelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  error?: string;
  hint?: string;
  placeholder?: string;
  isDisabled?: boolean;
};

const CustomSelectField = ({
  id,
  label,
  value,
  onChange,
  options,
  error,
  hint,
  placeholder = 'Choose one',
  isDisabled,
}: CustomSelectFieldProps) => {
  const handleValueChange = (nextValue: string | null) => {
    if (nextValue === null) return;
    onChange(nextValue);
  };

  return (
    <CustomField id={id} label={label} error={error} hint={hint}>
      <Select
        items={options}
        value={value === '' ? null : value}
        disabled={isDisabled}
        onValueChange={handleValueChange}
      >
        <SelectTrigger
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={getDescribedBy(id, error, hint)}
          className="min-h-12 w-full rounded-xl px-3 text-base [&_svg]:size-5"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} className="shadow-none">
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="min-h-12 px-3 text-base *:whitespace-normal"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </CustomField>
  );
};

export default CustomSelectField;

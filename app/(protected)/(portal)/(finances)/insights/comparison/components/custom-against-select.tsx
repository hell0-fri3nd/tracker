import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import type { SpendingRow } from '../schemas';

const PREVIOUS = 'previous';

type CustomAgainstSelectProps = {
  name: string;
  value: string | undefined;
  previousName: string | undefined;
  rows: SpendingRow[];
  onChange: (id: string | undefined) => void;
};

const CustomAgainstSelect = ({
  name,
  value,
  previousName,
  rows,
  onChange,
}: CustomAgainstSelectProps) => {
  const options = [
    ...(previousName ? [{ value: PREVIOUS, label: previousName }] : []),
    ...rows.map((row) => ({ value: row.id, label: row.name })),
  ];
  if (rows.length === 0) return null;

  const handleValueChange = (nextValue: string | null) => {
    if (nextValue === null) return;
    onChange(nextValue === PREVIOUS ? undefined : nextValue);
  };

  return (
    <div className="flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className="hidden shrink-0 text-base text-muted-foreground @xs:inline">
        vs.
      </span>
      <Select
        items={options}
        value={value ?? (previousName ? PREVIOUS : null)}
        onValueChange={handleValueChange}
      >
        <SelectTrigger
          aria-label={`Compare ${name} with`}
          className="min-h-12 min-w-0 shrink px-3 text-base font-medium [&_svg]:size-5"
        >
          <SelectValue placeholder="Choose one" />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="end" className="shadow-none">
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
    </div>
  );
};

export default CustomAgainstSelect;

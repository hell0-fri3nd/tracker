'use client';

import { type ReactNode, type SubmitEvent, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { Search, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

const ALL_BUDGETS = 'all';

type CustomLogFiltersProps = {
  search: string;
  month: string;
  budgetId: string;
  budgets: { id: string; name: string }[];
  children: ReactNode;
};

const CustomLogFilters = ({
  search,
  month,
  budgetId,
  budgets,
  children,
}: CustomLogFiltersProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [typed, setTyped] = useState(search);
  const options = [
    { value: ALL_BUDGETS, label: 'All budgets' },
    ...budgets.map(({ id, name }) => ({ value: id, label: name })),
  ];

  const open = (q: string, budget: string) => {
    const params = new URLSearchParams({ month });
    if (q.trim()) params.set('q', q.trim());
    if (budget && budget !== ALL_BUDGETS) params.set('budget', budget);
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearch = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    open(typed, budgetId);
  };

  const handleClear = () => {
    setTyped('');
    if (search) open('', budgetId);
  };

  return (
    <div className="flex flex-wrap gap-2 *:data-[slot=select-trigger]:flex-1 sm:flex-nowrap sm:*:data-[slot=select-trigger]:flex-none">
      <form role="search" className="relative w-full min-w-0 sm:w-auto sm:flex-1" onSubmit={handleSearch}>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 my-auto size-5 text-muted-foreground"
        />
        <Input
          type="search"
          enterKeyHint="search"
          aria-label="Find a transaction"
          placeholder="Find a transaction"
          value={typed}
          maxLength={60}
          className={cn(
            'min-h-12 pl-10 md:text-base [&::-webkit-search-cancel-button]:hidden',
            typed && 'pr-12',
          )}
          onChange={(event) => setTyped(event.target.value)}
          onBlur={() => {
            if (typed.trim() !== search) open(typed, budgetId);
          }}
        />
        {typed ? (
          <Button
            type="button"
            variant="ghost"
            aria-label="Clear search"
            className="absolute inset-y-0 right-0 size-12"
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleClear}
          >
            <X className="size-6" />
          </Button>
        ) : null}
      </form>
      {children}
      <Select
        items={options}
        value={budgetId || ALL_BUDGETS}
        onValueChange={(value) => open(typed, value ?? ALL_BUDGETS)}
      >
        <SelectTrigger aria-label="Budget" className="min-h-12 min-w-0 px-3 text-base font-medium sm:max-w-60 [&_svg]:size-5">
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="start" className="shadow-none">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="min-h-12 px-3 text-base">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default CustomLogFilters;

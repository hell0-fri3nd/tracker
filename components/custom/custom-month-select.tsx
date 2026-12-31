'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatMonth } from '@/lib/dates';

type CustomMonthSelectProps = {
  month: string;
  months: string[];
  shouldScrollToTop?: boolean;
};

const CustomMonthSelect = ({
  month,
  months,
  shouldScrollToTop = false,
}: CustomMonthSelectProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const options = months.map((value) => ({ value, label: formatMonth(value) }));

  const handleValueChange = (nextMonth: string | null) => {
    if (nextMonth === null) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('month', nextMonth);
    router.push(`${pathname}?${nextParams.toString()}`, { scroll: shouldScrollToTop });
  };

  return (
    <Select items={options} value={month} onValueChange={handleValueChange}>
      <SelectTrigger aria-label="Month" className="min-h-12 rounded-xl px-3 text-base font-medium [&_svg]:size-5">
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
  );
};

export default CustomMonthSelect;

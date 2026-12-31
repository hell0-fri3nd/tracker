import { useSearchParams } from 'next/navigation';

import { type InsightFilters, insightFiltersSchema } from '../schemas';

type InsightChanges = Partial<Pick<InsightFilters, 'by' | 'pick' | 'against'>>;

type InsightFiltersControl = {
  filters: InsightFilters;
  changeFilters: (changes: InsightChanges) => void;
};

export const useInsightFilters = (): InsightFiltersControl => {
  const searchParams = useSearchParams();

  const changeFilters = (changes: InsightChanges) => {
    const nextParams = new URLSearchParams(searchParams);
    for (const [name, value] of Object.entries(changes)) {
      if (value === undefined) nextParams.delete(name);
      else nextParams.set(name, value);
    }
    window.history.pushState(null, '', `?${nextParams.toString()}`);
  };

  return {
    filters: insightFiltersSchema.parse(Object.fromEntries(searchParams)),
    changeFilters,
  };
};

import { listBudgets } from '@/app/(protected)/(portal)/(finances)/budgets/interface';

import type { LogFilters } from '../schemas';
import CustomLogFilters from './custom-log-filters';
import CustomLogMonth from './custom-log-month';

type CustomLogSearchProps = {
  filters: LogFilters & { month: string };
};

const CustomLogSearch = async ({ filters }: CustomLogSearchProps) => {
  const budgets = await listBudgets();

  return (
    <CustomLogFilters
      key={filters.q}
      search={filters.q}
      month={filters.month}
      budgetId={filters.budget ?? ''}
      budgets={budgets.map(({ id, name }) => ({ id, name }))}
    >
      <CustomLogMonth month={filters.month} />
    </CustomLogFilters>
  );
};

export default CustomLogSearch;

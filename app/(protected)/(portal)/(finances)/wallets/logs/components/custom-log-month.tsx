import CustomMonthSelect from '@/components/custom/custom-month-select';

import { logService } from '../service';

type CustomLogMonthProps = {
  month: string;
};

const CustomLogMonth = async ({ month }: CustomLogMonthProps) => {
  const months = [...new Set([month, ...(await logService.listMonths())])].toSorted().toReversed();
  return <CustomMonthSelect month={month} months={months} shouldScrollToTop />;
};

export default CustomLogMonth;

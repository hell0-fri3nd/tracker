import CustomPageTitle from '@/components/custom/custom-page-title';

import { listBudgets } from '../interface';

const CustomHeaderTitle = async () => (
  <CustomPageTitle budgetNames={(await listBudgets()).map(({ name }) => name)} />
);

export default CustomHeaderTitle;

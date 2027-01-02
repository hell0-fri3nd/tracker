import { formatDay } from '@/lib/dates';

import type { Payday } from '../schemas';

// Only a salary (the default income of a payday) is called Salary; a monthly
// income such as a rice allowance keeps its own name.
export const getIncomeName = ({ isDefault, name, receivedOn }: Payday): string =>
  isDefault ? `${formatDay(receivedOn)} salary` : name;

export const getPayslipTitle = ({ isDefault, name, receivedOn }: Payday): string =>
  `${isDefault ? 'Salary' : name}, ${formatDay(receivedOn)}`;

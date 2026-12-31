import { formatDay } from '@/lib/dates';

import type { Payday } from '../schemas';

export const getIncomeName = ({ day, name, receivedOn }: Payday): string =>
  day === null ? name : `${formatDay(receivedOn)} salary`;

export const getPayslipTitle = ({ day, name, receivedOn }: Payday): string =>
  `${day === null ? name : 'Salary'}, ${formatDay(receivedOn)}`;

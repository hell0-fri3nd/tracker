import type { Cutoff, Payday } from '@/app/(protected)/(portal)/(finances)/income/interface';

export const listPeriodPaydays = (paydays: Payday[], cutoff: Cutoff, today: string): Payday[] =>
  paydays.filter(({ receivedOn }) => receivedOn >= cutoff.start && receivedOn <= today);
